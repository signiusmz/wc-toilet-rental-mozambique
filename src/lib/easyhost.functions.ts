import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DNS_RECORD_TYPES,
  EASYHOST_DETAIL_RESOURCES,
  EASYHOST_LIST_RESOURCES,
  WEBHOOK_EVENTS,
  WHATSAPP_ACTIONS,
  type EasyhostConnectionStatus,
  type EasyhostPaginated,
  type JsonObject,
} from "./easyhost-types";
import {
  assertEasyhostAdmin,
  easyhostRequest,
  verifyEasyhostGatewayCredentials,
} from "./easyhost.server";

const uuidSchema = z.string().uuid();

export const getEasyhostAccessStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error) {
      console.error("[Easyhost] Role status error:", error.message);
    }
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : "";
    return {
      userId: context.userId,
      email,
      isAdmin: Boolean(data),
    };
  });

export const verifyEasyhostConnection = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<EasyhostConnectionStatus> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    const [verify, me, balance] = await Promise.all([
      verifyEasyhostGatewayCredentials(),
      easyhostRequest<{ account_id: string }>("/v1/me"),
      easyhostRequest<{ units: number }>("/v1/sms/balance"),
    ]);
    return {
      accountId: me.account_id,
      smsUnits: balance.units,
      gatewayOutcome: verify.outcome,
      latencyMs: verify.latencyMs,
      checkedAt: new Date().toISOString(),
    };
  });

const listSchema = z.object({
  resource: z.enum(EASYHOST_LIST_RESOURCES),
  q: z.string().max(120).optional(),
  status: z.string().max(60).optional(),
  kind: z.string().max(60).optional(),
  group: z.string().max(80).optional(),
  page: z.number().int().min(1).max(1000).optional(),
});

export const easyhostList = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => listSchema.parse(input))
  .handler(async ({ data, context }): Promise<EasyhostPaginated<JsonObject>> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    return easyhostRequest<EasyhostPaginated<JsonObject>>(`/v1/${data.resource}`, {
      query: {
        q: data.q,
        status: data.status,
        kind: data.kind,
        group: data.group,
        page: data.page ?? 1,
      },
    });
  });

const detailSchema = z.object({
  resource: z.enum(EASYHOST_DETAIL_RESOURCES),
  id: uuidSchema,
});

export const easyhostDetail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => detailSchema.parse(input))
  .handler(async ({ data, context }): Promise<{ data: JsonObject }> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    return easyhostRequest<{ data: JsonObject }>(`/v1/${data.resource}/${data.id}`);
  });

const dnsMutationSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("create"),
    domain: z.string().trim().min(3).max(253),
    type: z.enum(DNS_RECORD_TYPES),
    name: z.string().trim().min(1).max(255),
    value: z.string().trim().min(1).max(2048),
    ttl: z.number().int().min(60).max(86400).optional(),
    priority: z.number().int().min(0).max(65535).optional(),
  }),
  z.object({
    op: z.literal("update"),
    id: uuidSchema,
    name: z.string().trim().min(1).max(255),
    value: z.string().trim().min(1).max(2048),
    ttl: z.number().int().min(60).max(86400).optional(),
    priority: z.number().int().min(0).max(65535).optional(),
  }),
  z.object({
    op: z.literal("delete"),
    id: uuidSchema,
  }),
]);

export const easyhostDnsMutation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => dnsMutationSchema.parse(input))
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok?: boolean; id?: string; saved?: boolean; live?: boolean; error?: string | null }> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    if (data.op === "delete") {
      return easyhostRequest<{ ok: boolean }>(`/v1/dns/${data.id}`, { method: "DELETE" });
    }
    if (data.op === "create") {
      const body: Record<string, unknown> = {
        domain: data.domain,
        type: data.type,
        name: data.name,
        value: data.value,
      };
      if (data.ttl !== undefined) body["ttl"] = data.ttl;
      if (data.priority !== undefined) body["priority"] = data.priority;
      return easyhostRequest<{ id?: string; saved?: boolean; live?: boolean; error?: string | null }>(
        "/v1/dns",
        { method: "POST", body },
      );
    }
    const body: Record<string, unknown> = { name: data.name, value: data.value };
    if (data.ttl !== undefined) body["ttl"] = data.ttl;
    if (data.priority !== undefined) body["priority"] = data.priority;
    return easyhostRequest<{ id?: string; saved?: boolean; live?: boolean; error?: string | null }>(
      `/v1/dns/${data.id}`,
      { method: "POST", body },
    );
  },
  );

const smsActionSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("send"),
    to: z.union([z.string().trim().min(6), z.array(z.string().trim().min(6)).min(1).max(10000)]),
    content: z.string().trim().min(1).max(1500),
    sender_id: uuidSchema.optional(),
    name: z.string().trim().max(120).optional(),
  }),
  z.object({
    op: z.literal("buyCredits"),
    units: z.number().int().min(1).max(1000000),
  }),
  z.object({
    op: z.literal("transferUnits"),
    from: z.string().trim().min(1).max(100),
    to: z.string().trim().min(1).max(100),
    units: z.number().int().min(1).max(1000000),
  }),
  z.object({
    op: z.literal("buySender"),
    name: z.string().trim().min(2).max(11),
  }),
  z.object({
    op: z.literal("createCampaign"),
    name: z.string().trim().min(2).max(120),
    body: z.string().trim().min(1).max(1500),
    recipients: z.array(z.string().trim().min(6)).max(10000).optional(),
    group: z.string().trim().max(80).optional(),
    sender_id: uuidSchema.optional(),
    draft: z.boolean().optional(),
    scheduled_at: z.string().datetime().optional(),
  }),
  z.object({ op: z.literal("launchCampaign"), id: uuidSchema }),
  z.object({ op: z.literal("cancelCampaign"), id: uuidSchema }),
]);

export const easyhostSmsAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => smsActionSchema.parse(input))
  .handler(async ({ data, context }): Promise<JsonObject> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    const idempotencyKey = crypto.randomUUID();

    switch (data.op) {
      case "send": {
        const body: Record<string, unknown> = { to: data.to, content: data.content };
        if (data.sender_id) body["sender_id"] = data.sender_id;
        if (data.name) body["name"] = data.name;
        return easyhostRequest("/v1/sms/send", { method: "POST", body, idempotencyKey });
      }
      case "buyCredits":
        return easyhostRequest<JsonObject>("/v1/sms/credits", {
          method: "POST",
          body: { units: data.units },
          idempotencyKey,
        });
      case "transferUnits":
        return easyhostRequest("/v1/sms/units/transfer", {
          method: "POST",
          body: { from: data.from, to: data.to, units: data.units },
          idempotencyKey,
        });
      case "buySender":
        return easyhostRequest("/v1/sms/senders", {
          method: "POST",
          body: { name: data.name },
          idempotencyKey,
        });
      case "createCampaign": {
        const body: Record<string, unknown> = { name: data.name, body: data.body };
        if (data.recipients && data.recipients.length > 0) body["recipients"] = data.recipients;
        if (data.group) body["group"] = data.group;
        if (data.sender_id) body["sender_id"] = data.sender_id;
        if (data.draft !== undefined) body["draft"] = data.draft;
        if (data.scheduled_at) body["scheduled_at"] = data.scheduled_at;
        return easyhostRequest("/v1/sms/campaigns", { method: "POST", body, idempotencyKey });
      }
      case "launchCampaign":
        return easyhostRequest(`/v1/campaigns/${data.id}/launch`, { method: "POST", body: {} });
      case "cancelCampaign":
        return easyhostRequest(`/v1/campaigns/${data.id}/cancel`, { method: "POST", body: {} });
    }
  });

const whatsappActionSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("buyInstance"),
    name: z.string().trim().min(2).max(60),
  }),
  z.object({
    op: z.literal("instanceAction"),
    id: uuidSchema,
    action: z.enum(WHATSAPP_ACTIONS),
    confirmation: z.string().trim().max(120).optional(),
  }),
  z.object({
    op: z.literal("send"),
    instance_id: uuidSchema,
    to: z.union([z.string().trim().min(6), z.array(z.string().trim().min(6)).min(1).max(10000)]),
    content: z.string().trim().min(1).max(1000),
    name: z.string().trim().max(120).optional(),
    attachment: z
      .object({
        name: z.string().trim().min(1).max(200),
        mime: z.string().trim().max(120).optional(),
        base64: z.string().min(1).max(14_000_000),
      })
      .optional(),
  }),
]);

