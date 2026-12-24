# Judge Queue Version 2: what changed, and how it works

Written 2026-10-25. Covers everything built after Version 1 (the default
branch, `claude/event-judge-booking-app-kcprxn`, at `61cf67a`):

| Branch | Commits | What it is |
|---|---|---|
| `version-2.0` | 68, `c7cb8fa` … `333b49d` | The v2.0 redesign of every page, the audit hardening, and the follow-ups. |
| `version-2.2` | `version-2.0` + 9, … `6e96ace` | Awards, and new Judge Advisor tools in the Teams drawer. |

**Released as Version 2.0 on 2026-10-26** (`package.json` 2.0.0): PR
[#9](https://github.com/Krittee/Judge-Advisor-Stuff/pull/9) merged `version-2.2`
(which holds all of `version-2.0`) into the default branch as `dc84741`.
Vercel deployed it to judge-advisor-stuff.vercel.app. Version 1 is kept as tag
`v1.0.0` and the GitHub release "Version 1.0 (old version)". See §8 for the
launch itself.

## Releases

Newest first. Each version links to its section below.

| Version | Live on | PR | Merge commit | What |
|---|---|---|---|---|
| [2.3.1](#version-231-booked-slots-stand-out-pit-floor-fixes) | 2026-12-24 | [#28](https://github.com/Krittee/Judge-Advisor-Stuff/pull/28) | `3d2f1aa` | Judging Board: Booked group, orange outline from 10 minutes before the slot; two Pit floor fixes |
| [2.3.0](#version-230-judging-board-in-one-window) | 2026-12-23 | [#27](https://github.com/Krittee/Judge-Advisor-Stuff/pull/27) | `1119fee` | Judging Board: every panel in one window, teams that need a judge first |
| [2.2.7](#version-227-award-rows-fit-referee-flags-in-full-in-the-side-panel) | 2026-12-02 | [#26](https://github.com/Krittee/Judge-Advisor-Stuff/pull/26) | `4b64da1` | Award rows fit (Blended division cards); referee flags in full in the side panel |
| [2.2.6](#version-226-the-interview-language-is-big-and-on-the-right) | 2026-12-01 | [#25](https://github.com/Krittee/Judge-Advisor-Stuff/pull/25) | `15b5867` | Big EN/TH interview language tag for judges and the desk |
| [2.2.5](#version-225-compare-nominees-on-the-ja-awards-tab) | 2026-11-30 | [#24](https://github.com/Krittee/Judge-Advisor-Stuff/pull/24) | `824ede3` | JA Awards tab compares nominees: ranks, scores, flags, review mark |
| [2.2.4](#version-224-mark-a-team-for-review) | 2026-11-24 | [#23](https://github.com/Krittee/Judge-Advisor-Stuff/pull/23) | `6899e43` | Judges and the JA can mark a team for review (red) |
| [2.2.3](#version-223-recall-all-and-the-middle-school-mover) | 2026-11-22 | [#22](https://github.com/Krittee/Judge-Advisor-Stuff/pull/22) | `1a2a8ac` | Recall all; Middle School mover for old data |
| [2.2.2](#version-222-iq-and-v5rc-middle-school-are-separate-divisions) | 2026-11-22 | [#21](https://github.com/Krittee/Judge-Advisor-Stuff/pull/21) | `09e11c8` | IQ Middle School and V5RC Middle School are separate divisions; desk tabs back |
| [2.2.1](#version-221-middle-school-shows-once-on-the-awards-desk) | 2026-11-22 | [#20](https://github.com/Krittee/Judge-Advisor-Stuff/pull/20) | `1b32827` | Awards Desk: Middle School shows once (no VEX IQ / V5RC tabs) |
| [2.2.0](#version-220-awards-desk-event-setup-and-blended-awards) | 2026-11-21 | [#19](https://github.com/Krittee/Judge-Advisor-Stuff/pull/19) | `efb9f61` | Awards Desk for Marketing; event setup and blended awards; door Team \| Staff; Major removed |
| [2.1.4](#version-214-four-fixes-from-16-november) | 2026-11-16 | [#18](https://github.com/Krittee/Judge-Advisor-Stuff/pull/18) | `ff04220` | Good conduct green; JA fixes notes; Judges Award two winners; No winner |
| [2.1.3](#version-213-slot-windows-open-to-end-per-day-with-a-break) | 2026-11-14 | [#17](https://github.com/Krittee/Judge-Advisor-Stuff/pull/17) | `a4ee1b4` | Slot windows: per-panel days with open, end and an optional break |
| [2.1.2](#version-212-two-coordinator-fixes) | 2026-11-13 | [#16](https://github.com/Krittee/Judge-Advisor-Stuff/pull/16) | `aa4a433` | Two Coordinator fixes |
| [2.1.1](#version-211-onboarding-guides-and-new-teams-start-ungraded) | 2026-11-08 | [#15](https://github.com/Krittee/Judge-Advisor-Stuff/pull/15) | `97ef20a` | Onboarding guides; new teams start Ungraded |
| [2.1.0](#version-210-coordinator-and-team-interview-language) | 2026-11-07 | [#14](https://github.com/Krittee/Judge-Advisor-Stuff/pull/14) | `bae537b` | Coordinator role and team interview language |
| 2.0.1 | 2026-10-31 | [#10](https://github.com/Krittee/Judge-Advisor-Stuff/pull/10)–[#13](https://github.com/Krittee/Judge-Advisor-Stuff/pull/13) | `e550f77` (last of the four) | Bug fixes from 31 October; see [FIXES.md](FIXES.md) |
| [2.0](#1-version-20-the-redesign) | 2026-10-26 | [#9](https://github.com/Krittee/Judge-Advisor-Stuff/pull/9) | (see section 8, The launch) | The redesign |

"2.2" in this file's old name was never a released version: slot windows was
first numbered 2.2.0 and shipped as 2.1.3. Individual bug fixes are logged in
`FIXES.md`.

---

## Version 2.3.1: Booked slots stand out; Pit floor fixes

Live 2026-12-24 via PR #28, merged as `3d2f1aa`; version bump `39128d3`.

- **Booked slots:** By panel has a Booked group. From 10 minutes before its slot a booked team
  is an orange-outlined card with a countdown, then "now", then late. Code `d8cbbfc`.
- **Pit floor:** tiles stay in their column with nine or more columns (`5a702d5`); a shared pit
  shows its yellow border (`47d466f`).
- Screens only, so no Neon run. Not checked in Safari, on a real iPhone or on the event laptop.

## Version 2.3.0: Judging Board in one window

Live 2026-12-23 via PR #27, merged as `1119fee`.

- By panel shows one column per panel, all in one line and as tall as the window from 1200px wide.
- Each panel groups its teams: In the queue (longest wait first, then on the way, then interviewing), Not interviewed, Finished. "Hide completed" still hides Finished.
- The colour key is one strip above the panels.
- Browser zoom works, and a long wait no longer runs into the team number.
- Screens only: no API, store or database change, so no Neon run. The Pit floor is unchanged.
- Not checked in Safari, on a real iPhone or iPad, or on the event laptop.

Design: `design/board-one-screen/PROMPT.md`. Details: `FIXES.md`.

## Version 2.2.7: Award rows fit; referee flags in full in the side panel

Live 2026-12-02 via PR #26, merged as `4b64da1`; version bump `7f23dba`.

- **Award rows fit:** Blended division award cards carried the backing
  cell's class, which squeezed their columns. Removed; columns stack below
  460px each, the rank column is 52px, and each division folds. Code `fef2a1f`.
- **Side panel:** "From the field" lists every referee flag in full, worst
  first (`5c01379`); the flag line names every warning kind (`cf92147`).
- Screens only. iPhone 18 Pro simulator, light and dark.

## Version 2.2.6: The interview language is big and on the right

Live 2026-12-01 via PR #25, merged as `15b5867`; version bump `ef19f52`.

- Judges couldn't find whether an interview runs in EN or TH. The language is
  now a large outlined tag on the right of judge Queue rows, the next-team
  card, the team sheet header and the desk's waiting rows. Code `88bbd81`.
- Screens only. iPhone 18 Pro simulator, light and dark.

## Version 2.2.5: Compare nominees on the JA Awards tab

Live 2026-11-30 via PR #24, merged as `824ede3`; version bump `161476f`.

- **Deliberation compare** (JA only, By award view, Standard and Blended):
  each nominee shows its rank among all teams in the award's scope and in its
  panel, Notebook, Interview and Total with its band, referee flags and the
  review mark. Code `e10a988`..`943d1ae`.
- **Sort** by Total, Notebook, Interview or Backing (winner stays first,
  unscored last) and a **reasons toggle** for the judges' nomination reasons.
- Client-side only. Neon Postgres 2158/2158; iPhone 18 Pro simulator, light
  and dark.

## Version 2.2.4: Mark a team for review

Live 2026-11-24 via PR #23, merged as `6899e43`; version bump `c0f4cd0`.

- **Review mark**: a judge marks a team on their own panel for a second look,
  with an optional reason (at most 140 characters); never a team they have a
  conflict with, and they change or clear only their own marks. The JA marks,
  changes or clears any team's mark. One mark per team. Code `0948176`; red
  instead of amber `d0e2b8b`.
- Shown in red: a pennant in the team sheet, an edge on marked Queue rows, and
  a list on the JA Teams page. Only judges (own panel) and the JA receive marks
  in `/api/state`; changes go to the JA-only activity log.
- New `review_marks` table (one row per team, cascades with the team, cleared
  by the full wipe). Neon Postgres 2137/2137 at `d0e2b8b`.

## Version 2.2.3: Recall all, and the Middle School mover

Live 2026-11-22 via PR #22, merged as `1a2a8ac`; version bump `d1520e0`.

- **Recall all** (JA Awards tab, Standard and Blended): under "Send all
  ready"; a confirm dialog lists every sent award, then one call recalls them
  all. Marketing sees "Being updated"; each award unlocks. Code `6eae9c9`.
- **Middle School mover** (JA Teams page): a caution banner, shown only while
  teams or panels are still filed under plain "Middle School" (pre-2.2.2), with
  one button per configured Middle School division. `POST
  /api/admin/middle-school` re-keys teams, panels, award winners, No winner
  marks and Marketing sends; a sent award stays sent; a second call is a no-op.
  Code `5190f9d`..`1dd7b05`. Live data at release: 25 teams and 5 panels to move.

Checked: 2025 tests (2024 pass, 1 skipped); Neon real Postgres 2090/2090 on the
mover branch (incl. the move); tsc, eslint and build clean; browser at 1280 and
375, light and dark; mover on the iPhone 18 Pro simulator.

---

## Version 2.2.2: IQ and V5RC Middle School are separate divisions

Live 2026-11-22 via PR #21, merged as `09e11c8`; version bump `7d9330d`; fix `0c04a4f`,
merged locally as `450a5db` after reverting 2.2.1's change (`cfb9b66`).

The user's real case: with VEX IQ chosen, an IQ Middle School award also showed
(and counted) under V5RC, because "Middle School" was one division name shared
by both programs and everything is filed by division name. Now:

- `config/event.json` has **IQ Middle School** (VEX IQ) and **V5RC Middle
  School** (V5RC). Under each desk tab the heading reads "Middle School".
- The Awards Desk keeps its VEX IQ | V5RC tabs (2.2.1's one-list desk is gone).
- Import and division picking: an exact name wins; plain "Middle School"
  follows the saved program; with none saved it is refused and asks for the
  full name.
- Data under plain "Middle School" is not moved (fresh event; nothing to carry).

Checked: 2002 tests (2001 pass, 1 skipped); tsc, eslint and build clean.
`postgres.ts` unchanged, so no Neon run.

---

## Version 2.2.1: Middle School shows once on the Awards Desk

Live 2026-11-22 via PR #20, merged as `1b32827`; version bump `57f3673`; fix `002c231`.
**Replaced the same day by 2.2.2.**

Middle School belongs to both VEX IQ and V5RC, and an award's division carries
no program, so with no event setup saved one Middle School send counted under
both the VEX IQ and V5RC tabs on Marketing's desk. The desk is now one list
with each division once. With an event setup saved nothing changed (event
title, its own divisions). `programs` in `config/event.json` now only feeds the
Event page.

Checked: 1993 tests (1992 pass, 1 skipped); tsc, eslint and build clean;
browser at 1280 and 375. `postgres.ts` unchanged, so no Neon run.

---

## Version 2.2.0: Awards Desk, event setup and blended awards

Live 2026-11-21 (Bangkok) via PR #19, merged as `efb9f61`; version bump `d096aaa`.

- **Awards Desk (Marketing role).** New `marketing` role with its own code
  (`MARKETING_CODE`) and a read-only `/marketing` page: award, division, team
  number and name, with search. The Judge Advisor sends each decided award
  (Send, Recall, Send all ready); a sent award is locked until recalled, and a
  changed re-send shows "Changed — was X" until Marketing taps Seen on that
  device. Table `award_releases`. Spec:
  `docs/superpowers/specs/2026-11-19-awards-desk-design.md`.
- **Event setup and blended awards.** The JA's Event page sets the program
  (VEX IQ | V5RC) and format (Standard | Blended); the divisions follow the
  program. In a blended event Excellence and Design go once per division and
  every other award once for the whole event; any panel interviews any team.
  With no setup saved the app behaves as before. Table `event_setup`. Spec:
  `docs/superpowers/specs/2026-11-20-event-setup-blended-awards-design.md`.
- **Door page** groups the doors as Team | Staff.
- **Referee:** Major violation removed; DQ stands alone, and old Major flags
  read as DQ.
- **Cleanup:** over-engineering audit of the new code (about 100 lines fewer);
  a bad send time no longer shows "NaN:NaN".

Checked: 1994 tests (1993 pass, 1 skipped); Neon real Postgres 2064/2064;
tsc, eslint and build clean; iPhone 18 Pro simulator. Not checked on a real
iPhone. `MARKETING_CODE` set in Vercel by the user.

---

## Version 2.1.4: four fixes from 16 November

Live 2026-11-16 via PR #18, merged as `ff04220`; version bump `dfa709c`. Four fixes the user reported on 2026-11-16,
each built in its own session and merged locally on the default branch:

- **Good conduct is green in the team sheet.** Each referee flag now wears its
  own colour from `config/event.json` (Good conduct emerald with a tick; warnings
  stay amber), and the sheet lists the most serious flag first. Commit `fa039dd`.
- **The Judge Advisor can fix or delete a judge's note.** Edit and Delete on each
  note in the JA's team sheet (`PATCH` / `DELETE /api/notes`, JA only; judges are
  refused). A delete is soft (`deleted_at`) and can be undone from the sheet; an
  edited note says who edited it and when; the Activity log keeps the old text.
  Commit `ef84422`.
- **The Judges Award can have two winners per division.** `"winners": 2` on the
  award in `config/event.json` (`places` on `AwardView`). Giving a third team is
  refused until one is cleared; Clear takes off one team. Single-place awards
  still replace. Commit `c04c9b3`.
- **An award can be marked "No winner".** Mark no winner / Clear at the foot of
  each award in By award; it counts as decided and shows a dash in the matrix.
  Marking clears every holder (both Judges winners, named in the question);
  giving a team a marked award clears the mark. Commits `1d9aa15`..`c68fecd`,
  combined with the two-winner change in merge `130a8d3`.

**Database (runs by itself on the first request after deploy, additive):**
`notes` gains `edited_at`, `edited_by`, `deleted_at`; `award_winners`' primary
key widens from (award, division) to (award, division, team) inside a `do`
block that only fires while the old key exists; new table `award_no_winner`
(row level security on, like the others). Existing winners are kept.

Checked: 1770 tests pass (1 skipped) locally; **real Postgres on Neon at
`130a8d3`: 1835/1835, 0 skipped**; tsc, eslint and `npm run build` clean; all
four checked in the browser on a copy of the data as the JA, and the judge
refusals checked by API. After deploy: live `/api/health` ok, `/api/state` loads (so the migrations ran on
Supabase), the new endpoints answer 403 when signed out, and the new CSS is live.
Not checked on an iPhone. Details in
[FIXES.md](FIXES.md#team-sheet-good-conduct-shows-as-a-warning-2026-11-16).

---

## Version 2.1.3: Slot windows (open to end, per day, with a break)

Branch `claude/slot-windows`, cut from the default branch at `aa4a433` (2.1.2).
Live 2026-11-14 via PR #17 (merge `a4ee1b4`). The Supabase migration ran (all live
panels got `slot_days: []`). The real-Postgres conformance test was NOT run before
merging (the user chose to merge without it). Spec and chosen mocks: `design/slot-windows/`
(direction **A · Day cards**, canvas row "v2.2 · Slot windows"). Plan:
`docs/superpowers/plans/2026-11-13-slot-windows.md`.

### What changed for the user

- **The Judge Advisor sets hours, not a count.** Panels → Booking slots is
  now one card per day. Each card has a date, open and end times, and an
  optional break (for lunch). It shows a live count ("20 slots · last
  15:45") and a total ("Save slots · 32"). There are two days for now, and
  "Turn booking off" still works.
- **Slots fill the window.** Slots of the panel's "minutes each" run back to
  back from the open time. They skip the break and stop at the end time. A
  slot that would run into the break or past the end is left out, so
  10:00–12:00 at 15 minutes ends with 11:45.
- **The booking grids show the days.** The queue desk Book tab, the desk's
  reschedule view, the JA's interview controls and the Coordinator's Slots
  tab all show a heading per day ("Day 1 · Sat 14 Nov · 20 open") and a
  shaded "12:00–13:00 · Break" row. A panel with one day looks as it did
  before. Rows stay on one line.
- **Bookings on another day show the weekday.** For example, "Sun 9:15 AM"
  on the desk lists and toasts, JA Floor and Teams, the Coordinator ("Booked
  Sun 9:15"), the judge console, the Live board and the team page. Same-day
  bookings show just the time, as before.
- **"No slots left today"** now reads "No slots left — the rest have already
  passed", because more days may follow.
- **Booking checks are unchanged in how they work.** A time inside the break,
  after the end, on a day that isn't set up, or off the slot grid is
  refused. The 20-minute walking gap still applies.

### Data and migration (live data safe)

- **New column.** `panels.slot_days` holds the days as
  `[{open_at, end_at, break_from, break_to}]`. The Postgres store adds it
  with its usual self-running migration:
  `alter table panels add column if not exists slot_days jsonb not null default '[]'::jsonb`.
  The migration only adds a column; nothing is updated or dropped. The JSON
  file store fills in `[]` when it loads.
- **Existing panels need no action.** A panel with no days is read from its
  old "first slot + minutes + count", exactly as before. When the JA opens
  and saves it, it becomes a Day 1 window with the same slots.
- **Old fields stay in sync.** Saving days also writes `slot_start_at` (the
  first open) and `slot_count` (the total), so "booking off" checks keep
  working.
- **API.** `PATCH /api/admin/panels` takes `{ slotMinutes, slotDays }`. A bad
  day gets a 400 that names it, for example "Day 2: the end time must be
  after the open time." Changing only the minutes re-checks the stored days.

### Rollback note

If 2.1.2 is ever redeployed over the same database, it ignores `slot_days`.
It would show a two-day panel as one long run of slots from Day 1's open
time. After rolling back, the JA should re-save each panel's slots. After
rolling forward to 2.1.3 again, the saved days take over once more, so
re-save them there too if the slots were edited during the rollback.

### Checks

- `npm test`: all pass. The new tests cover slot generation, both window
  edges, both break edges, the second day, the legacy fallback, day
  validation, the panel API, booking refusals on the file store and through
  the routes, the dialog draft in Bangkok time under any timezone, the day
  headings and break row, and the weekday labels. The Postgres side is
  checked through the SQL tests. The conformance suite against a real
  Postgres was **not** run, because there is no test database here.
- `tsc` and `eslint` are clean.
- **Browser** (a copy of the data, port 3700):
  - The JA dialog at 1280 matches the wide mock. Add day, add break and save
    all work.
  - The desk Book tab at 375 shows the headings, the break row and
    single-line rows. Booking on Day 2 shows "Sun 9:15 AM" everywhere.
  - The API refuses a break-time slot, an off-grid Day 2 slot and a Day 3
    slot, and the gap rule still holds.
  - The Coordinator Slots tab shows both days and the break.
- **iPhone 17 simulator:** the desk Book tab and the Coordinator Slots and
  Teams tabs, with the weekday on the booking chips.

### Known limits

- Two days in the dialog. The server already accepts up to 7, so adding Day
  3 is a UI change only.
- One break per day, and one slot length per panel (the same on both days).
- Re-timing a panel does not move bookings already made, as before.
- A device set to a timezone other than Bangkok may show a weekday that
  doesn't match the clock. Event devices are in Bangkok.

### Desk grid: one line per hour for any slot length

Slots shorter than 15 minutes used to wrap an hour's row onto two lines,
which broke the project's single-line rule. The database default is 12
minutes, and the new dialog makes short slots easy to choose. Now an hour is
always one row, with one column per slot position:

- 15- and 20-minute panels look exactly as before.
- 12-minute slots fit five to a row on a phone.
- Shorter slots make the whole grid scroll sideways, with the hour label
  pinned on the left.

Checked in the browser at 375 with a 12-minute and a 5-minute panel.

---

## Version 2.1.2: two Coordinator fixes

Live 2026-11-13 via PR #16, merged as `aa4a433`; version bump `9f701d8`. Two fixes:

- The Coordinator page no longer scrolls past its tab bar. The hidden
  screen-reader labels on the EN/TH chips were positioned against the page and
  stretched it; `.co-body` got `position: relative` in `src/app/globals.css`.
  Commit `259cabb`; test `tests/coordinatorShell.css.test.mjs`.
- "COORDINATOR" is no longer cut off on the sign-in page at tablet and desktop
  widths. The role word shrinks only when its longest word wouldn't fit the 240px
  band (`--si-letters` in `src/components/SignInForm.tsx`,
  `min(26px, 100cqi / var(--si-letters, 7))` in `globals.css`). Commit `f4793fb`.

Checked: 1691 tests pass (1 skipped), tsc and eslint clean; iPhone 17 simulator
(iOS 27.2); live CSS confirmed after deploy. Not checked on a real iPhone.
Details in
[FIXES.md](FIXES.md#coordinator-page-scrolls-past-its-tab-bar-2026-11-13) and
[FIXES.md](FIXES.md#coordinator-sign-in-coordinator-word-clipped-2026-11-13).

---

## Version 2.1.1: onboarding guides, and new teams start Ungraded

Live 2026-11-08 via PR #15, merged as `97ef20a`; version bump `b1a6112`.

- Onboarding guides for every role in `docs/onboarding/` (start at
  `docs/onboarding/README.md`): roles and doors, chain of command, which door to
  use, a team's interview journey, a who-can-do-what table, and sign-in. Commit
  `edc94b1`. They print no access codes.
- New teams start Ungraded. `config/event.json` `teamCategories` now lists
  Ungraded first, and the first entry is the default for new teams and for import
  rows with a blank notebook cell. Teams already in the event keep their type.
  Commit `3b9d670`; details in
  [FIXES.md](FIXES.md#new-teams-start-ungraded-2026-11-08).

---

## Version 2.1.0: Coordinator and team interview language

Branch `claude/v21-coordinator-c9e080` (cut from `version-2.1.0`). Adds a sixth
role, the **Coordinator**, who walks the pits, and an **interview language** on
every team (EN, TH or both) that the Judge Advisor, the queue desk and the
auto-assigner all use. Live 2026-11-07 via PR #14 (merge `bae537b`).

| Change | Commit | iPhone checked | Status |
|---|---|---|---|
| [Coordinator role: code, sign-in door, permissions](#coordinator-role) | `7886537` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Teams carry an interview language (and an import column)](#team-language) | `a1c1299` | Not needed | Live in 2.1.0 |
| [Docs: the coordinator code, door and team language](#docs-first-pass) | `3420adb` | Not needed | Live in 2.1.0 |
| [Coordinator API: set team language, request and book](#coordinator-api) | `d566deb` | Not needed | Live in 2.1.0 |
| [Auto-assign prefers a panel that speaks the team's language](#language-auto-assign) | `cadd447` | Not needed | Live in 2.1.0 |
| [Spec: the redesign brief and mocks](#spec) | `cf4a575`, merged as `73e498b` | Not needed | Live in 2.1.0 |
| [Team language for the Judge Advisor](#language-ja) | `d498aed` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Team language on the queue desk and the team page](#language-desk-team) | `31c873c` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Coordinator: no team messages, "Already booked", placeholder avatar](#coordinator-deltas) | `d5aa4c0` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Coordinator console `/coordinator`: Teams + Slots](#coordinator-console) | `2fe4d72` | Not yet (browser phone size only) | Live in 2.1.0 |
| [The sixth door, the last docs and these notes](#door-and-docs) | `2ae05d9` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Review fixes: booked time no longer wraps; coordinator tabs open at the top](#review-fixes) | `ac9a4bf` | Not yet (browser phone size only) | Live in 2.1.0 |
| [The Coordinator door moves after Queue desk](#door-order) | `aecd28c` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Coordinator avatar](#coordinator-avatar) | `7612f0b` | Not yet (browser phone size only) | Live in 2.1.0 |
| [Over-engineering audit fixes (all 15)](#audit-fixes) | `df61a87`..`f1b04e4` | iPhone simulator only (not a real iPhone) | Live in 2.1.0 |
| [Team door picture](#team-door-picture) | `599d84c` | Not yet (browser phone size only) | Live in 2.1.0 |

### Your decisions for 2.1.0

- A coordinator must type a name at sign-in; bookings are recorded under it.
- Auto-assign prefers a panel that speaks the team's language and falls back to
  any eligible panel. It never blocks.
- The team import keeps an optional sixth column for language, although the
  design spec said import was unchanged. A blank cell never clears a stored language.
- A language misfit is only ever a caution, never a block.
- A coordinator cannot cancel, reschedule or move a booking (the queue desk or
  Judge Advisor does that). They see no team messages, notes, scores,
  conflicts or flags.
- Coordinator door sits after Queue desk (user, 2026-11-03), as PROMPT.md says.

### Browser checks

Run by the lead on a copy of the demo data (never `.data/`), with the dev server from a separate worktree at `2fe4d72` and `2ae05d9`, at 375×812 and 1280×860, dark and light. The results are under each entry below. Not checked: a real iPhone; the Postgres migration on a real database.

### Known limits

- The Postgres migration for the language columns is tested only by the static
  SQL tests. It was not run on a real database in this build.

<a id="coordinator-role"></a>
### Coordinator role: code, sign-in door, permissions

**Problem / request.** Someone should walk the pits and book or request judges
for teams without being the queue desk, and without seeing judging material.

**What changed.** A `coordinator` role with its own `COORDINATOR_CODE`, a
`/coordinator/login` door, and permissions that stop at requesting and booking.

**How it was tested.** Unit and runtime tests only. Browser checks: done. Sign-in at `/coordinator/login` shows the dashed placeholder avatar on the teal band and requires a name. As the coordinator, `/queue` redirects to `/coordinator`.

**Commit and branch.** `7886537` on `claude/v21-coordinator-c9e080`.

<a id="team-language"></a>
### Teams carry an interview language

**Problem / request.** Some teams interview in Thai, some in English, some in either.

**What changed.** `Team.languages` (config ids in config order; empty means not
asked), stored in both stores and with a Postgres migration. The team import
takes an optional sixth column (`EN`, `TH`, `EN/TH`, `EN+TH`, `both`, `Thai`);
a blank cell keeps the stored value.

**How it was tested.** Storage and import tests, static SQL tests. Browser checks: none of its own; the Teams, desk and team page results are in the entries below.

**Commit and branch.** `a1c1299` on `claude/v21-coordinator-c9e080`.

<a id="docs-first-pass"></a>
### Docs: the coordinator code, door and team language

**What changed.** README and DEPLOY gained the `COORDINATOR_CODE`, the
coordinator door and the language paragraphs. **How it was tested.** Read against the code. **Commit.** `3420adb`.

<a id="coordinator-api"></a>
### Coordinator API: set team language, request and book

**Problem / request.** The coordinator needs a way to act, and nothing more.

**What changed.** `PATCH /api/team-language` (admin and coordinator only);
`/api/requests` accepts a coordinator; `viewer.canSetTeamLanguage` in `/api/state`.

**How it was tested.** `tests/coordinator.runtime.test.ts` and neighbours. Browser checks: done. As the coordinator, a second POST for 1136 returned 409 "Already booked — the queue desk can change it."; `/api/state` had no messages, conflicts, flags or judges, and `viewer.canSetTeamLanguage` was true.

**Commit and branch.** `d566deb` on `claude/v21-coordinator-c9e080`.

<a id="language-auto-assign"></a>
### Auto-assign prefers a panel that speaks the team's language

**What changed.** `planAssignments` (`src/lib/roster.ts`) prefers a panel whose
languages cover the team's and falls back to any eligible one. Both stores use it.

**How it was tested.** Roster logic tests. **Commit and branch.** `cadd447` on `claude/v21-coordinator-c9e080`.

<a id="spec"></a>
### Spec: the redesign brief and mocks

`design/coordinator-redesign/PROMPT.md` and five static mocks (door phone and
wide, console, language for the Judge Advisor and for the coordinator).
`cf4a575`, merged into this branch as `73e498b`.

<a id="language-ja"></a>
### Team language for the Judge Advisor

**Problem / request.** The Judge Advisor needs to see and set each team's
language, and to see a panel that does not cover it.

**What changed.** Teams tab: a Language strip that filters (EN, TH, Both, Not
asked), a Lang column, a caution on a panel that does not cover the team, and an
English / Thai / Both switch with Clear in the drawer, saved through
`/api/team-language`. The panel hint names the panels that cover the language;
a misfit reads "You can keep it." Floor's "Move to panel…" marks an option that
does not cover the team. Never a block. Files: `src/components/admin/TeamsTab.tsx`,
`teamsLogic.ts`, `FloorTab.tsx`, `floorLogic.ts`, `src/components/Language.tsx`, `globals.css`.

**How it was tested.** `tests/adminTeams.*`, `adminFloor.logic`, `adminPage.runtime`. Browser checks: done at 1280. The Language strip reads EN 15 · TH 3 · Both 4 · Not asked 2. Team 1129 shows a caution (Thai on the English-only Panel A). The drawer shows English | Thai | Both with Clear, "Covering Thai: none" and "Panel A interviews in English only. You can keep it." Floor's "Move to panel…" for 1129 marks Panel B "EN only" and "Doesn't cover TH", still selectable. Found: the booked time wrapped; fixed in the review-fixes entry.

**Commit and branch.** `d498aed` on `claude/v21-coordinator-c9e080`.

<a id="language-desk-team"></a>
### Team language on the queue desk and the team page

**Problem / request.** The desk should request in the team's language, and the
team should see which language their interview is in.

**What changed.** The desk card shows the language read-only; for a
single-language team the matching request button is the filled one and the other
is outlined, and for both or not asked the buttons are equal. The Book language
select defaults to the team's language and keeps the desk's own pick only for
that team. The team page header says "Interview in Thai" (or English, or English
or Thai). Files: `src/components/desk/DeskView.tsx`, `deskLogic.ts`,
`src/components/team/TeamView.tsx`, `src/app/queue/page.tsx`.

**How it was tested.** `tests/deskLogic.test.ts`, `deskPage.runtime`, `teamPage.runtime`. Browser checks: done at 375. Not-asked 1164K shows no tag and equal buttons; Thai-only 1185 shows the "Interview language TH Thai" row, with "Request · Thai" filled and "Request · English" outlined. The team page `/team/1143B` reads "Interview in English or Thai" with EN and TH tags.

**Commit and branch.** `31c873c` on `claude/v21-coordinator-c9e080`.

<a id="coordinator-deltas"></a>
### Coordinator: no team messages, "Already booked", placeholder avatar

**Problem / request.** A coordinator should not read or write team messages and
should not change a booking someone else made.

**What changed.** A coordinator reads no team messages and their POST stores
none. Booking a team that already has a live request returns 409 "Already booked
— the queue desk can change it." The Activity entry reads "Language for 7700B:
Thai". The sign-in pass lists the coordinator with an empty dashed avatar.
Files: `src/app/api/requests/route.ts`, `team-language/route.ts`,
`src/lib/server-state.ts`, `src/components/SignInForm.tsx`.

**How it was tested.** `tests/coordinator.runtime.test.ts`, `doorPage.runtime`. Browser checks: done. As the coordinator, a second booking of 1136 shows "Already booked — the queue desk can change it." The sign-in placeholder avatar shows on the teal band.

**Commit and branch.** `d5aa4c0` on `claude/v21-coordinator-c9e080`.

<a id="coordinator-console"></a>
### Coordinator console `/coordinator`: Teams + Slots

**Problem / request.** A phone-first screen for people in the pits.

**What changed.** Teams tab: search, division and "Not asked" filters; EN/TH
chips save at once and revert on a failed save; a row opens to "Request" in the
team's language or "Book a time". Slots tab: one panel's day, taken rows
read-only, Book only on the chosen team's panel, a pinned Booking bar. The tab
is kept in `?tab=`. A coordinator opening `/queue` is sent here. Files:
`src/app/coordinator/page.tsx`, `src/components/coordinator/*`, `globals.css`.

**How it was tested.** `tests/coordinatorLogic.test.ts`, `coordinatorPage.runtime.test.tsx`, `mobile.test.mjs`. Browser checks: done at 375, dark and light. Teams: rows, status pills and EN/TH chips render; tapping TH on 1122A saved both languages (confirmed in `/api/state`). A row opens with "Request · English" filled, "Request · Thai" outlined, "Panel A interviews in English" and "Book a time". Not-asked teams show dashed chips, "Ask", disabled buttons and "Set the language first"; the Not asked filter shows 2. Slots: "Book a time" opens `?tab=slots` with team 1136 chosen; picking 3:40 shows "Picked" and the pinned bar "Booking for 1136 · EN" / "Book 3:40". The booking stored a slot request with language "en", created_by "coordinator:Pat Review" and message null, and the slot then shows 1136 read-only with "Booked". Found: the Slots tab opened scrolled past its panel chips; fixed in the review-fixes entry.

**Commit and branch.** `2fe4d72` on `claude/v21-coordinator-c9e080`.

<a id="door-and-docs"></a>
### The sixth door, the last docs and these notes

**Problem / request.** The front page needed a door for the Coordinator, and the
docs needed to say what a coordinator can and cannot do.

**What changed.** `/` now has six doors: Coordinator ("Walk the pits: languages
and bookings", `/coordinator/login`) after Queue desk, with an empty 1.5px
dashed `--rail` box where the picture will go (a `placeholder` flag on `Door`,
not `ring: null`). Wide layout is 3 x 2: Team, Judge, Referee / Queue desk,
Coordinator, Judge Advisor. README: `/coordinator` route row and
the coordinator rules. DEPLOY: the import step names the fifth (notebook type)
and sixth (language) columns. Files: `src/components/door/DoorPage.tsx`,
`src/app/globals.css`, `tests/doorPage.*`, `README.md`, `DEPLOY.md`, this file.

**How it was tested.** `tests/doorPage.runtime.test.tsx` and `doorPage.css.test.mjs`. Browser checks: done at `2ae05d9`, when the Coordinator was last. The phone showed six doors with an empty dashed avatar; at 1280 light the doors laid out 3 × 2. The order was changed after that check (see the entry below), so that check predates the move.

**Commit and branch.** `2ae05d9` on `claude/v21-coordinator-c9e080`.

<a id="review-fixes"></a>
### Review fixes: booked time no longer wraps; coordinator tabs open at the top

**Problem / request.** Found in the browser checks: the booked time on the JA Teams table wrapped onto two lines since the Lang column was added, and the Coordinator's Slots tab opened scrolled past its panel chips because the Teams tab's scroll position carried over.

**What changed.** `.ja-tm-bk` gets `white-space: nowrap`. The coordinator body (`.co-body`) scrolls back to the top on every tab change. Files: `src/app/globals.css`, `src/components/coordinator/CoordinatorView.tsx`, `tests/coordinatorPage.runtime.test.tsx`.

**How it was tested.** The scroll reset has a source-read test in `coordinatorPage.runtime.test.tsx`. The `nowrap` change has no test. Both were re-checked in the browser at `ac9a4bf`: at 1280 the booked time reads "3:40 PM" on one line and the table still fits without a sideways scroll; on the phone, scrolling Teams down 600px and pressing "Book a time" opens Slots at the top.

**Commit and branch.** `ac9a4bf` on `claude/v21-coordinator-c9e080`.

<a id="door-order"></a>
### The Coordinator door moves after Queue desk

**Problem / request.** The user decided the Coordinator door goes after Queue desk, not last, as `design/coordinator-redesign/PROMPT.md` says. Wide layout is now Team, Judge, Referee / Queue desk, Coordinator, Judge Advisor.

**What changed.** `DOORS` in `src/components/door/DoorPage.tsx` lists the Coordinator fifth. Files: `src/components/door/DoorPage.tsx`, `tests/doorPage.runtime.test.tsx`, `RELEASE-NOTES-2.x.md`.

**How it was tested.** `tests/doorPage.runtime.test.tsx` checks the new hrefs, names, lines and card positions. Browser check at `aecd28c` (demo-data copy): at 1280 dark the doors read Team, Judge, Referee / Queue desk, Coordinator, Judge Advisor; on the phone (375, light) the Coordinator's dashed door sits between Queue desk and Judge Advisor.

**Commit and branch.** `aecd28c` on `claude/v21-coordinator-c9e080`.

<a id="coordinator-avatar"></a>
### Coordinator avatar

**Problem / request.** The Coordinator had an empty dashed box where the picture goes, on the sign-in pass, the door and the console's top bar.

**What changed.** The user supplied the art, and it replaces the placeholder in all three places. The image was cropped from the supplied picture to the inside of its blue frame and saved at 320 × 320, like the other avatars. The Coordinator door's ring uses the queue desk's teal for now, the same tone as the Coordinator's sign-in pass. Files: `public/avatars/coordinator.jpg`, `src/components/SignInForm.tsx`, `src/components/door/DoorPage.tsx`, `src/components/coordinator/CoordinatorView.tsx`, `src/app/globals.css`, `tests/doorPage.runtime.test.tsx`, `tests/doorPage.css.test.mjs`, `tests/coordinatorPage.runtime.test.tsx`, this file.

**How it was tested.** `tests/doorPage.runtime.test.tsx`, `doorPage.css.test.mjs`, `coordinatorPage.runtime.test.tsx`. Browser check at `7612f0b` (demo-data copy, 375 dark): the picture shows with no frame on the door (teal ring), the sign-in pass and the console top bar.

**Commit and branch.** `7612f0b` on `claude/v21-coordinator-c9e080`. Live in 2.1.0.

<a id="audit-fixes"></a>
### Over-engineering audit fixes (all 15)

**Problem / request.** An over-engineering audit of 2.1.0 found 15 places with duplicated or unneeded code. The user approved fixing all 15. The coordinator's permission boundary and its refusal tests were kept on purpose.

**What changed.**

- The coordinator's CSS now uses the queue desk's own tokens and classes (`dk-*`) instead of a renamed copy. Its four outlined buttons share one rule.
- `LanguageTag` draws one outlined tag in the colour of the text around it, which replaces four per-page overrides. The JA Teams Lang column shows tags, and the column is 84px wide so EN and TH both fit.
- One rule for a booking's language: `bookingLanguage(input, team, panel)`. An explicit choice wins; otherwise the team's first language that the panel covers; otherwise the team's first language. The server, the desk and the coordinator all use it, and `slotLanguage` is gone. A team set to both languages on a Thai-only panel is now booked in Thai from every screen.
- One "Doesn't cover …" line (`misfit`) replaces four functions. The JA drawer keeps its caution and drops the "Covering …" hint. `languageNames` replaces the inline joins of language names, and `teamFitsPanel` is gone.
- The coordinator's language chips no longer change the screen before the save is confirmed. A chip is off while a save is out, then the page refreshes once, as in the JA drawer.
- Smaller items: the single-use exports in the coordinator logic are inlined, `ViewerCapabilities.canSetTeamLanguage` is removed (the server-side check is kept), and the desk's `Check` and `Caution` are shared.
- Desk card and team page: the language shows as tags only. The full names are kept for screen readers.
- Auto-assign: the button's title is back to its pre-2.1 words, and the language hint is shown only as visible text.
- Coordinator render tests that repeated the logic tests were removed.
- Follow-up (`f1b04e4`): a disabled coordinator chip no longer lights up on hover, the desk's caution box uses the shared `WarnIcon`, and `languageNames` moved to `presets.ts` so the server's activity line uses it too, with the same words.

Net: about −220 src/CSS lines and −157 test lines.

**How it was tested.** `npm test` 1689 pass, 1 skip, 0 fail (down from 1704 because duplicated tests were removed). `tsc --noEmit`, `eslint src tests` and `next build` are clean. Browser check on a fresh demo-data copy, at 375 and 1280, light and dark: `/coordinator` (a chip saves; on the Slots tab an EN+TH team on the EN-only Panel A shows EN), the queue desk (tags only), `/team/1129`, the JA Teams tab and drawer ("Doesn't cover Thai. You can keep it."), and the Floor. The check found the clipped TH tag, which `76252b5` fixes.

**iPhone simulator check.** Safari on the iPhone 18 Pro Max simulator (iOS 27.2), light and dark, on a scratch demo-data copy. `/coordinator`: a chip fades while it saves and then lights; the dashed "Ask" chips; "Request · English" / "Request · Thai"; the "ask the queue desk" note; a full booking (Book a time → pick 12:18 → Booked, saved as English). `/team/1157` shows the slot, "English" and "Interview in EN". JA Floor, Teams tab and drawer ("Doesn't cover Thai. You can keep it."). Nothing broken. Not checked on the phone: the queue desk, and a real iPhone.

**Commit and branch.** `df61a87`..`76252b5`, then `f1b04e4`, on `claude/v21-audit-fixes-4ac63c` (cut from `claude/v21-coordinator-c9e080` at `4e59854`). Live in 2.1.0.

<a id="team-door-picture"></a>
### Team door picture

**Problem / request.** The Team door showed a ticket glyph where the other doors show a picture.

**What changed.** The user supplied the art, and it replaces the ticket glyph on the Team door. The image was cropped from the supplied picture to the inside of its blue frame and saved at 320 × 320, like the other avatars. No ring, as before. The "Opens the team ticket" caption is unchanged. Files: `public/avatars/team.jpg`, `src/components/door/DoorPage.tsx`, `src/app/globals.css`, `tests/doorPage.runtime.test.tsx`, this file.

**How it was tested.** `tests/doorPage.runtime.test.tsx` checks the Team card has the picture, no ring, and its caption. Browser check at `599d84c` (demo-data copy): on the phone (375, light) and at 1280 dark the Team door shows the picture with no ring and no frame, with "Opens the team ticket" under it.

**Commit and branch.** `599d84c` on `claude/v21-coordinator-c9e080`. Live in 2.1.0.

---

## 1. Version 2.0: the redesign

Every page was redesigned. Each one was mocked first, as 2–3 directions on
the design canvas. You picked one, it was written up as a spec in
`design/<page>-redesign/PROMPT.md`, then it was built and reviewed.

| Page | URL | Direction chosen | What it is now |
|---|---|---|---|
| Door page | `/` | B, "Five doors" | "Who are you?" with five doors (Team, Judge, Referee, Queue desk, Judge Advisor) and a Live board card whose sample tiles explain the colours. The Team door reads "Check your judging status". |
| Sign-in | `/judge/login`, `/referee/login`, `/queue/login`, `/admin/login` | "Courtside credential" pass | One sign-in door per role, each with its pixel avatar. |
| Team ticket | `/team` | "Pit ticket" | Type the team number, then Continue. |
| Team page | `/team/<number>` | B, "Status board" | **Read-only.** A details row (number, name, pit, division, notebook, panel), a big panel in the status colour, a five-step track, and "Earlier today". |
| Live board | `/board` | A, "Panel columns, refined" | A column per panel, requesting teams first, a big "N waiting" block, and a Pit floor view. No motion. One back link top-left, named for your role. |
| Queue desk | `/queue` | B, "Now / Book" | Look up a team, then **Now** (one Request button per language) or **Book** (the panel's slot grid). Reschedule, cancel, plus Waiting now, Booked later and All teams. |
| Judge console | `/judge` | A, "Up next" | The panel's queue with a hero card for the next team, team sheets with both rubrics, scores, and today. |
| Referee console | `/referee` | "Match first" | Set the match, pick team, rule and severity, Record. The head referee sets up the day here. |
| Judge Advisor console | `/admin` | One direction per tab | A rail with Floor, Referee, Teams, Panels, Conflicts, Import, Scores, Awards (2.2) and Activity. |

### Judge Advisor console, tab by tab

- **Floor:** every panel live, as a panel board.
- **Referee:** flagged teams with their history, and correct-then-save for flags.
- **Teams:** a read-only table with an **Edit team** drawer (see §4.3 for 2.2).
- **Panels:** a roster board beside the panel cards. Codes, divisions, judges.
- **Conflicts:** recorded **per judge**. A panel inherits its judges'
  conflicts (see §3.4).
- **Import:** one box for the team list, showing new, updated and skipped
  counts. A re-import keeps whatever the sheet leaves blank.
- **Scores:** a ranked list plus compare-two, using the judge's own team sheet.
- **Activity:** a timeline by hour, filterable by kind, team and who.

### Other 2.0 changes

- **Head referee:** a separate code (`HEAD_REFEREE_CODE`). The head referee
  sets the day's program and number of fields; other referees wait until it's set.
- **Alliance (Red/Blue) removed** on purpose. The full version is kept in
  `5df7386` (data) and `28b5020` (UI).
- **Language label:** "Thai" instead of "ไทย (Thai)". Since labels are now
  English text, the JA screens no longer mark them `lang="th"`.
- **Confirmations:** every "are you sure?" is an in-page dialog
  (`useConfirm`), never the browser's `window.confirm`.

---

## 2. The audit (on `version-2.0`)

A security and robustness audit, `3903243`, plus a status table in
`FULL_APPLICATION_BUG_AUDIT.md` covering all 32 original findings: 25 fixed,
3 partly, 1 superseded, 1 reversed and 1 not a bug by your decision, and 1
deferred.

- **Who may do what is enforced in the API, not just hidden in the UI**
  (see §3.1).
- **The team page is read-only.** Teams ask the queue desk in person.
- **Two-part writes are atomic:**
  - Reassigning a request moves the request and its team together.
  - A panel's division change saves the panel, team releases and roster in
    one transaction. It refuses to release a team that has a live request.
- **Judge sessions** end when the panel's code changes or a new Bangkok day
  starts (see §3.3).
- **Flag corrections and removals** are limited to the head referee and the Judge Advisor.
- **Score taps** in quick succession read the stored score back, so the
  total can't go stale.
- **Panel codes** come from `crypto.getRandomValues`.

---

## 3. Core logic

### 3.1 Roles and permissions (enforced in the API)

| Role | Signs in with | Create request or booking | Change early booking | Move interview status | Notes and scores | Awards |
|---|---|---|---|---|---|---|
| Team / public | nothing | — | — | — | — | — |
| Queue desk | `QUEUER_CODE` + name | any team | cancel, reschedule, ready-now (requested or scheduled only) | — | — | — |
| Judge | the panel's code + name | — | — | own panel: on the way → started → finished | own panel | nominate completed, non-conflicted teams on own panel; withdraw own |
| Referee | `REFEREE_CODE` + name | — | — | — | — | (their Good conduct flags count, §3.6) |
| Head referee | `HEAD_REFEREE_CODE` + name | — | — | — | — | as referee |
| Judge Advisor | `ADMIN_CODE` (up to 4) | any team | anything | anything, incl. reset and reopen; correct step times | all | everything: see, nominate any team, remove any nomination, decide winners |

- The JA is second in command of the whole event. The head referee heads the field.
- Only the JA can reopen a completed or cancelled request.

### 3.2 How an interview moves

```
Booked (scheduled) ─┐
                    ├─▶ Requesting ─▶ On the way ─▶ Interviewing ─▶ Complete
Walk-up request ────┘   (orange)      (blue)        (violet)        (green)
```

- **Two ways in.** Request now (the walk-up queue) or book a time (a slot on
  the team's panel, 20 minutes by default).
- **Hard rules in the data layer.** One live request per team; one team per
  panel slot; a 20-minute gap between bookings on a panel; no booking a slot
  that has already ended.
- **Ready now.** A booking turns into a queue request in one step, freeing its slot.
- **Compare-and-set.** Every status change sends the status it was based on.
  If another screen moved the request first, the change is refused with a
  409 instead of overwriting it.
- **Colours** are the same everywhere: grey booked, orange requesting, blue
  on the way, violet interviewing, green complete.

### 3.3 Sessions and codes

- **Format.** A session is a signed cookie, valid for up to 16 hours.
- **Judges.** A judge's cookie also carries an HMAC of the panel's current
  code and the **Bangkok calendar day**. Changing the panel's code, or
  midnight in Bangkok, ends it.
- **Code rotation.** Moving a judge off a panel, or removing one, gives that
  panel a **new code**, which signs everyone on it out. The JA screen shows
  the new code.
- **Production safety.** Production refuses the dev codes and a placeholder
  `SESSION_SECRET`. Sign-in is rate-limited.

### 3.4 Conflicts

- **Declared per judge**, ideally before panels exist. A judge roster holds
  each judge's conflicts.
- **Inherited by panels.** A panel inherits all its judges' conflicts, using
  one rule: `panelBlocks` in `src/lib/roster.ts`. A conflicted team can't be
  assigned to that panel, and a judge on it can't see the team's notes or nominate it.
- **Name matching.** Judge names match trimmed and case-insensitive:
  `judgeKey`.

### 3.5 Team page "today"

- "Earlier today" lists only requests from the current **Bangkok event day**
  (`sameEventDay`).
- With no live request, the page shows the team's latest request from today
  only. A team last interviewed on another day reads "No request yet".

### 3.6 Awards (2.2)

- **The awards.** 11, in presentation order, from `config/event.json`:
  Excellence, Design, Innovate, Think, Amaze, Build, Create, Judges, Inspire,
  Sportsmanship, Energy.
- **Decided per division.** Divisions are a hard wall.
- **A nomination** is one row: award, team, panel, the nominator's name,
  an optional reason (≤500 characters), and a role (`judge` or `admin`).
- **Judges nominate** right after Finish, or later from the Done list.
  - The team must be on their panel, have a completed interview, and have
    no conflict with that panel.
  - Each chip tap saves at once, and reverts if the save fails.
  - Two judges on one panel nominating the same team show as "×2".
- **One judge, one nomination.** "Dana", "dana" and " Dana " are the same
  judge (the `judgeKey` rule). Re-nominating under another spelling updates
  the one row; any spelling can withdraw it.
- **Good conduct counts toward Sportsmanship.**
  - A team with **2 or more Good conduct flags** counts as a Sportsmanship
    nominee, shown with a green dot. The rule is in `src/lib/awards.ts`.
  - Referees don't nominate directly (your decision).
  - A team with Good ×2 and a DQ or Major flag is still a nominee. The side
    panel shows the worst flag in amber as a warning.
- **The Judge Advisor can nominate and remove** (to move teams into the
  right award).
  - Nominate **any team in the division** for any award, with no interview
    needed: "Add team…" in By award, "Also nominate for…" in the side panel.
  - **Remove any nomination**, a judge's or its own. It asks first. A
    removed judge nomination disappears from that judge's screen too.
  - JA nominations have no panel, show as "JA", appear under All panels only,
    and are never sent to judges.
- **Winners**, one per award and division, are set by the JA only.
  - The team must be in that division and nominated: by a judge, by the JA,
    or, for Sportsmanship, through Good conduct ×2.
  - "Already has …" is a **warning, not a block**.
  - Replacing or clearing a winner asks first.
  - With nothing nominating the selected team any more, the Give button
    gives way to "Nominate for <award>".
- **Secrecy.**
  - Nominations and winners are **never in `/api/state`**, which teams, the
    desk and the public board read.
  - `/api/awards` gives the JA everything. A judge gets only their own
    panel's judge nominations, with no `winners` key. Everyone else gets 403.
  - The Activity tab, where award changes are logged, is JA-only.
- **The board.**
  - **Matrix:** nominated teams × nominated awards; empty award columns are
    hidden and named under the table.
  - **By award:** every award, marked Decided, N nominees or Open.
  - **Side panel:** judges' and the JA's reasons, Good conduct flags, other
    nominees, and Give / Clear winner. It becomes a bottom sheet on phones.
  - **Rail count:** "decided / 11" for the open division.

### 3.7 Judge Advisor Teams drawer (2.2)

- **No live request:** Request · English / Request · Thai (queue now), or
  Book a time on the team's panel, using the desk's slot grid and rules.
- **Booked:** the field shows the slot time, with Change time (reschedule)
  and Cancel booking (asks first).
- **Walk-up:** the same field reads **Requested** with the time, e.g. "Requested 4:00 PM".
- **Step times.** The JA can correct each step a request reached (requested,
  on the way, started, finished, cancelled), through a JA-only `set-times`
  action.
  - The times must be on the request's own Bangkok day and in order. The
    status isn't touched.
  - The change is compare-and-set like other status changes, and logged as
    e.g. "corrected times: finished 15:25 → 15:40".
  - The rules live in `src/lib/stepTimes.ts`, shared by the server and the drawer.
- **Unchanged:** "Reset to…" for status.

---

## 4. Data and API changes

### 4.1 Storage

Both stores are kept in step: Postgres (tables created and migrated on start)
and the JSON file `.data/state.json`. Conformance tests run against the file
store everywhere, and against Postgres only with `TEST_DATABASE_URL`.

- **Judge roster** with per-judge conflicts.
- **Activity** entries carry a kind, the actor's role and the team number.
  Kind `award` is new.
- **`nominations`** (2.2):
  - A unique index per judge on (award, team, panel, lower(btrim(judge))),
    applied after a migration that removes duplicates.
  - A `role` column, plus a partial unique index for JA rows (no panel).
- **`award_winners`** (2.2): unique per (award, division).
- **Deletes and resets.** Deleting a team removes its nominations and winner.
  Deleting a panel leaves its nominations with no panel. A day reset clears
  nominations and winners, the same way it clears scores.

### 4.2 Routes added or changed

| Route | Change |
|---|---|
| `POST /api/requests` | Queue desk or JA only. |
| `PATCH /api/requests/[id]` | Role gates per action. `reassign` is atomic. `reopen` is JA only. **`set-times`** is new and JA only. |
| `PATCH /api/flags` | Head referee or JA only. |
| `DELETE /api/flags` | Head referee or JA only; logged to Activity. |
| `GET/POST/DELETE /api/awards` | New. Scoped GET; judges and the JA nominate; judges withdraw their own; the JA removes any by id. |
| `PUT/DELETE /api/awards/winners` | New. JA only. |
| `/api/state` | Unchanged in shape. Has no award data, and never will. |

---

## 5. Your decisions along the way

- Teams are read-only. They ask the queue desk in person.
- The desk may change any early booking, whoever made it.
- Conflicts belong to judges, not panels.
- Booked board tiles stay plain, with no "due soon" cue.
- The All teams list at the desk narrows to the picked team until the box is cleared.
- Awards: "Already has …" warns and doesn't block; no notebook-eligibility rule.
- Awards: no referee nominations. Good conduct ×2 counts toward Sportsmanship instead.
- Awards: a DQ or Major next to Good conduct is a warning only.
- The JA books, reschedules and corrects times in the Teams drawer; judges stay as they were.
- The JA may nominate any team and remove any nomination.
- "Earlier today" means today only, in Bangkok time.
- `FULL_APPLICATION_BUG_AUDIT.md` is kept, with a status table.

---

## 6. Review and checks

- **Reviewed and passed:**
  - Every v2.0 page, by a separate reviewer session.
  - The audit and its follow-ups (group A).
  - The four Awards commits (group B). The one finding there, judge names,
    was fixed in `21cdf19`.
  - The re-review of `21cdf19`, `6184d08` and `333b49d`.
  - `fb3aae3` (Teams drawer) went to the reviewer, but its verdict isn't
    recorded here.
- **Not sent to the reviewer:** `869f5da` (the Requested time) and `6e96ace`
  (JA nominations); both were covered by the pre-launch reviews below.
- **Pre-launch reviews (2026-10-26):**
  - Security review of the whole branch: no exploitable findings.
  - Correctness review: 8 findings. The top three were fixed in `3e8fd0b`:
    the Postgres migration now runs in one transaction behind an advisory
    lock, the reschedule Activity line uses Bangkok time, and the team page's
    "today" uses the same clock as its history. The other five are in §7.
  - Over-engineering review: about 1,250 lines of dead code, the duplicate
    `supabase/schema.sql` / `seed.sql` and overlapping docs removed in `3068de7`.
- **Checks before release:** 1583 tests (1582 pass, 1 skipped); typecheck,
  lint and build clean in a clean worktree. Against a real Postgres (Neon):
  1642 tests, all pass, none skipped.
- **Browser walk-throughs** on copies of the data, at 1280 and 375, in dark
  and light, for every feature above; then on the Vercel preview of PR #9 (§8).

---

## 7. Known limits and open items

**Before the next event:**
- **Database plan.** Every open screen re-reads every team, request and flag
  every 4–6 seconds. For 130 teams over two days that is roughly 6–7 GB of
  database egress per hour, about 100 GB in all: far past Supabase's free
  5 GB, inside Pro's 250 GB. Put Supabase on Pro for the event month (it also
  stops free-tier pausing and adds daily backups). See DEPLOY.md, "Free tier
  limits, honestly".
- **Load the event** on the live site (it starts empty): teams, panels, judges
  and conflicts. Have the head referee choose the program and fields once.
- **Confirm the live database** first: signed in as Judge Advisor,
  `/api/health` names the database host. Between the merge and a later redeploy
  the live team count went from 20 (old test rows) to 0, and the cause wasn't
  pinned down.
- Run `TEST_DATABASE_URL=… npm test` again after any change to
  `src/lib/db/postgres.ts`.

**Known and accepted:**
- **Team page wording.** After "Interview complete — thank you!" the page
  still says "Please ask the queue desk to request a judge…".
- **Referee names are typed, not verified.** Referees share one code, which
  affects flag authorship.
- **A shared panel code** lets anyone who learns it in. Removing one judge
  signs the whole panel out.
- **Awards panel filter:** a single-panel filter hides flag-only and JA-only
  nominees. They show under All panels.
- **Withdrawn winners.** A judge can withdraw under a standing winner; the
  board shows "Withdrawn".
- **Old file data.** Nominations saved before `21cdf19` aren't de-duplicated
  on load. Your real data has none.
- **Teams drawer:** unsaved time edits reset if the request changes, and
  aren't warned about on close. The booked time uses device time, while
  Times uses Bangkok time; they agree on a Bangkok device.
- **Unlikely Postgres code collision.** Panel-code rotation doesn't check
  other panels' codes (1 in 32⁸).

**Open from the correctness review** (real, not fixed before release):
- A Judge Advisor reopen of a cancelled booking keeps its slot and skips the
  20-minute gap; if the slot was re-booked, the error wrongly says the team
  already has a live request.
- A judge can nominate a team that a different panel interviewed (after a
  reassignment).
- Preset panels in `config/event.json` would get their slot times in the
  server's timezone (UTC on Vercel). Latent while the list is empty.
- `/api/state` returns the raw database error to anyone when the database is
  down.

(The fifth, the Bangkok-day formatter copied three times, went in the cleanup.)

**After this event:**
- Cache the full state on the server for a second or two, so many screens
  share one database read: about 5–10× less egress.

**Deferred:**
- BUG-027 (Postgres TLS verification).
- BUG-018b (retiming a panel's slot grid with bookings already on it).
- BUG-013 (individual referee codes).
- The open audit question on what the public `/api/state` should carry.

**Open questions for you:**
- Middle School ring colour vs the interviewing violet on the board.
- From PR #8: "Match affecting" appears once a rule is picked; DQ has no
  confirm step; the DQ chip colour in dark mode.
- Judge console polish, only if wanted: the row "×" label, "0 / 76" for an
  unscored team, long category text at 320–375px.

---

## 8. The launch (2026-10-26)

**Vercel settings made for 2.0:**
- `HEAD_REFEREE_CODE` added for Production and Preview.
- Preview's `DATABASE_URL` points at a separate Neon test database, so PR
  previews never touch the live Supabase.
- Function Region set to **Singapore (`sin1`)**, next to the Supabase database
  (`ap-southeast-1`). Requests went from about 1 second (`sin1::iad1`) to
  about 0.2 seconds (`sin1::sin1`).

**Preview walk-through** (PR #9 preview, separate database, test team `TEST1`),
all passed:
- Door page, `/api/health`, Live board, team ticket and read-only team page.
- Judge Advisor: import, roster judge, panel, booking slots, Awards (give
  Design), Scores, Activity (all 11 events, Bangkok time).
- Queue desk: book a slot, then ready-now into the queue.
- Judge: on the way → interviewing → complete; two quick score taps saved
  as 3/76; nominate for Design; the judge's award data has no winners.
- Head referee: day setup (VIQRC, 3 fields), match Q1 field 1, Good conduct
  flag, Edit rights on flags.
- Phone width (375) in light and dark; nothing spills sideways. The shared
  state carries no award data and no panel codes.

**Merge and release:** PR #9 merged as `dc84741`; production deployed at
14:20 UTC. Live checks: the 2.0 door page, `/api/health` OK (2.0's schema
changes applied to Supabase), no award data or panel codes in the public
state.

**Rollback** if ever needed: Vercel → Deployments → the last Version 1
production deployment → ⋯ → Instant Rollback. 2.0's database changes only
add tables and columns, so Version 1 should keep running on them (not tested).
