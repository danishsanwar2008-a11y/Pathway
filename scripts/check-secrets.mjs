// Confirms the service role key can't leak. Run with: npm run check:secrets
import { findSecretProblems } from "./lib/env.mjs";

const problems = findSecretProblems();
if (problems.length) {
  console.error(`Problems found:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("OK: .env.local is ignored, unstaged, and untracked, and the service role key isn't exposed.");
