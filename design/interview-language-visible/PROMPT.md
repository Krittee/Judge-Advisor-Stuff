# Interview language you can see (v2.2.6)

Chosen direction: **A · Big tag on the right, a little smaller** (canvas row
"v2.2.6 · Interview language visible · A"). Reference boards in this folder:
`reference-phone.dc.html` (judge Queue and desk request step at 375, light and
dark) and `reference-wide.dc.html` (judge Queue at 1280, light and dark, plus
the team sheet header).

## Why

A judge, via the user: "When they are requesting an interview, whether it's
EN/TH, they can't find it. We do have it but it's just too small … maybe bigger
on the right-hand side?" Today the judge's Queue rows (Waiting, With us,
Booked) show **no language at all**; only the hero card has a 24px grey "TH"
tag, and the team sheet buries it in its grey subtitle. The desk's waiting
rows show a small tag mid-line.

## Decided with the user (2026-12-01)

- Option A, made a little smaller than first mocked:
  - **Row tag:** 40 × 34 px, radius 8px, 1.5px border in the ink colour at 55%
    (`color-mix(in oklch, var(--ink) 55%, transparent)`), text in full ink,
    Archivo 700, 15px, letter-spacing 0.04em. Text is the language's `short`
    ("EN", "TH").
  - **Large tag** (hero card, team sheet header): 52 × 44 px, radius 10px, 18px.
- Language is neutral: EN and TH look the same, never a status colour.
- Shown only where there is a request (`request.language`). Not-in-queue rows
  get no tag. A language id not in `config/event.json` draws nothing (as today).

## Where it goes

1. **Judge Queue rows** (`src/components/judge/QueueTab.tsx`, `Row`): the row
   tag at the right end of `.jg-qmain`, after `.jg-qt` and before the Booked
   slot pill / chevron, so it sits just left of the action button ("On our
   way", "Start interview"). The button keeps its size and place.
2. **Judge Queue hero** (`Hero`): the large tag in the top-right of `.jg-hid`,
   above "not scored" / the score (a right column; when the panel has no
   rubric the tag still shows). It must not touch the status pill above it:
   keep a clear gap of about 12px (the user asked for this on the mock). The
   tag and "not scored" / the score share one centre line (the column is
   centred, not right-aligned).
   Row tags sit on the row's vertical centre, level with the action button.
   The letters are centred in every tag (letter-spacing offset by a matching
   left padding, line-height 1). Remove the small language `.jg-ptag` from
   `.jg-hmeta` (category and pit stay).
3. **Judge team sheet** (`TeamSheet.tsx`): the large tag between `.jg-sh-id`
   and `.jg-sh-tot`; drop the language from the grey `jg-sub` line.
4. **Queue desk waiting rows** (`src/components/desk/DeskView.tsx`, "Waiting
   now"): move the tag from mid-line (`.dk-lt`) to a row tag after
   `.dk-qmain`, just left of Undo. The two "Request · English / Thai" buttons
   and the team's "Interview language" line stay as they are.

## Rules

- Row line 1 (number + name) stays on ONE line at 375: the name ellipsises,
  never wraps. Line 2 ellipsises instead of clipping.
- Accessible name: the tag carries `role="img"` and
  `aria-label="Interview language: English"` (the language's `label`), so a
  row button reads "1220 Copper Comets … Interview language: English".
- Reuse `LanguageTag` in `src/components/Language.tsx`: add an optional
  `size` ("row" | "large"); with no size it renders exactly as today (other
  callers: JA Teams, Coordinator, team page, desk team line are unchanged).
- Light and dark come from the existing tokens; no new colours.
- UI only: no API, type, store or `src/lib/db/postgres.ts` change.

## Done means

- `npm test`, `npx tsc --noEmit`, eslint on this worktree clean.
- Tests: a judge Queue row with a request shows its language tag (EN and TH);
  a not-in-queue row shows none; the hero shows the large tag and no small
  ptag; the team sheet subtitle no longer has the language; desk waiting rows
  show the tag after the row text.
- `FIXES.md` row for 2.2.6.
- Checked in the preview at 375 and 1280, light and dark, on a data copy.
