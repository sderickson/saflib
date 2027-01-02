import path from "node:path";
import { imageInputHashes, type ImageInputHash } from "@saflib/docker/run-build";
import { deployPlatforms } from "./commands.ts";
import type { DeployConfig } from "./config.ts";
import { hashDirectory, type ReleaseStamp } from "./release.ts";
import { captureRemote, readRemoteScript } from "./remote.ts";

/** One image the deploy builds: whether the server runs what this checkout would build. */
export interface ImageDiff {
  image: string;
  /** The input hash this checkout builds it under (one per platform). */
  local: string[];
  /** The input hashes of the server's containers of it (or, with none, of its last pulled image). */
  deployed: string[];
  /** Read from the pulled image: no container of it is left (a one-shot job, pruned after it exited). */
  fromImage?: boolean;
  /** What this checkout builds it from: files and folders, relative to the monorepo's root (`""` for all of it). */
  sources: string[];
  changed: boolean;
}

/** How a deploy package's checkout differs from what its server runs (`saf-deploy diff`). */
export interface DeployDiff {
  images: ImageDiff[];
  /** remote-assets/ (compose files, config): its hash here and in the server's release stamp. */
  assets: { local: string; deployed: string | null; changed: boolean };
  /** Its last deploy uploaded its files, and stopped before they were all in use. */
  unfinished?: boolean;
  /** The product commit the server's last sync came from, when its stamp says. */
  deployedCommit: string | null;
  changed: boolean;
}

/** What `deployed.sh` printed: the release stamp and each container's image and input hash. */
export interface DeployedState {
  release: ReleaseStamp | null;
  unfinished?: boolean;
  containers: Array<{ image: string; inputHash: string }>;
  /** The images the compose files name, as last pulled on the server. */
  images: Array<{ image: string; inputHash: string }>;
}

const MARK = "SAF-DEPLOYED ";

/** Parses `deployed.sh`'s output (lines it didn't write, e.g. a login banner, are skipped). */
export function parseDeployedState(output: string): DeployedState {
  const state: DeployedState = { release: null, containers: [], images: [] };
  for (const line of output.split("\n")) {
    if (!line.startsWith(MARK)) continue;
    const [kind, ...rest] = line.slice(MARK.length).split(" ");
    if (kind === "release") {
      try {
        state.release = JSON.parse(rest.join(" ")) as ReleaseStamp;
      } catch {
        state.release = null;
      }
    } else if (kind === "unfinished") {
      state.unfinished = true;
    } else if ((kind === "container" || kind === "image") && rest[0]) {
      state[kind === "container" ? "containers" : "images"].push({ image: rest[0], inputHash: rest[1] ?? "" });
    }
  }
  return state;
}

/** `ghcr.io/owner/app-monolith:latest` → `app-monolith`. */
function imageName(ref: string): string {
  const last = ref.split("@")[0]!.split("/").pop()!;
  return last.replace(/:[^:]*$/, "");
}

/**
 * Compares this checkout with the server: an image differs when none of its
 * containers there (or, with none left, its last pulled image) carries an
 * input hash this checkout builds, and remote-assets when its hash isn't the one in the server's
 * release stamp (or there's no stamp).
 */
export function compareDeploy(
  local: { images: ImageInputHash[]; assetsHash: string },
  deployed: DeployedState,
): DeployDiff {
  const names = [...new Set(local.images.map((i) => i.image))];
  const images = names.map((image): ImageDiff => {
    const mine = [...new Set(local.images.filter((i) => i.image === image).map((i) => i.inputHash))];
    const hashes = (list: DeployedState["containers"]) =>
      [...new Set(list.filter((c) => imageName(c.image) === image).map((c) => c.inputHash))];
    const running = hashes(deployed.containers);
    const theirs = running.length ? running : hashes(deployed.images);
    return {
      image,
      local: mine,
      deployed: theirs,
      ...(running.length || !theirs.length ? {} : { fromImage: true }),
      sources: [...new Set(local.images.filter((i) => i.image === image).flatMap((i) => i.sources))],
      changed: !theirs.some((h) => mine.includes(h)),
    };
  });
  const deployedAssets = deployed.release?.assets_hash ?? null;
  const assets = { local: local.assetsHash, deployed: deployedAssets, changed: deployed.unfinished === true || deployedAssets !== local.assetsHash };
  return {
    images,
    assets,
    ...(deployed.unfinished ? { unfinished: true } : {}),
    deployedCommit: deployed.release?.commits?.root ?? null,
    changed: assets.changed || images.some((i) => i.changed),
  };
}

/** Compares the deploy package's checkout with what its server runs. */
export async function diffDeploy(config: DeployConfig): Promise<DeployDiff> {
  const images = imageInputHashes({
    cwd: config.deployDir,
    composeFiles: config.composeFiles,
    platform: deployPlatforms(config),
  });
  const assetsHash = hashDirectory(path.join(config.deployDir, "remote-assets"));
  const deployed = parseDeployedState(await captureRemote(config, readRemoteScript("deployed")));
  return compareDeploy({ images, assetsHash }, deployed);
}

/** The diff as lines for the terminal. */
export function describeDeployDiff(diff: DeployDiff): string[] {
  const lines = diff.images.map(
    (i) => `${i.changed ? "changed " : "same    "} image ${i.image}${i.changed && !i.deployed.length ? " (not on the server)" : ""}${i.fromImage ? " (no container left; compared with the pulled image)" : ""}`,
  );
  lines.push(
    `${diff.assets.changed ? "changed " : "same    "} remote-assets${diff.assets.changed && !diff.assets.deployed ? " (no release stamp there)" : ""}`,
  );
  if (diff.unfinished) lines.push("Its last deploy didn't finish.");
  if (diff.deployedCommit) lines.push(`Last deployed from ${diff.deployedCommit.slice(0, 12)}.`);
  lines.push(diff.changed ? "This checkout differs from what's deployed." : "The server runs what this checkout would deploy.");
  return lines;
}
