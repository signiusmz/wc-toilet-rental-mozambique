import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const EASYHOST_GATEWAY_URL = "https://connector-gateway.lovable.dev/udc_easyhost_api";
const GATEWAY_VERIFY_URL = "https://connector-gateway.lovable.dev/api/v1/verify_credentials";

function readGatewayCredentials(): { lovableApiKey: string; connectionApiKey: string } {
  const lovableApiKey = process.env["LOVABLE_API_KEY"];
  const connectionApiKey = process.env["UDC_EASYHOST_API_API_KEY"];
  if (!lovableApiKey) {
    throw new Error("LOVABLE_API_KEY não está configurada no servidor.");
  }
  if (!connectionApiKey) {
    throw new Error("A ligação Easyhost API (UDC_EASYHOST_API_API_KEY) não está activa neste projecto.");
  }
  return { lovableApiKey, connectionApiKey };
}

export async function assertEasyhostAdmin(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error) {
    console.error("[Easyhost] Role check failed:", error.message);
    throw new Error("Não foi possível verificar as permissões da conta.");
  }
  if (!data) {
    throw new Error("Acesso restrito: esta área exige permissão de administrador.");
  }
}

export interface EasyhostRequestOptions {
  method?: "GET" | "POST" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  idempotencyKey?: string;
}

export async function easyhostRequest<T = unknown>(
  path: string,
  options: EasyhostRequestOptions = {},
): Promise<T> {
  const { lovableApiKey, connectionApiKey } = readGatewayCredentials();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${EASYHOST_GATEWAY_URL}${normalizedPath}`);

  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers = new Headers({
    Authorization: `Bearer ${lovableApiKey}`,
    "X-Connection-Api-Key": connectionApiKey,
    Accept: "application/json",
  });

  if (options.idempotencyKey) {
    headers.set("Idempotency-Key", options.idempotencyKey);
  }

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
  };

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(url.toString(), init);
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Easyhost] ${init.method} ${normalizedPath} failed [${response.status}]: ${errorBody}`);
    let detail = errorBody;
    try {
      const parsed = JSON.parse(errorBody) as { error?: string; message?: string };
      detail = parsed.error || parsed.message || errorBody;
    } catch {
      // Keep plain text error body
    }
    throw new Error(`Easyhost API [${response.status}]: ${detail || response.statusText}`);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

export async function verifyEasyhostGatewayCredentials(): Promise<{
  outcome: string;
  latencyMs: number | null;
}> {
  const { lovableApiKey, connectionApiKey } = readGatewayCredentials();
  const response = await fetch(GATEWAY_VERIFY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableApiKey}`,
      "X-Connection-Api-Key": connectionApiKey,
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Easyhost] verify_credentials failed [${response.status}]: ${errorBody}`);
    throw new Error(`Falha ao validar credenciais Easyhost [${response.status}]: ${errorBody}`);
  }
  const json = (await response.json()) as {
    outcome?: string;
    latency_ms?: number;
    error?: string;
  };
  if (json.outcome === "failed") {
    throw new Error(`Credenciais Easyhost inválidas: ${json.error || "verifique a API Key"}`);
  }
  return {
    outcome: json.outcome ?? "verified",
    latencyMs: typeof json.latency_ms === "number" ? json.latency_ms : null,
  };
}