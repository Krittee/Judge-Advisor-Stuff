# Deliberation compare: scores in the award lists (v2.2.5)

Chosen direction: **A · Scores in the list** (canvas row "v2.2.5 · Deliberation
compare · A"). Reference boards in this folder: `reference-ja-wide.dc.html`
(JA Awards tab at 1280, reasons on, drawer open on 8080V · Excellence) and
`reference-ja-phone.dc.html` (JA Awards tab at 375, reasons off).

## Why

A judge's feedback: "on the award, when deliberating, it would be nice to have
their points compared. Right now it's only the team name. If there are main
score and flagged, show all in one page." Today each nominee row on the JA
Awards tab is number, name, panel tag and "2 judges"; the scores, flags and
reasons sit in the side panel, one team at a time, and the 2.2.4 review mark
is not on the Awards tab at all.

## Decided with the user (2026-11-29)

- **"Points" = the rubric Total /76** (Notebook /64 + Interview /12; an
  Ungraded notebook team is out of /12). There is no robot or skills score
  and none is added.
- **JA only.** The page is the Judge Advisor's Awards tab, shown on a shared
  screen while every judge discusses. Judges get **no** new view, and no API
  or `/api/state` visibility changes.
- **One page, every award:** direction A already stacks every award's card
  on one page; no per-award compare sheet (B) and no team × award board (C).
- **Two ranks per row:** rank in the division across all panels, and rank
  within the team's own panel.
- **Judges' nomination reasons are optional:** a "Show reasons" toggle, off by
  default. Interview notes stay out of this page (they are in the team sheet).

## Goals / non-goals

- Goal: in the By award view, every nominee row shows rank (all / panel),
  Notebook, Interview, Total + band, referee flag chips and the red review
  mark, in both Standard and Blended setups, at 1280 and 375.
- Goal: the JA can sort each award's nominees by Total (default), Notebook,
  Interview or Backing.
- Non-goal: a judge-facing awards view; new data; a "presentation mode";
  changes to the Matrix view; changes to giving, clearing, sending or recalling.
- Anti-goal: hiding the winner tick or Give controls (the JA runs the screen);
  any motion; new colours (band colours = bands, severity = flags, red = review
  mark, accent = controls).

## Data (all already on the client)

- `rows` (`withRanks(rankTeams(...))` in `AwardsTab`) gives each team's
  Notebook/Interview parts (`scoreParts`), `total`, `max`, `scored`.
  **Its `rank` is event-wide**, so it is not the rank to show. Compute, in a
  pure helper in `awardsLogic.ts` with a test:
  - **all-panels rank:** place among the teams the award is decided over,
    by `rankTeams` order: the division in Standard; in Blended the division for
    a `blendedScope: "division"` award, every team for a whole-event award.
  - **panel rank:** place among the teams with the same `panel_id`, same order.
  - Unscored or no panel: "–".
- `state.flags` + `state.flagKinds`: chips as the drawer's `refereeLine` /
  `kindCounts` (Good, Warning, Minor + rule, DQ).
- `state.reviewMarks`: add `reviewMarks` to `Slice` and pass it to the board.
- Reasons: `data.nominations` (judge name + `reason`, JA's own included).
- Backing stays as now (`Backing` / `backingText`).

## Screens

### By award, 1280 (reference-ja-wide)

- Toolbar, after the Matrix | By award toggle: **Sort nominees by** segmented
  control (Total · Notebook · Interview · Backing; Total pressed by default) and
  a **Show reasons** toggle button (`aria-pressed`). Both only in By award.
  Remember both for the session like `view` (no storage needed).
- Each award card gets one header row of column labels (`NB /64 · INT /12 ·
  TOTAL /76`) and each nominee row becomes: rank cell (division rank big,
  "P2 · 1" under it), number, name, review pennant (when marked), Notebook,
  Interview, Total `/76` (or `/12`), band pill, flag chips, panel tag, backing.
  Columns line up across cards (fixed widths). The winner tick and the green
  "Decided" card stay as now.
- Sort applies inside each card; the winner still sorts first. Ties break as
  today (backing, then number). Unscored teams last, showing "not scored".
- Show reasons on: under each nominee with a reason, one quiet line per
  nominator: **name** “reason”. Nothing for a nomination without one.
- A line under the title: "For the deliberation room: shown on a shared screen
  with every judge." Keep "Winners stay private to you until the ceremony".
- Drawer: add the red review-mark block (as the Teams drawer in 2.2.4,
  read-only here) and change "Rank" to "Rank 2 of all · 1 in Panel 2". Section
  bars as in the reference are optional (keep the existing `ja-aw-dst` line if
  simpler).
- Key under the cards: bands, flag chips, pennant (as the reference), and the
  awards with no nominations named in one sentence instead of empty cards
  is **optional**; keep today's empty cards if simpler.

### By award, 375 (reference-ja-phone)

- Sort as a segmented control under the section bar; Show reasons as a toggle
  beside it (≥44px).
- Nominee rows become two-line cards: line 1 rank, number, name, pennant,
  Total + band; line 2 "Nb 52 · Int 10", flag chips, panel tag + backing.

### Blended

`BlendedAwards.tsx` draws the same `awardBody` → `nomineeRows` (with
`scoped`), so the change lands once in `nomineeRows`; the division tag and
"Already has" line stay.

## Accessibility

Each row stays one `<button>`; its `aria-label` gains "rank 2 of all, 1 in
Panel 2, total 62 of 76, Strong, Warning 1, marked for review". Sort is a
group of `aria-pressed` buttons; Show reasons is one `aria-pressed` button.
Numbers tabular. Red text uses `--danger-quiet` (4.5:1). Targets ≥32px
desktop, ≥44px phone.

## Tests

- Unit: the rank helper (division vs panel, Blended whole-event vs division
  award, unscored "–", ties); the sort (each key, winner first, unscored last).
- Component: a nominee row renders scores, band, flags and pennant; reasons
  appear only with the toggle on.
- Existing awards tests stay green; `tsc`, `eslint`, `npm test`.

## Build team

Opus plans and reviews; **Sonnet** builds (logic + UI). One local branch,
commit locally only, test on a copy of `.data/`, add a `FIXES.md` row.