export const easyhostWhatsAppAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => whatsappActionSchema.parse(input))
  .handler(async ({ data, context }): Promise<JsonObject> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    const idempotencyKey = crypto.randomUUID();

    if (data.op === "buyInstance") {
      return easyhostRequest("/v1/whatsapp/instances", {
        method: "POST",
        body: { name: data.name },
        idempotencyKey,
      });
    }
    if (data.op === "instanceAction") {
      const body: Record<string, unknown> = {};
      if (data.confirmation) body["confirmation"] = data.confirmation;
      return easyhostRequest(`/v1/whatsapp/instances/${data.id}/${data.action}`, {
        method: "POST",
        body,
      });
    }
    const body: Record<string, unknown> = {
      instance_id: data.instance_id,
      to: data.to,
      content: data.content,
    };
    if (data.name) body["name"] = data.name;
    if (data.attachment) body["attachment"] = data.attachment;
    return easyhostRequest("/v1/whatsapp/send", { method: "POST", body, idempotencyKey });
  });

const contactActionSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("upsert"),
    id: uuidSchema.optional(),
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().min(6).max(32),
    group: z.string().trim().max(80).optional(),
    opted_out: z.boolean().optional(),
  }),
  z.object({ op: z.literal("delete"), id: uuidSchema }),
  z.object({
    op: z.literal("import"),
    contacts: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(120),
          phone: z.string().trim().min(6).max(32),
          group: z.string().trim().max(80).optional(),
          opted_out: z.boolean().optional(),
        }),
      )
      .min(1)
      .max(1000),
  }),
]);

export const easyhostContactAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => contactActionSchema.parse(input))
  .handler(async ({ data, context }): Promise<JsonObject> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    if (data.op === "delete") {
      return easyhostRequest(`/v1/contacts/${data.id}`, { method: "DELETE" });
    }
    if (data.op === "import") {
      return easyhostRequest("/v1/contacts/import", { method: "POST", body: data.contacts });
    }
    const body: Record<string, unknown> = { name: data.name, phone: data.phone };
    if (data.id) body["id"] = data.id;
    if (data.group !== undefined) body["group"] = data.group;
    if (data.opted_out !== undefined) body["opted_out"] = data.opted_out;
    return easyhostRequest("/v1/contacts", { method: "POST", body });
  });

const webhookActionSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("upsert"),
    id: uuidSchema.optional(),
    name: z.string().trim().min(2).max(80).optional(),
    url: z.string().url().max(2048),
    enabled: z.boolean().optional(),
    events: z.array(z.enum(WEBHOOK_EVENTS)).optional(),
    rotate_secret: z.boolean().optional(),
  }),
  z.object({ op: z.literal("test"), id: uuidSchema }),
  z.object({ op: z.literal("delete"), id: uuidSchema }),
]);

export const easyhostWebhookAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => webhookActionSchema.parse(input))
  .handler(async ({ data, context }): Promise<JsonObject> => {
    await assertEasyhostAdmin(context.supabase, context.userId);
    if (data.op === "delete") {
      return easyhostRequest(`/v1/webhooks/${data.id}`, { method: "DELETE" });
    }
    if (data.op === "test") {
      return easyhostRequest(`/v1/webhooks/${data.id}/test`, {
        method: "POST",
        body: {},
        idempotencyKey: crypto.randomUUID(),
      });
    }
    const body: Record<string, unknown> = { url: data.url };
    if (data.id) body["id"] = data.id;
    if (data.name) body["name"] = data.name;
    if (data.enabled !== undefined) body["enabled"] = data.enabled;
    if (data.events !== undefined) body["events"] = data.events;
    if (data.rotate_secret !== undefined) body["rotate_secret"] = data.rotate_secret;
    return easyhostRequest("/v1/webhooks", { method: "POST", body });
  });