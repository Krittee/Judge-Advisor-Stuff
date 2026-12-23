# Judging Board on one screen (option C, "List") — spec and build plan

The Judge Advisor must see every panel in one window without scrolling, with
the teams that need a judge at the top of each panel. Picked by the user on
2026-12-23 from three mocks. **UI only:** no store, schema or API change. If
one turns out to be needed, stop and ask.

Mocks: `reference-dark`, `reference-light`, `reference-hidden`
(finished hidden), `reference-many` (12 panels, 120 teams), `reference-laptop`
(1366 × 650 window). Live copy: the design canvas, row "v2.3 · Judging Board on
one screen · C · List (chosen)".
Only `reference-many` is in the repo; the others are kept locally because they show real team numbers.

## What changes on `/board`, By panel

1. **Colour key** becomes one strip under the header (reuse `.bd-keyrow` /
   `.bd-ki` from the pit floor). The side column goes; Unassigned, when there is
   one, is the last column.
2. **All panels in one line**, one column each, however many there are (the pit
   floor's `grid-auto-flow: column; grid-auto-columns: minmax(…, 1fr)`).
3. **Column head:** name and team count, division, judges one per line (room for
   two always kept, so the first cards line up).
4. **Three labelled groups** in each column; an empty group is left out:
   - **In the queue:** requested (earliest request first), on the way, interviewing
   - **Not interviewed:** booked (by slot time), then not requested (by number)
   - **Finished:** by number
   This is today's `boardOrder`, unchanged; only the grouping is new.
5. **Requested teams** are big orange cards: number, the wait on its own line,
   name. **Every other team** is one row: notebook dot, number, time. Its status
   word and name stay in the markup (screen reader) and in the row's `title`.
6. **Hide completed** works as today; the count reads "3 of 5 teams".

## Fit

- From 1200px wide, By panel is exactly the window's height: the page never
  scrolls. When a column is short of room its rows and cards shrink first (row
  38 → 28px; card 132 → 84px, dropping the name). Only if that is still not
  enough does that one column scroll inside itself.
- Columns are never narrower than 104px; past that the line of panels scrolls
  sideways inside its own box.
- Below 1200px (tablet) the page scrolls and the panels wrap, as today.
- Phone (< 768px) keeps today's tiles and chips, with the new order labels.

## Two bugs

- **Zoom does nothing.** `--bd-u` is `max(1px, 100vw / 1920)`: zooming out
  widens the window in CSS pixels, so every size grows by what the zoom took
  away. Fix: 1px by default, and scale with the window only on a screen that is
  really larger, `@media (min-width: 1921px) and (min-resolution: 1dppx)` (a
  zoomed-out 1920 screen has a resolution below 1). `--bd-h` the same, keeping
  its 0.7px floor. Known limit: Safari does not report zoom as resolution, so
  there it stays as today. The pit floor shares these two sizes: it looks the
  same at 100% and now zooms too.
- **The wait runs into the team number.** `reserve` in `TileView` is a constant
  4 characters ("NN min"), so "531h 41m" overlaps. On wide screens the wait gets
  its own line; on a phone, where it stays beside the number, the reserve comes
  from the real text.

## Keep

Polling, roles and what each sees, the pit floor's layout (one row, always),
header, back link, "Nobody waiting", no motion, status colours, AA contrast in
both themes, `--num-len` fit, "NA" for a panel with no judges, the empty roster.

## Build plan

| # | Step | Who | Files |
|---|---|---|---|
| 1 | Failing tests first: an 8-character number with a 531h 41m wait; zoom sizing; the three groups and their order | Sonnet | `tests/board.logic.test.mjs`, `tests/board.runtime.test.tsx` |
| 2 | `tileSections()`: splits a panel's sorted tiles into the three groups | Sonnet | `src/components/board/boardLogic.ts` |
| 3 | Key strip, one-line columns, groups, card and rows | Sonnet | `src/components/board/BoardView.tsx` |
| 4 | Styles, window fit, zoom fix | Sonnet | board block in `src/app/globals.css` |
| 5 | Review the diff; `npm test`, `npm run typecheck`, `npm run lint` | Opus | |
| 6 | Look at it at 1920 × 1080 and 1920 × 945, 100% and 80% zoom, 1366 × 650, tablet, phone, both themes, 12 panels, pit floor | Opus | |
| 7 | `FIXES.md` entry, before/after screenshots for the patch notes | Opus | `FIXES.md` |

Update an existing test only where this design changes what it checks. Local
commits on this branch only.
