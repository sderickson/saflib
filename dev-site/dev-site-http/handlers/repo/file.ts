import { createHandler } from "@saflib/express";
import type { ResponseBody, QueryParams } from "@saflib/dev-site-spec/operations/getRepoFile";
import createError from "http-errors";
import { GitCommandError } from "@saflib/git/errors/git-command-error";
import { listTree } from "@saflib/git/objects/list-tree";
import { readBlob } from "@saflib/git/objects/read-blob";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import { getDevSiteHttpContext } from "../../context.ts";
import { readWorkingTreeFiles } from "../../lib/working-tree-files.ts";

export const getRepoFileHandler = createHandler(async (req, res) => {
  const { repo_root } = getDevSiteHttpContext();
  const query = (req.query ?? {}) as NonNullable<QueryParams["getRepoFile"]>;
  const ref = query.ref;
  const path = query.path;
  if (!ref) {
    throw createError(400, "ref is required", { code: "MISSING_REF" });
  }
  if (!path) {
    throw createError(400, "path is required", { code: "MISSING_PATH" });
  }

  // At HEAD, prefer the working tree so live-dev scope docs (README / JSDoc /
  // package.json description) show up before they're committed.
  const head = resolveRef(repo_root, "HEAD");
  const tip = resolveRef(repo_root, ref);
  const atHead =
    !head.error && !tip.error && head.result === tip.result;
  if (atHead) {
    const wt = readWorkingTreeFiles(repo_root, [path]).get(path);
    if (wt !== undefined) {
      const response: ResponseBody["getRepoFile"][200] = { path, content: wt };
      res.status(200).json(response);
      return;
    }
  }

  const tree = listTree(repo_root, ref);
  if (tree.error) {
    switch (true) {
      case tree.error instanceof GitCommandError:
        throw createError(500, tree.error.message, {
          code: "GIT_COMMAND_FAILED",
        });
      default:
        throw tree.error satisfies never;
    }
  }

  const entry = tree.result.find((e) => e.path === path);
  if (!entry) {
    throw createError(404, `File not found: ${path}`, {
      code: "FILE_NOT_FOUND",
    });
  }

  const blob = readBlob(repo_root, entry.blobHash);
  if (blob.error) {
    switch (true) {
      case blob.error instanceof GitCommandError:
        throw createError(500, blob.error.message, {
          code: "GIT_COMMAND_FAILED",
        });
      default:
        throw blob.error satisfies never;
    }
  }

  const response: ResponseBody["getRepoFile"][200] = {
    path,
    content: blob.result,
  };
  res.status(200).json(response);
});
