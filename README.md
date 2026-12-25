<a href="https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/"><picture><source media="(prefers-color-scheme: dark)" srcset="images/header-dark.svg"><img src="images/header-light.svg" width="100%" alt="Resume evidence match: every score shows its proof"></picture></a>

Compares a resume with a job and ties every point to a line in the resume. Keyword software gives all four people here 100. Follow the threads to see who has really done the work.

**[Open the live page](https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/)** &nbsp; [![Tests](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/resume-evidence-match/actions/workflows/tests.yml/badge.svg)](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/resume-evidence-match/actions/workflows/tests.yml)

<a href="https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/"><picture><source media="(prefers-color-scheme: dark)" srcset="images/demo-dark.gif"><img src="images/demo.gif" width="100%" alt="Threads connect each job requirement to the resume line that proves it"></picture></a>

## The trouble with keywords

| Person | What the resume says | Keyword software | Evidence |
| --- | --- | --- | --- |
| Meera | Operated the machine for six years, in plain words | 100 | **87** |
| Rohit | A skills list with every right word, and seven years in accounts | 100 | **37** |
| Salim | The same job, written in Hinglish | 100 | **100** |
| Anu | A helper who wants to learn | 100 | **47** |

Keyword counting cannot tell them apart. Reading the sentence around the word can.

## How it scores

```mermaid
flowchart LR
    A[Resume] --> B[Strike out private details]
    B --> C[Find each need in the text]
    C --> D[Read the sentence: did it, helped, listed, wants to]
    D --> E[Check the years]
    E --> F[Score, with the line that proves it]
    F --> G[A person decides]
```

| The sentence says | Example | Strength |
| --- | --- | --- |
| Did it | "Operated the CNC machine", "machine chalata hu" | 100% |
| Helped | "Assisted the CNC operator" | 55% |
| Only named it | "Skills: CNC, glass, drawing" | 40% |
| Wants to | "Keen to learn CNC" | 20% |
| Has not | "No experience with CNC" | 0% |

## What it will not do

- **Use private details.** Lines with age, gender, religion, address or family details are struck out first. A test proves they change nothing.
- **Mark down your English.** Hinglish counts the same.
- **Decide.** It suggests. A person saves the decision with their name, and gives a reason if they disagree.
- **Hide behind a model.** These are written rules that anyone can read and argue with.

```js
import { match, decide } from "./src/match.js";

const result = match(resumeText, job);
result.results[0].reason;          // "Describes doing it, 6 years"
result.results[0].evidence.line;   // where in the resume it says so

decide(result, { decision: "shortlist", by: "Asha", reason: "Strong shop floor visit" });
```

## Run it

You need Node 20 or later. There is nothing to install.

```bash
npm test        # 11 tests
npm run demo    # all four people, with the evidence
```

## Where it came from

The hiring desk I built for a factory works on the same principle. On 38 made-up resumes that I had not used for tuning, its first suggestion was right on 29. The version before it managed 14. This is a fresh, smaller version with its own rules, and it has not been through that test.

## Limits

- It knows the phrases you give it for each need, not every way of saying them.
- The strengths in the table are a judgement. Change them to suit your work.
- It has only been tried on made-up resumes. Test it on real ones, with consent, before you rely on it.
- A low score means "not shown", never "not able".

## More from this series

I am the only engineer on a glass and solar manufacturer's AI and automation work. Their code is private, so I rebuilt the ideas that mattered most as small public projects, with AI coding agents and made-up data.

| Project | What it shows | Live |
| --- | --- | --- |
| [Glass cut planner](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/glass-cut-planner) | Cut an order with less waste | [Open](https://mohammed-ghanim-siddiqui.github.io/glass-cut-planner/) |
| [Gate ledger](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/gate-ledger) | Attendance on a broken network | [Open](https://mohammed-ghanim-siddiqui.github.io/gate-ledger/) |
| [WhatsApp sender guard](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/whatsapp-sender-guard) | Never message anyone twice | [Open](https://mohammed-ghanim-siddiqui.github.io/whatsapp-sender-guard/) |
| [Order intake AI](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/order-intake-ai) | Every value traced to its source | [Open](https://mohammed-ghanim-siddiqui.github.io/order-intake-ai/) |
| [Solar gap finder](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/solar-gap-finder) | A missing reading is not zero | [Open](https://mohammed-ghanim-siddiqui.github.io/solar-gap-finder/) |
| [Lead audit desk](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/lead-audit-desk) | 60,000 leads, checked in seconds | [Open](https://mohammed-ghanim-siddiqui.github.io/lead-audit-desk/) |
| [Safe publish](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/safe-publish) | No half-finished releases | [Open](https://mohammed-ghanim-siddiqui.github.io/safe-publish/) |

[Mohammed Ghanim Siddiqui](https://github.com/MOHAMMED-GHANIM-SIDDIQUI), forward deployed AI engineer. [MIT licence](LICENSE).
