# Booked slots on the Judging Board (option C) — spec and build plan

Booked teams get their own group in each panel, and a booking stands out in
orange from 10 minutes before its slot. Picked by the user on 2026-12-24 from
three mocks. **Display only:** no status, request, store or API change. If one
turns out to be needed, stop and ask.

Mock: `reference-dark` (invented teams, clock at 11:23). Live copy, dark and
light: the design canvas, row "v2.3.1 · Booked slots on the Judging Board".

## What changes on `/board`, By panel

1. **Four groups:** In the queue, **Booked**, Not interviewed, Finished. Booked
   holds every `scheduled` team, by slot time (today's `boardOrder`, unchanged).
   Not interviewed is left with teams that have neither asked nor booked.
2. **More than 10 minutes away:** the grey row of today, slot time on the right.
3. **From exactly 10 minutes before:** a card with an orange outline and tint,
   in the same place. Number on top; under it the notebook dot, the slot time
   without AM/PM, and the countdown: "11:30 in 7 min". At the slot time: "now".
4. **After the slot time:** same card, "11:14 9 min late" ("1h 5m late"), until
   someone starts, moves or cancels the booking. A slot missed on an earlier day
   reads "Wed 6:00 late", with no minutes.
5. **Colour key:** one new entry, outlined swatch, "Booked, 10 min or less",
   after "Requesting a judge". "Booked slot" stays for the grey one.
6. A slot on a later day stays grey with its day ("Fri 9:15 AM") until 10
   minutes before. Full date and time are compared, never the clock alone. A
   missing or unreadable slot time stays grey, last in the group.

Solid orange keeps one meaning: a team waiting for a judge now. The big "waiting
for a judge" number counts only those.

**Not changed:** Pit floor, judge Queue, desk, Coordinator, JA floor.

## How

- **When:** `bookingUrgency(slotStart, now)` in `src/lib/data.ts` already decides
  this ("later", "soon", "due") and calls itself the only place it is decided.
  Set `BOOKING_SOON_MINUTES` from 15 to 10. Only `BookingTime` reads it, and no
  page shows `BookingTime`, so nothing else changes.
- **Text:** one pure function in `boardLogic.ts`, `slotCountdown(slotStart, now)`:
  `null` when "later", else "in 7 min" / "now" / "9 min late" / "late". Minutes to
  go round up, so 10:00 left reads "in 10 min" and never "in 0 min"; minutes late
  round down.
- **Clock:** a booked tile reads the clock itself, as `RequestCard` does, on the
  same 15-second tick, so colour and text change together with no reload and no
  new data. Order and groups need no clock: they follow status and slot time.
- `statusClass` is shared with the Pit floor: leave it. The orange class,
  `bd-s-soon`, is chosen in `BoardView` only.

## Fit

- 64px card, may shrink to about 46px (number and one line) before a column scrolls.
- Narrow columns (170px and under) shorten to "in 7m" and "9m late".
- The key must stay one line at 1366. If the new entry pushes it to two, hide the
  words "What the colours mean" there (kept for a screen reader).
- Phone (< 768px): today's half-width tile in the orange outline and tint, with
  the countdown in place of the word "Booked"; the phone key gets the new entry.
- AA contrast in both themes. No motion.

## Build plan

| # | Step | Who | Files |
|---|---|---|---|
| 1 | Failing tests first: the four groups; 11:19 grey, 11:20:00 orange, 11:23 "in 7 min", slot time "now", then late; tomorrow at the same clock time grey; an earlier day "late"; missing and unreadable time grey; the tile changing while the page stays open; waiting number and Pit floor unchanged; contrast of the new pair | Sonnet | `tests/board.logic.test.mjs`, `tests/board.runtime.test.tsx`, `tests/booking.runtime.test.ts` |
| 2 | Threshold to 10; `slotCountdown()`; Booked group in `tileSections()` | Sonnet | `src/lib/data.ts`, `src/components/board/boardLogic.ts` |
| 3 | Booked tile that reads the clock; key entries | Sonnet | `src/components/board/BoardView.tsx`, `TileTime.tsx` |
| 4 | Styles | Sonnet | board block in `src/app/globals.css` |
| 5 | Review the diff; `npm test`, `npm run typecheck`, `npm run lint` | Opus | |
| 6 | Look at it with 9 panels of invented teams at 1920 × 1080 and 1366 × 650, both themes, phone, Pit floor; watch a team turn orange with the page left open | Opus | |
| 7 | `FIXES.md` entry; before/after screenshots | Opus | `FIXES.md` |

Local commits on this branch only.
