# Phases

Finish and test each phase before starting the next.

## 1. Home screen with sample data
Vite setup, theme.css, header, tank, category totals, recent expenses.
Sample: ₹8,000 from 1 Dec 2026, "today" = 26 Dec 2026, expenses totalling
Food 3,100, Travel 1,450, Stationery 890, Misc 800.
**Test:** ₹1,760 left, tank 22% full, no warning, no sideways scrolling when narrow.

## 2. Expenses
Add popup, edit, delete, saving with storage.js. Remove sample expenses.
**Test:** add, edit, delete, refresh the page: changes remain.

## 3. Budget periods and warning
"Money received" popup, pace.js with tests, amber tank and daily limit.
Use the real date.
**Test:** ₹8,000 over 31 days, day 10: ₹4,000 spent warns, ₹2,000 does not.

## 4. Categories and chart
Add own categories, chart by category.
**Test:** a new category appears in the popup, totals and chart.

## 5. Polish
Liquid animation, popup transitions, hover and focus states, keyboard use
(Esc closes popups), respect reduced-motion, empty states.
**Test:** feels smooth, everything works without a mouse.

## 6. Dark mode
Second colour set in theme.css and a toggle that is remembered.
**Test:** all text readable in both modes.
