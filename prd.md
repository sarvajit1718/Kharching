# Product requirements

## What we are building
A personal expense tracker that shows how much money is left and warns when it is being spent too fast.

## User
One person: a college student in India who receives money from parents. No accounts, no login.

## Features (first version)
1. **Money received**: enter the amount and date. This starts a new budget period lasting one month.
2. **Add expense**: small popup with amount, category, date (default today) and an optional note.
3. **Edit and delete** any expense.
4. **Categories**: Food, Travel, Stationery, Misc, plus categories the user adds.
5. **Home screen**: wallet tank (money left), category totals, recent expenses.
6. **Chart** of spending by category.
7. **Pace warning** when spending is too fast for the period.
8. Data is still there after closing the browser.

## Platform
Laptop browser first. Layout must also stack well on a narrow screen.
Phone use and sync: undecided, not in this version.

## Not in this version
Login, server, sync, bank connections.

## Qualities
Distinctive, interactive, fast, no lag, simple to use.

## Open questions (ask me before building the related part)
- Money arrives before the period ends: does the leftover carry over?
- A period ends and no new money has arrived: what should the screen show?
- Chart type: donut or bars?
- Can a custom category be renamed or deleted? What happens to its expenses?
- One big early purchase can trigger the pace warning. Is that acceptable?
