// Compares a resume with a job and shows the line behind every point.
//
// These are written rules, not a model. That is a choice: HR can read each rule,
// disagree with it, and explain a result to the person it is about.

const WORDS = {
  // What the sentence says the person did. The first match wins, so order matters.
  none: [/\bno (?:experience|knowledge)\b/i, /\bnever\b/i, /\bnot (?:worked|used|familiar)\b/i, /\bnahi\b/i],
  wish: [/\b(?:want|wish|hope|keen|eager|willing|interested)\b[^.]*\b(?:to|in)\b/i, /\bbasic (?:knowledge|idea)\b/i, /\bfamiliar with\b/i, /\bseekhna\b/i],
  helped: [/\b(?:helped|assisted|supported|helper|assistant|trainee|under supervision)\b/i, /\bmadad\b/i],
  did: [/\b(?:operated|operate|operating|ran|run|running|set|setting|made|make|making|cut|cutting|led|managed|programmed|built|repaired|checked|inspected|loaded|handled|trained|maintained|read|reading|worked|operator|followed|wore|prepared)\b/i, /\b(?:chalata|chalaya|chalati|banaya|kiya|karta|karti)\b/i],
};
const STRENGTH = { did: 1, helped: 0.55, listed: 0.4, wish: 0.2, none: 0 };
const REASON = {
  did: "Describes doing it",
  helped: "Helped with it",
  listed: "Named, but no work described",
  wish: "Wants to, or knows a little",
  none: "Says they have not done it",
};

// Never used for a score, whatever they say.
const PRIVATE = /^\s*(?:name|age|date of birth|dob|gender|sex|religion|caste|marital status|father'?s? name|husband'?s? name|nationality|address|photo)\s*[:\-]/i;

/** Splits text into lines and sentences, keeping where each one starts. */
export function pieces(text) {
  const out = [];
  for (const m of text.matchAll(/[^\n]+/g)) {
    let at = 0;
    for (const s of m[0].split(/(?<=[.!?])\s+/)) {
      const start = m[0].indexOf(s, at);
      at = start + s.length;
      if (s.trim()) out.push({ text: s, start: m.index + start, end: m.index + start + s.length });
    }
  }
  return out;
}

const clean = (s) => s.toLowerCase().replace(/[^a-z0-9+#\u0900-\u097f]+/g, " ").trim();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a phrase as whole words, allowing a plural or a common ending. */
function findPhrase(sentence, phrase) {
  const words = phrase.split(" ").map((w) => `${escape(w)}(?:s|es|ing|ed)?`);
  const m = new RegExp(`(?<![\\p{L}\\p{N}])${words.join("[\\s\\-/]+")}(?![\\p{L}\\p{N}])`, "iu").exec(sentence);
  return m ? [m.index, m.index + m[0].length] : null;
}

/** A list of three or more short items is a skills list, not a description of work. */
function isList(sentence) {
  const body = sentence.replace(/^\s*[\w ]{0,20}:/, "");
  const items = body.split(/[,;|\u2022]/);
  return items.length >= 3 && items.every((i) => clean(i).split(" ").length <= 4);
}

function kindOf(sentence) {
  if (WORDS.none.some((r) => r.test(sentence))) return "none";
  if (WORDS.wish.some((r) => r.test(sentence))) return "wish";
  if (isList(sentence)) return "listed";
  if (WORDS.helped.some((r) => r.test(sentence))) return "helped";
  if (WORDS.did.some((r) => r.test(sentence))) return "did";
  return "listed";
}

/** Years in the same sentence, or in the job heading just above it. */
export function yearsIn(sentence, thisYear) {
  const said = /(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?|saal)\b/i.exec(sentence);
  if (said) return +said[1];
  const range = /\b((?:19|20)\d\d)\s*(?:-|\u2013|to|se)\s*((?:19|20)\d\d|present|now|today|ab tak)\b/i.exec(sentence);
  if (!range) return null;
  const end = /\d/.test(range[2]) ? +range[2] : thisYear;
  return end >= +range[1] ? end - +range[1] : null;
}

/**
 * @param {string} resume
 * @param {{title:string, needs:{id:string,name:string,phrases:string[],weight?:number,must?:boolean,years?:number}[]}} job
 */
export function match(resume, job, { thisYear = new Date().getFullYear() } = {}) {
  const all = pieces(resume);
  const ignored = all.filter((p) => PRIVATE.test(p.text)).map(({ start, end }) => [start, end]);
  const usable = all.filter((p) => !PRIVATE.test(p.text));

  const results = job.needs.map((need) => {
    let best = null;
    usable.forEach((piece, i) => {
      for (const phrase of need.phrases) {
        const at = findPhrase(piece.text, phrase);
        if (!at) continue;
        const kind = kindOf(piece.text);
        let score = STRENGTH[kind];
        let years = null;
        let reason = REASON[kind];
        if (need.years && score > 0) {
          years = yearsIn(piece.text, thisYear) ?? (i ? yearsIn(usable[i - 1].text, thisYear) : null);
          if (years === null) { score *= 0.75; reason += ", years not shown"; }
          else if (years < need.years) { score *= Math.max(0.4, years / need.years); reason += `, ${years} of ${need.years} years`; }
          else reason += `, ${years} years`;
        }
        // Saying "no experience" beats a nicer mention elsewhere only if nothing better exists.
        if (!best || score > best.score) {
          best = { score, kind, reason, years, line: [piece.start, piece.end], words: [piece.start + at[0], piece.start + at[1]] };
        }
      }
    });
    return { need, score: best?.score ?? 0, reason: best?.reason ?? "Not found in the resume", evidence: best };
  });

  const total = results.reduce((s, r) => s + (r.need.weight ?? 1), 0);
  const score = Math.round((100 * results.reduce((s, r) => s + r.score * (r.need.weight ?? 1), 0)) / total);
  const missing = results.filter((r) => r.need.must && r.score < 0.5);
  const suggestion = score >= 75 && !missing.length ? "shortlist" : score >= 40 ? "hold" : "not enough shown";
  return { score, suggestion, missing: missing.map((r) => r.need.name), results, ignored };
}

/** What simple keyword software would say: the share of needs whose words appear anywhere. */
export function keywordScore(resume, job) {
  const hits = job.needs.filter((n) => n.phrases.some((p) => findPhrase(resume, p)));
  return Math.round((100 * hits.length) / job.needs.length);
}

/** A person decides. Going against the suggestion is fine, with a reason. */
export function decide(result, { decision, by, reason = "" }) {
  if (!["shortlist", "hold", "reject"].includes(decision)) throw new Error("Choose shortlist, hold or reject.");
  if (!by?.trim()) throw new Error("A decision needs the name of the person who made it.");
  const agrees = decision === result.suggestion || (decision === "reject" && result.suggestion === "not enough shown");
  if (!agrees && !reason.trim()) throw new Error("This goes against the suggestion. Add a short reason.");
  return Object.freeze({ decision, by: by.trim(), reason: reason.trim(), suggested: result.suggestion, score: result.score });
}
