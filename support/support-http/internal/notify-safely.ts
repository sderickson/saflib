import { getSafReporters } from "@saflib/node";

/**
 * Run a notification without letting it fail the request: the change it's
 * about has already happened, so a failed email is logged, not returned.
 */
export async function notifySafely(send: (() => Promise<void>) | undefined): Promise<void> {
  if (!send) return;
  try {
    await send();
  } catch (error) {
    getSafReporters().logError(error);
  }
}
