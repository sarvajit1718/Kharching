# Design: "Wallet tank"

The tank is the hero: how much is left should be clear at a glance.

## Colours (light mode)
| Use | Value |
|---|---|
| Background | #e8f4fb |
| Text, borders, main button | #16324a |
| Cards | #ffffff |
| Liquid, normal | #7cc4ee |
| Liquid, warning | #f59e0b |
| Warning banner | #fff1cc |

Dark mode: chosen in phase 6.

## Type
system-ui, sans-serif. Page title 30px, amount left 72px bold, body 16px.

## Layout
- Max width 1100px, centred. Header: title left, "+ Add expense" right.
- Left: tall tank, 48px rounded corners, 3px navy border, liquid height = % left.
- Right: warning banner (only when warning), 2x2 category cards, recent expenses.
- Narrow screens: one column, tank first.
- Cards 16px radius, pill-shaped main button, buttons at least 44px tall.

## Feel
Calm and playful. Motion is short and smooth. No clutter.
Warnings use words as well as colour.
