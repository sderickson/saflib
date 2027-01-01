import { execFileSync, spawnSync } from "node:child_process";

/**
 * Reads a secret from 1Password, which asks the developer, then signs out:
 * an approval is for everything in the account, and would otherwise last for
 * whatever runs in this terminal next. `OP_ACCOUNT` says which account.
 * `staySignedIn`: for reading several with one approval; the caller then ends
 * with {@link signOutOfSecrets}.
 */
export function readSecret(ref: string, { staySignedIn = false } = {}): string {
  try {
    return execFileSync("op", ["read", "--no-newline", ref], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120_000 });
  } finally {
    if (!staySignedIn) signOutOfSecrets();
  }
}

/** Ends the developer's approval to read from 1Password. */
export function signOutOfSecrets(): void {
  spawnSync("op", ["signout"], { stdio: "ignore", timeout: 10_000 });
}
