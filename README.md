<a href="https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/"><picture><source media="(prefers-color-scheme: dark)" srcset="images/header-dark.svg"><img src="images/header-light.svg" width="100%" alt="Resume Evidence Match. Matches resumes to a job and shows the supporting lines."></picture></a>

Compares a resume with a job description and links every point in the score to a line in the resume. The four sample candidates all get 100 from a keyword search, but their actual experience is different.

**[Live demo](https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/)** &nbsp; [![Tests](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/resume-evidence-match/actions/workflows/tests.yml/badge.svg)](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/resume-evidence-match/actions/workflows/tests.yml)

<a href="https://mohammed-ghanim-siddiqui.github.io/resume-evidence-match/"><picture><source media="(prefers-color-scheme: dark)" srcset="images/demo-dark.gif"><img src="images/demo.gif" width="100%" alt="Lines connect each job requirement to the part of the resume that supports it"></picture></a>

## Comparison with keyword matching

| Candidate | Resume | Keyword match | This tool |
| --- | --- | --- | --- |
| Meera | Six years operating the machine, described in simple words | 100 | **87** |
| Rohit | All the keywords in a skills list, with seven years in accounts | 100 | **37** |
| Salim | The same work experience, written in Hinglish | 100 | **100** |
| Anu | A helper who wants to learn the machine | 100 | **47** |

## How the score is calculated

```mermaid
flowchart LR
    A[Resume] --> B[Remove personal details]
    B --> C[Find each requirement]
    C --> D[Read the sentence for context]
    D --> E[Check the years]
    E --> F[Score with evidence]
    F --> G[Reviewer decides]
```

| Description in the resume | Example | Weight |
| --- | --- | --- |
| Did the work | "Operated the CNC machine", "machine chalata hu" | 100% |
| Assisted | "Assisted the CNC operator" | 55% |
| Listed only | "Skills: CNC, glass, drawing" | 40% |
| Interested | "Keen to learn CNC" | 20% |
| No experience | "No experience with CNC" | 0% |

## Design choices

- **Personal details are removed.** Lines with age, gender, religion, address or family details are taken out first, and a test confirms that they do not affect the score.
- **Hinglish is supported** and scored in the same way as English.
- **The final decision is made by a person.** The reviewer's name is saved, and a reason is required if they disagree with the suggestion.
- **Scoring uses written rules** instead of a model, so the logic can be reviewed and changed.

```js
import { match, decide } from "./src/match.js";

const result = match(resumeText, job);
result.results[0].reason;          // "Describes doing it, 6 years"
result.results[0].evidence.line;   // where in the resume it says so

decide(result, { decision: "shortlist", by: "Asha", reason: "Strong shop floor visit" });
```

## Running it

Requires Node 20 or later. There are no packages to install.

```bash
npm test        # 11 tests
npm run demo    # all four people, with the evidence
```

## Related work

The resume screening tool I built for Birkan follows the same approach. On 38 sample resumes that were not used for tuning, its first suggestion was correct for 29, compared with 14 for the earlier version. This repository is a smaller, separate version with its own rules and has not been through that test.

## Limitations

- It only recognises the phrases defined for each requirement.
- The weights in the table are based on judgement and can be adjusted.
- It has been tested on sample resumes only. It should be tested on real resumes, with consent, before being used.
- A low score means the experience is not shown in the resume. It does not mean the person cannot do the job.

## Other projects

I am the only engineer on the Birkan Engineering project, for a glass and solar manufacturer. The company's code is private, so I have rebuilt some of the main ideas as small public projects with sample data. They were developed with AI coding agents.

| Project | Description | Demo |
| --- | --- | --- |
| [Glass Cut Planner](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/glass-cut-planner) | Cutting plans for glass orders | [Open](https://mohammed-ghanim-siddiqui.github.io/glass-cut-planner/) |
| [Gate Ledger](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/gate-ledger) | Offline attendance tracking | [Open](https://mohammed-ghanim-siddiqui.github.io/gate-ledger/) |
| [WhatsApp Sender Guard](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/whatsapp-sender-guard) | Prevents duplicate messages | [Open](https://mohammed-ghanim-siddiqui.github.io/whatsapp-sender-guard/) |
| [Order Intake AI](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/order-intake-ai) | Order extraction with source checking | [Open](https://mohammed-ghanim-siddiqui.github.io/order-intake-ai/) |
| [Solar Gap Finder](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/solar-gap-finder) | Separates plant faults from missing readings | [Open](https://mohammed-ghanim-siddiqui.github.io/solar-gap-finder/) |
| [Lead Audit Desk](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/lead-audit-desk) | Follow-up audit for sales leads | [Open](https://mohammed-ghanim-siddiqui.github.io/lead-audit-desk/) |
| [Safe Publish](https://github.com/MOHAMMED-GHANIM-SIDDIQUI/safe-publish) | Website publishing with rollback | [Open](https://mohammed-ghanim-siddiqui.github.io/safe-publish/) |

[Mohammed Ghanim Siddiqui](https://github.com/MOHAMMED-GHANIM-SIDDIQUI) | [Portfolio](https://mohammed-ghanim-siddiqui.github.io/) | [MIT licence](LICENSE)
