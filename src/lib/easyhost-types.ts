export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export const DNS_RECORD_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV", "CAA"] as const;
export type DnsRecordType = (typeof DNS_RECORD_TYPES)[number];

export const WHATSAPP_ACTIONS = ["state", "connect", "restart", "disconnect", "recreate"] as const;
export type WhatsAppAction = (typeof WHATSAPP_ACTIONS)[number];

export const WEBHOOK_EVENTS = [
  "invoice.created",
  "invoice.paid",
  "invoice.updated",
  "service.created",
  "service.updated",
  "service.renewed",
  "ticket.created",
  "ticket.updated",
  "purchase.paid",
  "sender.approved",
  "sender.rejected",
  "campaign.queued",
  "message.accepted",
  "message.failed",
  "message.unknown",
  "message.status",
  "instance.active",
  "instance.connection",
] as const;
export type WebhookEventName = (typeof WEBHOOK_EVENTS)[number];

export const EASYHOST_LIST_RESOURCES = [
  "services",
  "domains",
  "dns",
  "invoices",
  "tickets",
  "sms/senders",
  "sms/messages",
  "sms/campaigns",
  "contacts",
  "whatsapp/instances",
  "whatsapp/messages",
  "webhooks",
  "webhooks/deliveries",
] as const;
export type EasyhostListResource = (typeof EASYHOST_LIST_RESOURCES)[number];

export const EASYHOST_DETAIL_RESOURCES = [
  "services",
  "domains",
  "invoices",
  "tickets",
  "sms/messages",
  "whatsapp/messages",
] as const;
export type EasyhostDetailResource = (typeof EASYHOST_DETAIL_RESOURCES)[number];

export interface EasyhostPaginated<T> {
  data: T[];
  page: number;
  per_page: number;
  total: number;
}

export interface EasyhostService {
  id: string;
  name: string;
  kind: string;
  domain: string;
  status: string;
  price: number;
  cycle: string;
  next_due: string | null;
  provisioning: string | null;
}

export interface EasyhostDnsRecord {
  id: string;
  domain: string;
  type: string;
  name: string;
  value: string;
  ttl: number;
  priority: number | null;
}

export interface EasyhostInvoice {
  id: string;
  number: string;
  description: string;
  amount: number;
  subtotal: number;
  vat: number;
  status: string;
  due_date: string;
  paid_at: string | null;
  payment_ref: string;
}

export interface EasyhostTicket {
  id: string;
  subject: string;
  department: string;
  priority: string;
  status: string;
  updated_at: string;
}

export interface EasyhostContact {
  id: string;
  name: string;
  phone: string;
  group: string;
  opted_out: boolean;
}

export interface EasyhostSmsSender {
  id: string;
  name: string;
  status: string;
  evidence: string | null;
  units: number;
  is_default: boolean;
  created_at: string;
}

export interface EasyhostMessage {
  id: string;
  recipient: string;
  status: string;
  units: number;
  provider_id: string | null;
  error: string | null;
  created_at: string;
  channel: string;
  campaign: string;
  body: string;
}

export interface EasyhostCampaign {
  id: string;
  name: string;
  channel: string;
  body: string;
  status: string;
  scheduled_at: string | null;
  created_at: string;
  total: number;
  accepted: number;
  failed: number;
  queued: number;
}

export interface EasyhostWhatsAppInstance {
  id: string;
  name: string;
  status: string;
  connection_state: string;
  next_due: string | null;
  checked_at: string | null;
  error: string | null;
  service_id: string | null;
}

export interface EasyhostWebhook {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  events: string[];
  created_at: string;
}

export interface EasyhostWebhookDelivery {
  id: string;
  webhook_id: string | null;
  destination: string;
  event: string;
  status: string;
  attempts: number;
  error: string | null;
  created_at: string;
}

export interface EasyhostPurchase {
  id: string;
  number: string;
  amount: number;
  status: string;
  pay_url: string | null;
}

export interface EasyhostConnectionStatus {
  accountId: string;
  smsUnits: number;
  gatewayOutcome: string;
  latencyMs: number | null;
  checkedAt: string;
}

/** Easyhost SMS billing: 160 characters per unit. */
export function calculateSmsUnits(content: string): number {
  const len = content.length;
  if (len === 0) return 0;
  return Math.ceil(len / 160);
}

/** Easyhost WhatsApp disconnect/recreate requires confirmation matching the exact instance name. */
export function requiresInstanceConfirmation(action: WhatsAppAction): boolean {
  return action === "disconnect" || action === "recreate";
}

/** Parse newline-separated "Name, Phone, Group?" rows for bulk contact import. */
export function parseBulkContacts(
  raw: string,
): Array<{ name: string; phone: string; group?: string }> {
  const result: Array<{ name: string; phone: string; group?: string }> = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(/[;,]/).map((p) => p.trim());
    const name = parts[0] ?? "";
    const phone = parts[1] ?? "";
    const group = parts[2] ?? "";
    if (!name || !phone) continue;
    if (group) {
      result.push({ name, phone, group });
    } else {
      result.push({ name, phone });
    }
  }
  return result;
}

/** Split recipient text (comma/semicolon/newline) into trimmed non-empty recipients. */
export function parseRecipientList(raw: string): string[] {
  return raw
    .split(/[\r\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Only allow same-origin relative paths for login redirects. */
export function sanitizeRedirectPath(input: unknown, fallback = "/easyhost"): string {
  if (typeof input !== "string") return fallback;
  if (!input.startsWith("/") || input.startsWith("//")) return fallback;
  return input;
}