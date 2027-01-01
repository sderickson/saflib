import { execFileSync } from "node:child_process";

/** What {@link githubEnv} adds, for {@link withoutGithubToken} to take away. */
const TOKEN_ENV = /^(GH_TOKEN|GIT_CONFIG_(COUNT|KEY_\d+|VALUE_\d+))$/;

/**
 * The environment in which `gh` and `git` use a token for GitHub, whatever
 * else is signed in on this machine. An SSH remote is read over HTTPS, so no
 * SSH key is asked for, but pushed to over SSH, as the token needn't be able
 * to. No hooks run, as they'd have the token too.
 * The token is in no argument, where other programs could see it.
 */
export function githubEnv(token: string): Record<string, string> {
  const config = [
    ["url.https://github.com/.insteadOf", "git@github.com:"],
    ["url.https://github.com/.insteadOf", "ssh://git@github.com/"],
    ["url.git@github.com:.pushInsteadOf", "git@github.com:"],
    ["url.git@github.com:.pushInsteadOf", "ssh://git@github.com/"],
    ["url.git@github.com:.pushInsteadOf", "https://github.com/"],
    // Empty first: it drops the machine's own helpers, which could answer instead or save the token.
    ["credential.helper", ""],
    ["credential.https://github.com.helper", ""],
    ["credential.https://github.com.helper", '!f() { test "$1" = get && echo username=x-access-token && echo "password=$GH_TOKEN"; }; f'],
    ["core.hooksPath", "/dev/null"],
  ];
  return {
    GH_TOKEN: token,
    GIT_CONFIG_COUNT: String(config.length),
    ...Object.fromEntries(config.flatMap(([key, value], n) => [[`GIT_CONFIG_KEY_${n}`, key!], [`GIT_CONFIG_VALUE_${n}`, value!]])),
  };
}

/** An environment without the token, for running code that's being landed. */
export const withoutGithubToken = (env: NodeJS.ProcessEnv): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(env).filter(([name]) => !TOKEN_ENV.test(name)));

/**
 * Reads the GitHub token from 1Password, which asks the developer, and has
 * this process and what it starts use it. It's gone when the process ends.
 */
export function signInToGithub(ref: string, log: (line: string) => void): void {
  log("Asking 1Password for the GitHub token; approve it there");
  let token: string;
  try {
    token = execFileSync("op", ["read", "--no-newline", ref], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120_000 });
  } catch (error) {
    const said = String((error as { stderr?: string }).stderr ?? "").trim();
    throw new Error(`1Password didn't give the GitHub token, so nothing was pushed or merged.${said ? ` It said: ${said}` : ""}`);
  }
  Object.assign(process.env, githubEnv(token));
}
