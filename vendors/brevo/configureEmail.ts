import type { SecretStore } from "@saflib/secret-store";
import { getSafReporters } from "@saflib/node";
import type { EmailService } from "@saflib/email-service";
import { createEmailService } from "./createEmailService.ts";
import packageSecrets from "./secrets.json" with { type: "json" };

export const BREVO_API_KEY_NAME = "BREVO_API_KEY";

/**
 * Resolves a Brevo-backed {@link EmailService} from the secret store using
 * this package's `secrets.json`. Missing/empty secrets fall back to mock.
 */
export async function configureEmail(store: SecretStore): Promise<EmailService> {
  const out = await store.getSecretByName(BREVO_API_KEY_NAME, packageSecrets);
  const { log } = getSafReporters();
  let apiKey: string | "mock";
  const keySet = out.result !== undefined && out.result.trim() !== "";
  if (out.result !== undefined && out.result.trim() !== "") {
    apiKey = out.result.trim();
  } else {
    // Put details in the message — console printf omits winston metadata.
    const detail = out.error
      ? `${out.error.name}: ${out.error.message}`
      : "empty result";
    log.warn(
      `[email] BREVO_API_KEY not found in secret store, using mock (${detail})`,
    );
    apiKey = "mock";
  }

  const client = createEmailService(apiKey);
  // Never any part of the key: logs are read more widely than the secret store.
  const mode = apiKey === "mock" ? "mock" : "live";
  log.info(`[email] Brevo email client ready: API key ${keySet ? "set" : "not set"}, ${mode} mode`);
  return client;
}
