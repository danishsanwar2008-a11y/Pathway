// Loads the service role key for the import scripts, and refuses to run if it could
// leak. Messages only ever name variables and files, never a value.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const ENV_FILE = ".env.local";

export function readEnvFile() {
  if (!existsSync(ENV_FILE)) return {};
  const values = {};
  for (const line of readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (match) values[match[1]] = match[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return values;
}

const git = (args, input) => execFileSync("git", args, { encoding: "utf8", input, stdio: ["pipe", "pipe", "ignore"] });

function succeeds(args, input) {
  try {
    git(args, input);
    return true;
  } catch {
    return false;
  }
}

// Every problem found, as plain sentences. Empty means safe.
export function findSecretProblems() {
  const problems = [];
  const env = readEnvFile();

  if (!succeeds(["check-ignore", "-q", ENV_FILE])) problems.push(`${ENV_FILE} isn't gitignored.`);
  if (succeeds(["ls-files", "--error-unmatch", ENV_FILE])) problems.push(`${ENV_FILE} is tracked by git.`);
  if (git(["diff", "--cached", "--name-only"]).split("\n").includes(ENV_FILE)) problems.push(`${ENV_FILE} is staged.`);

  const exposed = Object.keys(env).filter((name) => name.startsWith("VITE_") && /SERVICE|SECRET/.test(name));
  if (exposed.length) problems.push(`${exposed.join(", ")} has a VITE_ prefix, which would publish it in the website's code.`);

  // Grep for the value, passed on stdin so it never appears in a process list.
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (key && succeeds(["grep", "-q", "-F", "-f", "-", "--", "."], `${key}\n`)) {
    problems.push("The service role key's value is in a file tracked by git.");
  }
  if (succeeds(["grep", "-q", "SUPABASE_SERVICE_ROLE_KEY", "--", "src", ".env.example", "index.html"])) {
    problems.push("SUPABASE_SERVICE_ROLE_KEY is mentioned in site code or .env.example.");
  }
  return problems;
}

// The Supabase admin client. It bypasses row security, so scripts stop if anything's wrong.
export function adminClient() {
  const problems = findSecretProblems();
  if (problems.length) {
    console.error(`Stopped. Fix this first:\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = readEnvFile();
  if (!url || !key) {
    console.error(`Stopped. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to ${ENV_FILE}.`);
    process.exit(1);
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
