import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { slotLabel } from "../src/components/ui";
import { bangkokDay } from "../src/lib/stepTimes";
import { BoardView } from "../src/components/board/BoardView";
import type { AppState, PublicPanel, RequestRow, Team } from "../src/lib/types";

/* The Live board, rendered to markup: the waiting block, the wide requesting
   tile, Hide completed, no motion, the empty roster. The order and the marker
   are board.logic.test.mjs; the pit floor is pitMap.runtime.test.tsx. */

const NOW = Date.now();
const ago = (mins: number) => new Date(NOW - mins * 60_000 - 5_000).toISOString();
const text = (markup: string) => markup.replace(/<[^>]+>/g, "");
const noop = () => {};

const categories = [
  { id: "developing", label: "Developing", color: "amber", excludesRubrics: [] },
  { id: "fully-developed", label: "Fully Developed", color: "violet", excludesRubrics: [] },
  { id: "ungraded", label: "Ungraded", color: "zinc", excludesRubrics: [] },
];

const team = (number: string, over: Partial<Team> = {}): Team => ({
  id: `t-${number}`, number, name: `Team ${number}`, panel_id: "p1", division: "Middle School",
  category: "developing", pit: null, languages: [], created_at: "2026-10-20T08:00:00Z", ...over,
});

const panel: PublicPanel = {
  id: "p1", name: "Panel 1", division: "Middle School", judges: ["Dana Ruiz", "Chris Lin"], languages: [],
  sort_order: 1, slot_start_at: null, slot_minutes: 20, slot_count: 0, slot_days: [],
};

const req = (teamNumber: string, over: Partial<RequestRow>): RequestRow => ({
  id: `r-${teamNumber}`, team_id: `t-${teamNumber}`, panel_id: "p1", status: "requested", kind: "queue", language: "en",
  slot_start: null, slot_end: null, message: null, created_by: null, acknowledged_by: null, interviewer: null, outcome: null,
  requested_at: ago(11), acknowledged_at: null, started_at: null, finished_at: null, cancelled_at: null, updated_at: ago(11), ...over,
});

function appState(teams: Team[], requests: RequestRow[], panels: PublicPanel[] = [panel]): AppState {
  return {
    panels, teams, requests, divisions: ["Elementary School", "Middle School"], categories,
    pitFloor: { columns: "left-to-right", rows: "top-to-bottom" },
    viewer: { role: "team" },
  } as unknown as AppState;
}

function board(state: AppState, over: { hideDone?: boolean; view?: "queue" | "pits"; online?: boolean } = {}) {
  return renderToStaticMarkup(
    <BoardView
      state={state}
      online={over.online ?? true}
      view={over.view ?? "queue"}
      hideDone={over.hideDone ?? false}
      onView={noop}
      onHideDone={noop}
    />,
  );
}

const day = appState(
  [team("1101"), team("9882K"), team("5090Z"), team("2742P"), team("1307"), team("3821")],
  [
    req("1101", { status: "requested", requested_at: ago(11) }),
    req("9882K", { status: "requested", requested_at: ago(1) }),
    req("5090Z", { status: "interviewing", started_at: ago(9) }),
    req("2742P", { status: "scheduled", kind: "slot", slot_start: "2099-01-01T12:40:00.000Z" }),
    req("1307", { status: "completed", finished_at: ago(30) }),
  ],
);

