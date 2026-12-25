// npm run demo
import { match, keywordScore } from "./match.js";
import { JOB, PEOPLE } from "./examples.js";

console.log(`${JOB.title}\n`);
for (const p of PEOPLE) {
  const r = match(p.resume, JOB, { thisYear: 2026 });
  console.log(`${p.name}: ${r.score} (${r.suggestion}). Keyword software would say ${keywordScore(p.resume, JOB)}.`);
  for (const { need, reason, evidence } of r.results) {
    console.log(`  ${need.name.padEnd(26)} ${reason}${evidence ? `: "${p.resume.slice(...evidence.line)}"` : ""}`);
  }
  console.log();
}
