import { TanstackError, handleClientMethod } from "@saflib/sdk";

type Request<T> = Parameters<typeof handleClientMethod<T>>[0];

/**
 * {@link handleClientMethod}, with the server's own message on the error. That
 * isn't for a product's pages, which translate; here it says what's in the
 * way, to the developer whose machine it's about.
 */
export async function ask<T>(request: Request<T>): Promise<T> {
  let said: unknown;
  try {
    return await handleClientMethod<T>(
      request.then((result) => {
        said = (result.error as { message?: unknown } | undefined)?.message;
        return result;
      }),
    );
  } catch (error) {
    if (error instanceof TanstackError && typeof said === "string") error.message = said;
    throw error;
  }
}
