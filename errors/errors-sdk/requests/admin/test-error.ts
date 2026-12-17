import { useMutation } from "@tanstack/vue-query";
import { handleClientMethod, TanstackError } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Raise a test error on the server (`POST /admin/test-error`, site admins). */
export async function postAdminTestError(): Promise<void> {
  await handleClientMethod(getClient().POST("/admin/test-error", {}));
}

/** {@link postAdminTestError} as a mutation. */
export function usePostAdminTestErrorMutation() {
  return useMutation<void, TanstackError, void>({
    mutationFn: () => postAdminTestError(),
  });
}
