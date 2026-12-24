# Judging Board with many panels (option B, "Two rows") — spec and build plan

With 13 or more panels, By panel shows them in two rows, so all of them are on
one screen. Picked by the user on 2026-12-24 from three mocks. **Screens only:**
no store, schema or API change. If one turns out to be needed, stop and ask.

Mocks, invented teams: `reference-dark` (1920 × 1080) and `reference-laptop`
(1366 × 650). Live copy, with light: the design canvas, row "v2.3.2 · Judging
Board with 13 or more panels". The trial styles are the `.optT` rules at the end
of each mock's `<style>`; they are in px, the build uses `--bd-u`.

**Why:** the live event has 19 panels. In one line, 16 fit at 1920 × 1080; the
columns stop at 104px, names are cut short, and about half the height is empty.

**"One line" rule.** The user first asked for panels in one line (2.3.0). Picking
B changes that for 13 or more panels. The project rule about seat plan rows is
about the Pit floor, which does not change.

## What changes on `/board`, By panel, from 1200px wide

1. **12 panels or fewer: nothing changes.** An Unassigned column counts as a panel.
2. **13 or more: two rows**, filled left to right, then the second row. An odd
   number leaves the last place empty (19 is 10 + 9). Both rows are the same height.
3. **Panel head, three lines:** name; division and team count; judges on one line
   with " · " between them (cut with "…", full name on hover as today).
4. **Requested team:** a 56px solid orange card, number left and wait right, name
   under them. It may shrink to 46px before the column scrolls.
5. **A wait with hours** ("531h 41m") takes the second line in place of the name,
   at 14px or more. The trial styles shrink it too small to read.
6. **Booked, 10 min or less:** the same outlined card, 48px.
7. **Other teams:** the same rows, 32px, shrinking to 28px.
8. **Compact spacing** when the window is 1500px wide or less, **or 900px high or
   less** (a 1920 laptop at 125% display scaling is 1536 wide): the head is two
   lines (division marker, name; judges), rows are 24px, requested cards are 28px
   without the name, booked-soon cards 36px. In compact, a wait with hours makes
   the card 40px, two lines. The team count and division name stay in the markup.
9. **Very narrow panels** (115px of content or less in compact, 100px otherwise):
   the wait goes under the number, so the waiting team keeps the biggest number.
   At 100px group names are in normal case, so the count still shows.

Unchanged: the four groups and their order, "Hide completed" and its "3 of 5
teams" (hidden only in compact), the colour key, the countdown and its clock,
status colours, polling, no motion, tablet, phone, Pit floor.

## Fit, measured on the built page (3 to 6 teams a panel)

| Window | 19 panels | 24 panels |
|---|---|---|
| 1920 × 1080 | all fit; numbers 20px or more | all fit; numbers 16px or more |
| 1920 × 945 (toolbar showing) | all fit | — |
| 1536 × 864 and 1536 × 730 | all fit; numbers 16px or more | — |
| 1366 × 650 | all on screen; 3 panels scroll inside themselves | all on screen; 8 scroll inside |

- 19 panels with 8 teams each also fit at 1920 × 1080.
- The page never scrolls. A panel with too many teams scrolls inside itself, the
  teams that need a judge staying on top.
- Columns are never narrower than 100px, so 32 panels fit at 1920. Past that the
  two rows scroll sideways together.

## How

- `panelColumns(count)` in `boardLogic.ts`: `null` up to 12, else
  `Math.ceil(count / 2)`. The only place the limit of 13 is written.
- `BoardView` puts `bd-two` and `--bd-cols` on `.bd-panels` when it is not null.
  No other markup change.
- All styles are `.bd-two …` rules inside the two min-width 1200px queries, so
  tablet and phone cannot be reached. Sizes in `--bd-u`, so browser zoom and
  screens larger than 1920 work as today.
- `.bd-nbx` must stay full width in a booked-soon card. Giving every row's number
  box a smaller basis made the number run into its dot at 1536 × 730.

## Build plan

| # | Step | Who | Files |
|---|---|---|---|
| 1 | Failing tests first: `panelColumns` at 0, 9, 12, 13, 19, 24; the markup has no `bd-two` at 9 and 12, and has it with the right column count at 13 and 19; Unassigned counts; group order, "Hide completed" and the countdown at 19; no `bd-two` rule outside a min-width 1200px query | Sonnet | `tests/board.logic.test.mjs`, `tests/board.runtime.test.tsx` |
| 2 | `panelColumns()` and the class | Sonnet | `src/components/board/boardLogic.ts`, `BoardView.tsx` |
| 3 | Styles | Sonnet | board block in `src/app/globals.css` |
| 4 | Review the diff; `npm test`, `npm run typecheck`, `npm run lint` | Opus | |
| 5 | Look at it with 9, 12, 19 and 24 panels at 1920 × 1080 and 1366 × 650, plus 1920 × 945 and 1536 × 730; both themes; 80% zoom; an 8-character number with a 531h 41m wait; tablet, phone and Pit floor compared with before | Opus | |
| 6 | `FIXES.md` entry; before/after screenshots, invented teams, no dev badge | Opus | `FIXES.md` |

Local commits on this branch only.
