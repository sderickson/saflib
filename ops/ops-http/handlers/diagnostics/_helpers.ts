import { opsServiceStorage } from "../../context.ts";

export const RUN_ID = /^[A-Za-z0-9]{6,32}$/;

export function probes() {
  return opsServiceStorage.getStore()!.diagnostics!.probes;
}
