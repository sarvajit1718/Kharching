# Rules for the AI

## The user
New to web development and React. Explain in simple words.

## How to work
- Do only the current phase. No extra features.
- Show a short plan and wait for approval before writing code.
- If anything is unclear or listed as open in prd.md, ask. Do not guess.
- After a phase: say how to run and test it, then stop.
- Make small changes. Do not rewrite working files without saying why.

## Code
- Function components and hooks only. No TypeScript.
- Small files, one job each, clear names.
- All colours come from theme.css.

## Libraries
- Allowed: react, react-dom, vite and its React plugin, vitest (dev, for money and date logic).
- Ask before adding anything else. No UI kits, Tailwind, Redux or chart libraries.
- Draw the chart with SVG or CSS.

## Errors
- Reject empty, zero or negative amounts with a clear message by the field.
- If saved data cannot be read, show a message. NEVER overwrite it.
- If saving fails, tell the user.
- Confirm before deleting, using an in-app popup.

## memory.md
Create it after phase 1. Update it after every phase: what is done, decisions made,
known bugs, next step. Keep it under one page.
