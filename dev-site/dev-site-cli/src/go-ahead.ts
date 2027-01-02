import { GO_AHEAD } from "@saflib/dev-site-runner/lib/deploy-messages";

/** Resolves once the runner that started this passes on the developer's yes; rejects when it's called off. */
export function goAhead(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = () => {
      process.off("message", answer);
      signal.removeEventListener("abort", stop);
    };
    const answer = (message: unknown) => {
      if (message === GO_AHEAD) (done(), resolve());
    };
    const stop = () => (done(), reject(signal.reason as Error));
    if (signal.aborted) return reject(signal.reason as Error);
    process.on("message", answer);
    signal.addEventListener("abort", stop);
  });
}
