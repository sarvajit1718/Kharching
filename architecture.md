# Architecture

## Stack
React + Vite, JavaScript, plain CSS. Data in the browser's localStorage. No backend.

## Flow
User action -> update React state -> save to localStorage -> screen re-renders.
On startup: load from localStorage.

## Folders
    src/
      main.jsx
      App.jsx              holds the state, joins the screen together
      components/          Header, Tank, CategoryTotals, RecentExpenses,
                           ExpensePopup, MoneyPopup, CategoryChart
      logic/
        money.js           totals, formatting
        pace.js            period dates and warning rule
        storage.js         the ONLY file that touches localStorage
      data/sample.js       sample data (early phases only)
      styles/
        theme.css          all colours and fonts
        app.css            layout and components

## Data
    period:   { id, amountPaise, startDate }
    expense:  { id, periodId, amountPaise, categoryId, date, note }
    category: { id, name }

- Money is stored as whole paise (integers).
- Dates are local "YYYY-MM-DD" strings. Do not use toISOString() for them (it can shift the day in India).
- Totals are always calculated, never stored.

## Pace rule
- A period runs from startDate to the day before the same date next month (handle short months).
- totalDays and dayNumber both count the start day as 1.
- allowedSoFar = amount * dayNumber / totalDays
- Warn when spent > allowedSoFar.
- Daily limit = money left / days left, counting today.
- Money left below zero: empty tank, show "Over by ₹X".
