import { match, keywordScore, decide } from "../src/match.js";
import { JOB, PEOPLE } from "../src/examples.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const texts = PEOPLE.map((p) => p.resume);
let who = 0;
let result = null;
let choice = null;

$("people").append(...PEOPLE.map((p, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.innerHTML = `${p.name}<small>${p.note}</small>`;
  b.onclick = () => { who = i; $("text").value = texts[i]; reset(); show(true); };
  return b;
}));

function show(animate = false) {
  const text = $("text").value;
  texts[who] = text;
  result = match(text, JOB);
  const naive = keywordScore(text, JOB);
  [...$("people").children].forEach((b, i) => b.setAttribute("aria-pressed", i === who));

  // Highlights sit behind a see-through text box, so the resume stays editable.
  const marks = result.results.filter((r) => r.evidence).map((r) => ({ a: r.evidence.line[0], b: r.evidence.line[1], kind: r.evidence.kind, tag: "mark" }));
  const layers = [...marks, ...result.ignored.map(([a, b]) => ({ a, b, tag: "del" }))].sort((x, y) => x.a - y.a);
  let html = "";
  let at = 0;
  for (const m of layers) {
    if (m.a < at) continue;
    html += `${esc(text.slice(at, m.a))}<${m.tag}${m.kind ? ` class="${m.kind}"` : ""} data-at="${m.a}">${esc(text.slice(m.a, m.b))}</${m.tag}>`;
    at = m.b;
  }
  $("back").innerHTML = `${html}${esc(text.slice(at))}\n`;

  $("score").textContent = result.score;
  $("naive").textContent = naive;
  const listed = result.results.filter((r) => ["listed", "wish"].includes(r.evidence?.kind)).length;
  $("say").textContent = {
    shortlist: "The resume describes relevant work. Suggested: shortlist.",
    hold: "Partly relevant experience. Suggested: hold and speak to the candidate.",
    "not enough shown": listed >= 3 ? "The skills are listed, but the resume does not describe using them." : "The resume does not show enough relevant experience yet.",
  }[result.suggestion];
  if (!$("needs").children.length) $("needs").innerHTML = JOB.needs.map((n) => `<li><b>${n.name}<em>${n.must ? "Must have" : ""}${n.years ? `, ${n.years} years` : ""}</em></b><i></i><span></span><small></small></li>`).join("");
  result.results.forEach((r, i) => {
    const li = $("needs").children[i];
    li.querySelector("i").style.setProperty("--v", `${Math.round(r.score * 100)}%`);
    li.querySelector("span").textContent = r.reason;
    li.querySelector("small").textContent = r.evidence ? `"${text.slice(...r.evidence.line)}"` : "";
  });
  $("suggest").innerHTML = `Suggestion for <strong>${PEOPLE[who].name}</strong>: ${result.suggestion}.${result.missing.length ? ` Not shown: ${result.missing.join(", ").toLowerCase()}.` : ""}`;
  requestAnimationFrame(() => wires(animate));
}

function wires(animate) {
  if (innerWidth < 960) return $("wires").replaceChildren();
  const box = $("desk").getBoundingClientRect();
  const paper = $("back").getBoundingClientRect();
  $("wires").innerHTML = result.results.map((r, i) => {
    if (!r.evidence) return "";
    const mark = $("back").querySelector(`[data-at="${r.evidence.line[0]}"]`);
    if (!mark) return "";
    const rects = mark.getClientRects();
    const a = rects[rects.length - 1];
    const b = $("needs").children[i].getBoundingClientRect();
    const [x1, y1, x2, y2] = [Math.min(a.right, paper.right) - box.left + 5, a.top + a.height / 2 - box.top, b.left - box.left - 1, b.top + b.height / 2 - box.top];
    const mid = x1 + (x2 - x1) * 0.55;
    const still = !animate || matchMedia("(prefers-reduced-motion:reduce)").matches;
    const solid = ["did", "helped"].includes(r.evidence.kind);
    const d = `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
    const anim = !still && solid ? ` pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur=".7s" begin="indefinite" fill="freeze" data-d="${i * 110}"/></path>` : "/>";
    return `<path class="${r.evidence.kind}" d="${d}" stroke-width="${2.5 + r.score * 4}"${anim}`;
  }).join("");
  $("wires").querySelectorAll("animate").forEach((a) => a.beginElementAt(+a.dataset.d / 1000));
}

$("text").oninput = () => { reset(); show(); };
addEventListener("resize", () => wires(false));
document.fonts.ready.then(() => wires(false));

/* ---------- the decision ---------- */
function reset() {
  choice = null;
  $("saved").textContent = "";
  $("why").value = "";
  document.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", false));
}
document.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => {
  choice = b.dataset.d;
  document.querySelectorAll("[data-d]").forEach((x) => x.setAttribute("aria-pressed", x === b));
}));
$("decide").onsubmit = (e) => {
  e.preventDefault();
  try {
    const d = decide(result, { decision: choice, by: $("by").value, reason: $("why").value });
    $("saved").textContent = `Saved: ${{ shortlist: "shortlist", hold: "hold", reject: "not selected" }[d.decision]}, by ${d.by}. The suggestion was ${d.suggested}, with a score of ${d.score}.`;
  } catch (error) {
    $("saved").textContent = error.message;
  }
};
reset();
$("text").value = texts[0];
show(true);