test("a requesting tile is wide, shows the wait as '11 min', and comes first", () => {
  const markup = board(day);
  assert.match(markup, /<li class="bd-tile bd-s-req bd-tile--big/);
  assert.match(text(markup), /11 min/);
  assert.match(text(markup), /1 min/);
  assert.ok(markup.indexOf("1101") < markup.indexOf("9882K"), "the longest wait comes first");
  assert.ok(markup.indexOf("9882K") < markup.indexOf("5090Z"), "requesting comes before interviewing");
  assert.ok(markup.indexOf("5090Z") < markup.indexOf("2742P"), "interviewing comes before booked");
  assert.ok(markup.indexOf("2742P") < markup.indexOf("3821"), "booked comes before not yet");
  assert.ok(markup.indexOf("3821") < markup.indexOf("1307"), "not yet comes before complete");
});

test("the waiting block shows the count; at zero it reads 'Nobody waiting'", () => {
  assert.match(board(day), /<p class="bd-wait"><b>2<\/b><span>waiting for a judge<\/span><\/p>/);
  const quiet = board(appState([team("1307")], [req("1307", { status: "completed" })]));
  assert.match(quiet, /<p class="bd-wait bd-wait--none">Nobody waiting<\/p>/);
  assert.doesNotMatch(text(quiet), /waiting for a judge/);
});

test("the tallies count interviews and completions", () => {
  assert.match(board(day), /<li class="bd-t-int"><b>1<\/b><span>in interview<\/span><\/li><li class="bd-t-done"><b>1<\/b><span>complete<\/span><\/li>/);
});

test("Hide completed removes complete tiles and leaves the rest", () => {
  assert.match(board(day), /1307/);
  const hidden = board(day, { hideDone: true });
  assert.doesNotMatch(hidden, /1307/);
  assert.match(hidden, /1101/);
  assert.match(hidden, /5 of 6 teams|5 of 6/);
});

test("each team once, with its status word, the booked clock time and the notebook marker", () => {
  const markup = board(day);
  for (const n of ["1101", "9882K", "5090Z", "2742P", "1307", "3821"]) {
    assert.equal((markup.match(new RegExp(`<span class="bd-n">${n}</span>`, "g")) ?? []).length, 1, `${n} is not drawn exactly once`);
  }
  assert.match(markup, /Interviewing/);
  assert.match(markup, /Booked/);
  assert.match(markup, /Not yet/);
  assert.match(markup, /Complete/);
  assert.match(markup, /Requesting a judge/);
  assert.match(markup, /role="img" aria-label="Developing"/);
  assert.match(markup, /bd-nb--d/, "Developing is the half marker");
});

test("teams with no panel are an Unassigned group; the panel names its division and judges", () => {
  const markup = board(appState([team("3007", { panel_id: null }), team("1101")], []));
  assert.match(markup, /<h2 id="bd-pn-unassigned">Unassigned<\/h2>/);
  assert.match(markup, /No panel yet/);
  assert.match(text(markup), /Dana Ruiz · Chris Lin/);
  assert.match(text(markup), /Middle School/);
  assert.match(text(markup), /1 team/);
});

test("a panel with no judges says NA", () => {
  assert.match(board(appState([team("1101")], [], [{ ...panel, judges: [] }])), /<span class="bd-na">NA<\/span>/);
});

test("a 6-character number carries --num-len so it fits its tile", () => {
  const markup = board(appState([team("33445B")], [req("33445B", { status: "interviewing", started_at: ago(4) })]));
  assert.match(markup, /--num-len:6/);
});

test("the empty roster says so", () => {
  const markup = board(appState([], [], []));
  assert.match(markup, /No teams imported yet\. Sign in as Judge Advisor to add them\./);
  assert.doesNotMatch(board(day), /No teams imported yet/);
});

test("the toggle is a real button group with aria-pressed, and the view follows it", () => {
  const queue = board(day);
  assert.match(queue, /<div class="bd-seg" role="group" aria-label="Board view"><button type="button" aria-pressed="true">By panel<\/button><button type="button" aria-pressed="false">Pit floor<\/button>/);
  const pits = board(day, { view: "pits" });
  assert.match(pits, /aria-pressed="true">Pit floor/);
  assert.doesNotMatch(pits, /bd-panel/);
});

test("Fullscreen and the theme toggle are there; the old console links row is gone", () => {
  const markup = board(day);
  assert.match(text(markup), /Fullscreen/);
  assert.match(markup, /class="theme-toggle"/);
  assert.doesNotMatch(markup, /aria-label="Switch view"|bd-links|Console/);
});

test("the way back is a link at the top of the header, named for who is looking", () => {
  const back = (markup: string) => /<a [^>]*class="bd-back"[^>]*>.*?<\/a>/.exec(markup)?.[0] ?? "";
  const as = (role: string, view: "queue" | "pits" = "queue") =>
    board({ ...day, viewer: { ...day.viewer, role } } as unknown as AppState, { view });
  const admin = as("admin");
  assert.match(back(admin), /href="\/admin"/);
  assert.match(back(admin), /aria-label="Back to Judge Advisor"/);
  assert.match(back(admin), /<span aria-hidden="true">←<\/span>Judge Advisor<\/a>$/, "the arrow is decorative");
  assert.ok(admin.indexOf("bd-back") < admin.indexOf("lp-brand"), "it sits above the brand, in the header's left block");
  assert.match(back(as("queuer")), /href="\/queue"/);
  assert.match(back(as("queuer")), /Back to Queue desk/);
  assert.match(back(as("judge")), /href="\/judge"/);
  assert.match(back(as("judge")), /Back to My panel/);
  assert.match(back(as("referee")), /href="\/referee"/);
  assert.match(back(as("referee")), /Back to Referee/);
  // A team, or anyone not signed in, gets Home -- the old row gave them nothing at all.
  assert.match(back(board(day)), /href="\/"/);
  assert.match(back(board(day)), /Back to Home/);
  // The pit floor shares the header, so it has the link too.
  assert.match(back(as("admin", "pits")), /href="\/admin"/);
});

test("the key names the statuses, the three markers and the divisions", () => {
  // Elementary School is listed only because a team is on the roster.
  const key = board({ ...day, teams: [...day.teams, team("7700", { division: "Elementary School" })] });
  for (const label of ["Requesting a judge", "Judges on the way", "Booked slot", "Not yet in the queue", "Fully Developed", "Developing", "Ungraded", "Elementary School"]) {
    assert.ok(key.includes(label), `the key is missing ${label}`);
  }
});

test("no motion: no pulse-waiting or animation anywhere, even for a slot that is due now, or offline", () => {
  const due = appState(
    [team("2742P"), team("1101")],
    [
      req("2742P", { status: "scheduled", kind: "slot", slot_start: new Date(NOW - 5 * 60_000).toISOString() }),
      req("1101", { status: "requested" }),
    ],
  );
  for (const markup of [board(due), board(day), board(due, { online: false }), board(due, { view: "pits" })]) {
    assert.doesNotMatch(markup, /pulse-waiting|animate|animation/);
  }
  assert.match(board(due), /bd-live--off|Live/);
  assert.match(board(due, { online: false }), /Reconnecting/);
});

test("a booked tile's reserve for its clock leaves the number its full phone size", () => {
  // Team 1157 booked for 9:20 PM. The reserve is a count of characters of the time's own font size
  // (--bd-tf: 15px on a phone), so it cannot outgrow the tile the way a 1920-wide pixel figure did.
  // Today in Bangkok, so the label is the clock alone (another day adds a weekday, which is longer).
  const slot = new Date(`${bangkokDay(new Date().toISOString())}T21:20:00+07:00`).toISOString();
  const markup = board(appState([team("1157")], [req("1157", { status: "scheduled", kind: "slot", slot_start: slot })]));
  const rc = Number(/--bd-rc:(\d+)/.exec(markup)?.[1]);
  assert.equal(rc, slotLabel(slot).length + 1);
  // A phone live tile spans two of four columns of a 343px page: 168px, less 20px padding and 2px border.
  const content = (343 - 3 * 6) / 4 * 2 + 6 - 22;
  const room = (content - rc * 0.55 * 15) / (4 * 0.62);
  assert.ok(room >= 22, `the number would shrink to ${room.toFixed(1)}px, below the 22px other live tiles keep on a phone`);
  // 5- and 6-character numbers beside the same clock stay legible too.
  assert.ok((content - rc * 0.55 * 15) / (6 * 0.62) >= 18);
});

test("a division with no teams is not in the By panel key; one with teams is", () => {
  const state = appState([team("1101")], []); // divisions: Elementary School, Middle School; the team is Middle
  const key = board(state).slice(board(state).indexOf('id="bd-key-t"')).split("</section>")[0];
  assert.ok(key.includes("Middle School"));
  assert.ok(!key.includes("Elementary School"), "an empty division is listed in the key");
});

test("a division with no teams on the plan is not in the pit floor key; one with teams is", () => {
  const state = appState([team("1101", { pit: "A1" }), team("2202", { pit: null, division: "Elementary School" })], []);
  const footer = board(state, { view: "pits" }).split('<footer class="bd-keyrow')[1];
  assert.ok(footer.includes("Middle School") && footer.includes("1 pit"));
  assert.ok(!footer.includes("Elementary School"), "a division with nobody on the plan is listed");
  assert.doesNotMatch(footer, /\b0 pits\b/);
});

test("a very long wait reserves as much room as it takes up beside an 8-character number", () => {
  const rcOf = (mins: number) => {
    const markup = board(appState([team("11223344")], [req("11223344", { requested_at: ago(mins) })]));
    const rc = Number(/--bd-rc:(\d+)/.exec(markup)?.[1]);
    const [, value, unit = ""] = /<div class="bd-r"><b[^>]*>(.*?)<\/b>(?: <span>(.*?)<\/span>)?<\/div>/.exec(markup)!;
    return { rc, value: value.replace("&lt;", "<"), unit };
  };
  // Phone: the value is 40px (28px for hours), the unit 18px after a 4px gap; the reserve counts in 40px characters.
  for (const mins of [31901, 23, 0]) {
    const { rc, value, unit } = rcOf(mins);
    // Archivo Bold digits and "h"/"m" measure about 0.62em each in Chrome.
    const drawn = value.length * 0.62 * (unit ? 40 : 28) + (unit ? 4 + unit.length * 0.62 * 18 : 0);
    assert.ok(rc * 0.55 * 40 >= drawn, `${value}${unit}: reserves ${rc * 22}px for ${drawn.toFixed(0)}px of text`);
  }
  assert.equal(rcOf(31901).value, "531h 41m");
  assert.ok(rcOf(23).rc <= 4, "a short wait reserves no more than it did");
});

test("By panel: the key strip comes first, teams sit under group labels, and Unassigned is the last column", () => {
  const markup = board({ ...day, teams: [...day.teams, team("3007", { panel_id: null })] });
  assert.ok(markup.indexOf('id="bd-key-t"') < markup.indexOf('class="bd-panel '), "the key is above the panels");
  assert.match(markup, /class="bd-keyrow/);
  assert.doesNotMatch(markup, /bd-side/);
  assert.ok(markup.indexOf("bd-pn-p1") < markup.indexOf("bd-pn-unassigned"));
  const labels = [...markup.matchAll(/<h3 class="bd-gl">([^<]*)/g)].map((m) => m[1].trim());
  assert.deepEqual(labels, ["In the queue", "Booked", "Not interviewed", "Finished", "Not interviewed"]);
});

test("Hide completed drops the Finished group, label and all", () => {
  assert.match(board(day), /Finished/);
  assert.doesNotMatch(board(day, { hideDone: true }), /Finished/);
});

test("only By panel is locked to the window; the pit floor stays free to grow", () => {
  assert.match(board(day), /<div class="board bd-fit">/);
  assert.match(board(day, { view: "pits" }), /<div class="board">/);
});

/* ---- a booked slot coming due (design/board-booked-soon) ------------------- */

// 11:23 in Bangkok, the clock the mock is drawn at.
const AT = Date.parse("2026-10-20T11:23:00+07:00");
const booked = (number: string, slot: string | null) => req(number, { status: "scheduled", kind: "slot", slot_start: slot, requested_at: "2026-10-20T08:00:00+07:00" });
const bangkok = (day: number, clock: string) => `2026-10-${day}T${clock}:00+07:00`;

/** Renders with the clock pinned; the tiles read it themselves. */
function boardAt(now: number, state: AppState, view: "queue" | "pits" = "queue") {
  mock.timers.enable({ apis: ["Date"], now });
  try {
    return board(state, { view });
  } finally {
    mock.timers.reset();
  }
}

const tileOf = (markup: string, number: string) =>
  [...markup.matchAll(/<li class="bd-tile[^>]*>.*?<\/li>/g)].map((m) => m[0]).find((li) => li.includes(`>${number}</span>`)) ?? "";

test("a booking within 10 minutes is an orange card with its countdown; a later one stays grey", () => {
  const state = appState(
    [team("1101"), team("2202"), team("3303"), team("4404"), team("5505")],
    [
      booked("1101", bangkok(20, "11:30")),
      booked("2202", bangkok(20, "12:40")),
      booked("3303", bangkok(20, "11:14")),
      booked("4404", bangkok(21, "11:23")),
      booked("5505", bangkok(19, "06:00")),
    ],
  );
  const markup = boardAt(AT, state);

  const soon = tileOf(markup, "1101");
  assert.match(soon, /^<li class="bd-tile bd-s-soon[ "]/);
  assert.doesNotMatch(soon, /bd-s-bk/);
  assert.equal(text(soon).includes("Booked in 7 min"), true, `a screen reader gets "Booked" and the countdown: ${text(soon)}`);
  assert.match(soon, /title="1101 · Team 1101 · Booked 11:30\sAM, in 7 min"/);

  assert.match(tileOf(markup, "3303"), /bd-s-soon/);
  assert.match(text(tileOf(markup, "3303")), /11:14\sAMBooked 9 min late/);
  assert.match(text(tileOf(markup, "5505")), /Mon 6:00\sAMBooked late/);

  for (const n of ["2202", "4404"]) {
    assert.match(tileOf(markup, n), /^<li class="bd-tile bd-s-bk"/, `${n} should stay grey`);
    assert.doesNotMatch(tileOf(markup, n), /min|late/);
  }
  assert.match(markup, /<p class="bd-wait bd-wait--none">Nobody waiting<\/p>/, "a due booking is not a team waiting");
});

test("a missing or unreadable slot time stays grey, last in the group", () => {
  const state = appState(
    [team("1101"), team("2202"), team("3303")],
    [booked("1101", null), booked("2202", "not a date"), booked("3303", bangkok(20, "11:30"))],
  );
  const markup = boardAt(AT, state);
  for (const n of ["1101", "2202"]) assert.match(tileOf(markup, n), /^<li class="bd-tile bd-s-bk"/);
  assert.ok(markup.indexOf(">3303</span>") < markup.indexOf(">1101</span>"));
});

// The interval that triggers the re-render needs a DOM to run; this checks that the
// clock alone, with the same state, is enough to change the tile.
test("the same state turns orange, counts down and goes late as time passes", () => {
  const state = appState([team("1101")], [booked("1101", bangkok(20, "11:30"))]);
  const at = (clock: string) => tileOf(boardAt(Date.parse(bangkok(20, clock)), state), "1101");
  assert.match(at("11:19"), /bd-s-bk/);
  assert.match(at("11:20"), /bd-s-soon.*in 10 min/);
  assert.match(at("11:30"), /bd-s-soon.*>now</);
  assert.match(at("11:39"), /bd-s-soon.*late/);
});

test("the Pit floor never wears the orange booking, even for one that is due", () => {
  const state = appState([team("1101", { pit: "A1" }), team("2202", { pit: null })], [booked("1101", bangkok(20, "11:14")), booked("2202", bangkok(20, "11:25"))]);
  const markup = boardAt(AT, state, "pits");
  assert.doesNotMatch(markup, /bd-s-soon|10 min or less|late/);
  assert.match(markup, /bd-pit bd-s-bk/);
});

test("both keys have the booked-soon entry, the top one after Requesting a judge", () => {
  const markup = board(day);
  assert.match(markup, /Requesting a judge<\/li><li class="bd-ki"><i class="bd-sw bd-s-soon" aria-hidden="true"><\/i>Booked, 10 min or less<\/li>/);
  const phoneKey = markup.split('<p class="bd-pkey">')[1].split("</p>")[0];
  assert.match(phoneKey, /bd-s-soon.*Booked, 10 min or less/);
});

/* ---- two rows from 13 panels (design/board-many-panels) --------------------- */

const panelsOf = (n: number): PublicPanel[] =>
  Array.from({ length: n }, (_, i) => ({ ...panel, id: `p${i + 1}`, name: `Panel ${i + 1}`, sort_order: i + 1 }));
const holder = (markup: string) => /<div class="bd-panels[^>]*>/.exec(markup)?.[0];

test("two rows: 12 panels or fewer are drawn as before; 13 or more carry bd-two and the column count", () => {
  for (const n of [9, 12]) assert.equal(holder(board(appState([team("1101")], [], panelsOf(n)))), '<div class="bd-panels">');
  for (const [n, cols] of [[13, 7], [19, 10]]) {
    assert.equal(holder(board(appState([team("1101")], [], panelsOf(n)))), `<div class="bd-panels bd-two" style="--bd-cols:${cols}">`);
  }
});

test("two rows: an Unassigned column counts as a panel", () => {
  const markup = board(appState([team("3007", { panel_id: null })], [], panelsOf(12)));
  assert.equal(holder(markup), '<div class="bd-panels bd-two" style="--bd-cols:7">');
});

test("two rows: at 19 panels the group order, Hide completed and the countdown are unchanged", () => {
  const state = appState(
    [team("1101"), team("2202"), team("3303"), team("4404")],
    [
      req("1101", { status: "requested" }),
      booked("2202", bangkok(20, "11:30")),
      req("4404", { status: "completed", finished_at: ago(30) }),
    ],
    panelsOf(19),
  );
  const first = (markup: string) => markup.split('aria-labelledby="bd-pn-p1"')[1].split("</section>")[0];
  const all = first(boardAt(AT, state));
  assert.deepEqual([...all.matchAll(/<h3 class="bd-gl">([^<]*)/g)].map((m) => m[1].trim()), ["In the queue", "Booked", "Not interviewed", "Finished"]);
  assert.match(tileOf(all, "2202"), /bd-s-soon.*in 7 min/);
  const hidden = first(board(state, { hideDone: true }));
  assert.doesNotMatch(hidden, /4404|Finished/);
  assert.match(hidden, /3 of 4 teams/);
});
