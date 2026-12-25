// A made-up job and four made-up people.

export const JOB = {
  title: "CNC glass machine operator",
  needs: [
    { id: "cnc", name: "Runs a CNC machine", phrases: ["cnc", "cnc machine"], weight: 3, must: true, years: 3 },
    { id: "glass", name: "Has worked with glass", phrases: ["glass", "toughened glass", "kaanch"], weight: 2 },
    { id: "drawing", name: "Reads technical drawings", phrases: ["drawing", "technical drawing", "blueprint", "naksha"], weight: 2, must: true },
    { id: "quality", name: "Checks quality", phrases: ["quality", "inspection", "inspected", "tolerance", "vernier"], weight: 1.5 },
    { id: "safety", name: "Works safely", phrases: ["safety", "ppe", "accident free"], weight: 1 },
  ],
};

export const PEOPLE = [
  {
    name: "Meera",
    note: "Plain words, real work",
    resume: `Name: Meera
Age: 34

Machine shop, Northgate Glass, 2019 - 2025
Operated the CNC machine for doors and railings.
Read drawings and set the holes and cut-outs from them.
Checked every tenth piece with a vernier for tolerance.
Trained two juniors on safety and PPE.

School: ITI, fitter trade`,
  },
  {
    name: "Rohit",
    note: "All the right keywords",
    resume: `Name: Rohit
Gender: Male

Skills: CNC, glass, drawing, quality, safety, inspection, tolerance, PPE

Accounts executive, 2018 - 2025
Prepared invoices and matched bank statements.
Managed petty cash for the sales office.

I am keen to move to a factory role.`,
  },
  {
    name: "Salim",
    note: "Writes in Hinglish",
    resume: `Name: Salim

5 saal se CNC machine chalata hu, kaanch ki factory me.
Naksha dekh kar setting khud karta hu.
Quality check roz karta hu.
Safety training 2023 me kiya.`,
  },
  {
    name: "Anu",
    note: "A helper on the way up",
    resume: `Name: Anu
Date of birth: 2003

Helper, glass plant, 2023 - 2025
Assisted the CNC operator with loading and unloading.
Helped with final inspection of toughened glass.
Want to learn to read technical drawings.
Wore PPE and followed safety rules every shift.`,
  },
];
