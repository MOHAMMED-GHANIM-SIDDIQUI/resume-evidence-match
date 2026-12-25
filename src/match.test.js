import test from "node:test";
import assert from "node:assert/strict";
import { match, keywordScore, decide, yearsIn, pieces } from "./match.js";
import { JOB, PEOPLE } from "./examples.js";

const opt = { thisYear: 2026 };
const person = (name) => PEOPLE.find((p) => p.name === name).resume;
const need = (result, id) => result.results.find((r) => r.need.id === id);
const only = (text, need) => match(text, { title: "x", needs: [{ id: "n", name: "n", phrases: ["cnc"], ...need }] }, opt);

test("real work in plain words is shortlisted", () => {
  const r = match(person("Meera"), JOB, opt);
  assert.equal(r.suggestion, "shortlist");
  assert.equal(need(r, "cnc").evidence.years, 6);
});

test("a list of keywords is not experience", () => {
  const resume = person("Rohit");
  assert.equal(keywordScore(resume, JOB), 100);
  const r = match(resume, JOB, opt);
  assert.ok(r.score < 45, `got ${r.score}`);
  assert.notEqual(r.suggestion, "shortlist");
  assert.ok(r.missing.includes("Runs a CNC machine"));
});

test("Hinglish counts as much as English", () => {
  const r = match(person("Salim"), JOB, opt);
  assert.equal(r.suggestion, "shortlist");
  assert.equal(need(r, "cnc").evidence.years, 5);
});

test("a helper is held for a person to look at, not turned away", () => {
  assert.equal(match(person("Anu"), JOB, opt).suggestion, "hold");
});

test("every point can be traced to words in the resume", () => {
  for (const p of PEOPLE) {
    for (const r of match(p.resume, JOB, opt).results) {
      if (!r.evidence) { assert.equal(r.score, 0); continue; }
      const words = p.resume.slice(...r.evidence.words).toLowerCase();
      assert.ok(r.need.phrases.some((ph) => words.startsWith(ph.split(" ")[0])), `"${words}" backs ${r.need.name}`);
    }
  }
});

test("age, gender, religion and family details never change the score", () => {
  const base = person("Meera");
  const before = match(base, JOB, opt);
  const extra = `Religion: any\nMarital status: any\nAge: 58\nGender: Female\nFather's name: CNC glass drawing\n${base}`;
  const after = match(extra, JOB, opt);
  assert.equal(after.score, before.score);
  assert.equal(after.ignored.length, before.ignored.length + 5);
});

test("strength follows what the sentence says", () => {
  const order = ["Operated a CNC machine.", "Assisted the CNC operator.", "Skills: CNC, welding, paint", "I want to work in CNC.", "I have no experience with CNC."].map((t) => only(t).results[0].score);
  assert.deepEqual(order, [...order].sort((a, b) => b - a));
  assert.equal(new Set(order).size, 5);
});

test("part of a word does not count", () => {
  assert.equal(only("Worked at Cncorp for years").results[0].evidence, null);
  assert.equal(match("Sold glasses and glassware", { title: "x", needs: [{ id: "g", name: "g", phrases: ["glass"] }] }, opt).results[0].evidence.words[1], 12);
});

test("years are read from ranges, numbers and Hinglish", () => {
  assert.equal(yearsIn("2019 - 2025", 2026), 6);
  assert.equal(yearsIn("2020 to present", 2026), 6);
  assert.equal(yearsIn("4+ years on CNC", 2026), 4);
  assert.equal(yearsIn("5 saal se", 2026), 5);
  assert.equal(yearsIn("Shift of 2 hours", 2026), null);
});

test("positions survive repeated sentences", () => {
  const text = "Ran CNC. Ran CNC.\nRan CNC.";
  assert.deepEqual(pieces(text).map((p) => [p.start, text.slice(p.start, p.end)]), [[0, "Ran CNC."], [9, "Ran CNC."], [18, "Ran CNC."]]);
});

test("a person decides, and disagreeing needs a reason", () => {
  const r = match(person("Anu"), JOB, opt);
  assert.throws(() => decide(r, { decision: "shortlist", by: "" }), /name of the person/);
  assert.throws(() => decide(r, { decision: "shortlist", by: "Asha" }), /goes against/);
  assert.equal(decide(r, { decision: "shortlist", by: "Asha", reason: "Strong on the shop floor visit" }).suggested, "hold");
});
