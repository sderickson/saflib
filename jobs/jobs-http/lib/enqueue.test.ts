import { describe, it, expect } from "vitest";
import { enqueueFailedError } from "./enqueue.ts";

describe("enqueueFailedError", () => {
  it("makes a refused enqueue a server error, keeping what the jobs service said", () => {
    const error = enqueueFailedError(403, 'Operation "a" may not enqueue "b"');
    expect(error.status).toBe(500);
    expect(error.expose).toBe(false);
    expect(error.message).toBe(
      'Enqueue failed (jobs service answered 403): Operation "a" may not enqueue "b"',
    );
  });

  it("says so when the jobs service gave no message", () => {
    expect(enqueueFailedError(422).message).toBe(
      "Enqueue failed (jobs service answered 422): no message",
    );
  });
});
