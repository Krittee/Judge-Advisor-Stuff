import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

import {
  boardOrder,
  divisionClass,
  divisionsInUse,
  groupByPanel,
  markerKey,
  notebookMarker,
  waitParts,
  backLinkFor,
  tileSections,
  slotCountdown,
  panelColumns,
} from "../src/components/board/boardLogic";

/* The Live board's decisions, apart from how it is drawn: the tile order, the
   notebook marker, the wait text, and the palette the tiles wear (AA in both
   themes). The drawing itself is board.runtime.test.tsx. */

const tile = (number, status = null, over = {}) => ({
  team: { id: `t-${number}`, number },
  status,
  since: null,
  slotStart: null,
  requestedAt: null,
  ...over,
});
const order = (tiles) => [...tiles].sort(boardOrder).map((t) => t.team.number);

test("the board's order: requesting, on the way, interviewing, booked, not yet, complete", () => {
  const tiles = [
    tile("1", "completed"),
    tile("2"),
    tile("3", "scheduled", { slotStart: "2099-01-01T10:00:00Z" }),
    tile("4", "interviewing"),
    tile("5", "acknowledged"),
    tile("6", "requested", { requestedAt: "2099-01-01T09:00:00Z" }),
  ];
  assert.deepEqual(order(tiles), ["6", "5", "4", "3", "2", "1"]);
});

test("requesting: the longest wait (oldest requested_at) first, whatever the numbers say", () => {
  const tiles = [
    tile("100", "requested", { requestedAt: "2099-01-01T09:05:00Z" }),
    tile("900", "requested", { requestedAt: "2099-01-01T09:00:00Z" }),
    tile("500", "requested", { requestedAt: "2099-01-01T09:02:00Z" }),
  ];
  assert.deepEqual(order(tiles), ["900", "500", "100"]);
});

test("booked: by slot time, not by number", () => {
  const tiles = [
    tile("1", "scheduled", { slotStart: "2099-01-01T12:20:00Z" }),
    tile("2", "scheduled", { slotStart: "2099-01-01T11:50:00Z" }),
    tile("3", "scheduled", { slotStart: "2099-01-01T12:00:00Z" }),
  ];
  assert.deepEqual(order(tiles), ["2", "3", "1"]);
});

test("team number breaks every tie, and 9882K comes right after 9882", () => {
  assert.deepEqual(order([tile("20"), tile("100"), tile("9882K"), tile("9882")]), ["20", "100", "9882", "9882K"]);
  assert.deepEqual(order([tile("30", "completed"), tile("4", "completed")]), ["4", "30"]);
  assert.deepEqual(
    order([tile("30", "interviewing"), tile("4", "interviewing")]),
    ["4", "30"],
  );
  // Same wait to the instant: the number decides.
  const same = "2099-01-01T09:00:00Z";
  assert.deepEqual(
    order([tile("8", "requested", { requestedAt: same }), tile("7", "requested", { requestedAt: same })]),
    ["7", "8"],
  );
});

test("a request with no readable time sorts after the dated ones, not first", () => {
  const tiles = [tile("1", "requested"), tile("2", "requested", { requestedAt: "2099-01-01T09:00:00Z" })];
  assert.deepEqual(order(tiles), ["2", "1"]);
});

test("tileSections: In the queue, Booked, Not interviewed, Finished, in the board's order", () => {
  const tiles = [
    tile("1", "completed"),
    tile("2"),
    tile("3", "scheduled", { slotStart: "2099-01-01T11:00:00Z" }),
    tile("4", "interviewing"),
    tile("5", "acknowledged"),
    tile("6", "requested", { requestedAt: "2099-01-01T09:05:00Z" }),
    tile("7", "requested", { requestedAt: "2099-01-01T09:00:00Z" }),
    tile("8", "scheduled", { slotStart: "2099-01-01T10:00:00Z" }),
  ].sort(boardOrder);
  assert.deepEqual(tileSections(tiles).map((s) => [s.label, s.tiles.map((t) => t.team.number)]), [
    ["In the queue", ["7", "6", "5", "4"]],
    ["Booked", ["8", "3"]],
    ["Not interviewed", ["2"]],
    ["Finished", ["1"]],
  ]);
});

test("tileSections: an empty group is left out, and a cancelled request is Not interviewed", () => {
  const [group] = groupByPanel(
    [{ id: "p1" }],
    [{ id: "a", number: "1", panel_id: "p1" }],
    [{ team_id: "a", status: "cancelled", requested_at: "2099-01-01T09:00:00Z" }],
  );
  assert.deepEqual(tileSections(group.teams).map((s) => s.label), ["Not interviewed"]);
  assert.deepEqual(tileSections([]), []);
});

test("tileSections: no booking, no Booked group; a booked team is not in Not interviewed", () => {
  assert.deepEqual(tileSections([tile("1", "interviewing"), tile("2")]).map((s) => s.label), ["In the queue", "Not interviewed"]);
  assert.deepEqual(tileSections([tile("1", "scheduled")]).map((s) => s.label), ["Booked"]);
});

/* ---- the countdown on a booked tile -------------------------------------------- */

// 11:30 in Bangkok, and `left` minutes before it (negative: after).
const SLOT = "2026-10-20T11:30:00+07:00";
const before = (left) => Date.parse(SLOT) - left * 60_000;

test("slotCountdown: quiet until exactly 10 minutes before, minutes to go round up", () => {
  assert.equal(slotCountdown(SLOT, before(11)), null);
  assert.equal(slotCountdown(SLOT, before(10) - 1000), null, "10:01 left");
  assert.equal(slotCountdown(SLOT, before(10)), "in 10 min");
  assert.equal(slotCountdown(SLOT, before(7)), "in 7 min");
  assert.equal(slotCountdown(SLOT, before(6) - 1000), "in 7 min");
  assert.equal(slotCountdown(SLOT, before(0) - 1000), "in 1 min");
});

test("slotCountdown: 'now' for the first minute, then minutes late rounded down", () => {
  assert.equal(slotCountdown(SLOT, before(0)), "now");
  assert.equal(slotCountdown(SLOT, before(0) + 59_000), "now");
  assert.equal(slotCountdown(SLOT, before(-1)), "1 min late");
  assert.equal(slotCountdown(SLOT, before(-9) + 59_000), "9 min late");
  assert.equal(slotCountdown(SLOT, before(-65)), "1h 5m late");
});

test("slotCountdown: the whole date counts, not the clock; an earlier day is just 'late'", () => {
  assert.equal(slotCountdown("2026-10-21T11:30:00+07:00", before(7)), null, "tomorrow, same clock time");
  assert.equal(slotCountdown("2026-10-19T11:30:00+07:00", before(7)), "late");
  assert.equal(slotCountdown("2026-10-20T23:59:00+07:00", Date.parse("2026-10-21T00:01:00+07:00")), "late");
  assert.equal(slotCountdown("2026-10-21T00:03:00+07:00", Date.parse("2026-10-20T23:58:00+07:00")), "in 5 min", "across midnight");
});

test("slotCountdown: no time, or one that is not a time, says nothing", () => {
  assert.equal(slotCountdown(null, before(0)), null);
  assert.equal(slotCountdown("not a date", before(0)), null);
});

test("groupByPanel: every team once, the best request wins, Unassigned last, cancelled counts as none", () => {
  const panels = [{ id: "p1", name: "Panel 1" }];
  const teams = [
    { id: "a", number: "1", panel_id: "p1" },
    { id: "b", number: "2", panel_id: "p1" },
    { id: "c", number: "3", panel_id: null },
  ];
  const req = (team_id, status) => ({ id: `${team_id}-${status}`, team_id, status, requested_at: "2099-01-01T09:00:00Z" });
  const groups = groupByPanel(panels, teams, [req("a", "completed"), req("a", "requested"), req("b", "cancelled")]);
  assert.equal(groups.length, 2);
  assert.equal(groups[1].panel, null, "teams with no panel go to a trailing Unassigned group");
  assert.deepEqual(groups[0].teams.map((t) => [t.team.number, t.status]), [["1", "requested"], ["2", null]]);
});

test("notebook marker: the three known ids by meaning, wherever the config lists them", () => {
  // Listed with developing first: position alone would draw it filled.
  const cats = [{ id: "developing" }, { id: "fully-developed" }, { id: "ungraded" }];
  assert.equal(notebookMarker("fully-developed", cats), "full");
  assert.equal(notebookMarker("developing", cats), "half");
  assert.equal(notebookMarker("ungraded", cats), "hollow");
});

test("notebook marker: any other id falls back to config order (filled, half, hollow)", () => {
  const cats = [{ id: "gold" }, { id: "silver" }, { id: "bronze" }, { id: "extra" }];
  assert.equal(notebookMarker("gold", cats), "full");
  assert.equal(notebookMarker("silver", cats), "half");
  assert.equal(notebookMarker("bronze", cats), "hollow");
  assert.equal(notebookMarker("extra", cats), "hollow");
  assert.equal(notebookMarker("not-in-config", cats), "hollow");
});

test("the colour key lists the markers in shape order", () => {
  const cats = [{ id: "developing", label: "Developing" }, { id: "fully-developed", label: "Fully Developed" }, { id: "ungraded", label: "Ungraded" }];
  assert.deepEqual(markerKey(cats).map((c) => [c.label, c.marker]), [
    ["Fully Developed", "full"],
    ["Developing", "half"],
    ["Ungraded", "hollow"],
  ]);
});

test("the wait on a requesting tile", () => {
  assert.deepEqual(waitParts(11), { value: "11", unit: "min" });
  assert.deepEqual(waitParts(0), { value: "<1", unit: "min" });
  assert.deepEqual(waitParts(60), { value: "1h", unit: "" });
  assert.deepEqual(waitParts(65), { value: "1h 5m", unit: "" });
});

test("a division wears its --cat-* token by position, cycling after four", () => {
  const d = ["A", "B", "C", "D", "E"];
  assert.deepEqual(d.map((x) => divisionClass(x, d)), ["bd-dv-1", "bd-dv-2", "bd-dv-3", "bd-dv-4", "bd-dv-1"]);
});

/* ---- the palette the tiles wear (AA on every fill, both themes) ------------------- */

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

/** OKLCH -> linear sRGB -> WCAG relative luminance. */
function luminance([L, C, H]) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  const [r, g, bl] = lin.map((v) => Math.min(1, Math.max(0, v)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
const contrast = (x, y) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};
const toLinear = ([L, C, H]) => {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
};
const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.abs(v) ** (1 / 2.4) - 0.055);
const decode = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function fromLinear([r, g, bl]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * bl);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * bl);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * bl);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}
/** color-mix(in srgb, a pct%, b), back as an oklch triple: what the browser computes for the complete tint. */
function mix(a, b, pct) {
  const t = pct / 100;
  const la = toLinear(a).map((v) => encode(Math.min(1, Math.max(0, v))));
  const lb = toLinear(b).map((v) => encode(Math.min(1, Math.max(0, v))));
  return fromLinear(la.map((v, i) => decode(v * t + lb[i] * (1 - t))));
}
const hueGap = (x, y) => Math.abs(((x - y + 540) % 360) - 180);

function ruleBody(open) {
  const at = css.search(open);
  assert.notEqual(at, -1, `${open} not found`);
  return css.slice(at, css.indexOf("\n}", at));
}
function token(body, name) {
  const m = new RegExp(`--${name}:\\s*oklch\\(\\s*([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s*\\)`).exec(body);
  assert.ok(m, `--${name} is not an oklch() in that block`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

test("the contrast maths knows black from white", () => {
  assert.ok(Math.abs(contrast([0, 0, 0], [1, 0, 0]) - 21) < 0.01);
});

for (const theme of ["dark", "light"]) {
  test(`${theme}: every text and fill pair on the board clears AA 4.5:1`, () => {
    const app = ruleBody(theme === "dark" ? /^:root,\n:root\[data-theme="dark"\] \{/m : /^:root\[data-theme="light"\] \{/m);
    const page = ruleBody(theme === "dark" ? /^\.board \{/m : /^:root\[data-theme="light"\] \.board \{/m);
    const t = (n) => token(app, n);
    const bookedInk = token(page, "bd-booked-ink");
    const doneTint = mix(t("done"), t("surface"), 22);
    const soonTint = mix(t("waiting"), t("surface"), 24);

    const pairs = {
      "booked-soon tile": [soonTint, t("ink")],
      "requesting tile": [t("waiting"), t("waiting-ink")],
      "on the way tile": [t("enroute"), t("enroute-ink")],
      "interviewing tile": [t("active"), t("active-ink")],
      "booked tile": [t("booked-quiet"), bookedInk],
      "complete tile ink": [doneTint, t("ink")],
      "complete tile name": [doneTint, t("ink-muted")],
      "not-yet tile ink": [t("canvas"), t("ink")],
      "not-yet tile name": [t("canvas"), t("ink-subtle")],
      "waiting block": [t("waiting"), t("waiting-ink")],
      "interview tally on the page": [t("canvas"), t("active-quiet")],
      "complete tally on the page": [t("canvas"), t("done-quiet")],
      "tally label on the page": [t("canvas"), t("ink-subtle")],
      "panel meta on the card": [t("surface"), t("ink-subtle")],
      "Nobody waiting pill": [t("surface"), t("ink-subtle")],
      "selected toggle": [t("accent"), t("accent-ink")],
      "pit code on a complete pit": [doneTint, t("ink-muted")],
    };
    for (const [name, [fill, ink]] of Object.entries(pairs)) {
      const ratio = contrast(fill, ink);
      assert.ok(ratio >= 4.5, `${theme}: ${name} is ${ratio.toFixed(2)}:1`);
    }
  });
}

for (const theme of ["dark", "light"]) {
  test(`${theme}: the complete tint stays green (hue within 20 degrees of --done)`, () => {
    const app = ruleBody(theme === "dark" ? /^:root,\n:root\[data-theme="dark"\] \{/m : /^:root\[data-theme="light"\] \{/m);
    const done = token(app, "done");
    const tint = mix(done, token(app, "surface"), 22);
    assert.ok(hueGap(tint[2], done[2]) <= 20, `${theme}: the tint's hue is ${tint[2].toFixed(0)}, --done's is ${done[2]}`);
    // Guard the guard: the oklch mix this replaced lands near 241 and must be caught.
    assert.ok(hueGap(241, done[2]) > 20);
  });
}

test("each status class pairs the fill and the ink the test above measures", () => {
  const pairs = {
    req: ["waiting", "waiting-ink"],
    en: ["enroute", "enroute-ink"],
    int: ["active", "active-ink"],
    bk: ["booked-quiet", "bd-booked-ink"],
  };
  for (const [cls, [fill, ink]] of Object.entries(pairs)) {
    assert.ok(
      css.includes(`.board .bd-s-${cls} { --c: var(--${fill}); --ci: var(--${ink}); }`),
      `.bd-s-${cls} no longer uses --${fill} with --${ink}`,
    );
  }
  assert.ok(css.includes("--bd-done-tint: color-mix(in srgb, var(--done) 22%, var(--surface));"));
  assert.ok(css.includes("--bd-soon-tint: color-mix(in srgb, var(--waiting) 24%, var(--surface));"));
  assert.ok(css.includes(".board .bd-s-soon { border: 2px solid var(--waiting); background: var(--bd-soon-tint); color: var(--ink); }"));
});

/* ---- the stylesheet --------------------------------------------------------------- */

const blockStart = css.lastIndexOf("/*", css.indexOf('The board ("Panel columns, refined"'));
const block = css.slice(blockStart, css.lastIndexOf("/*", css.indexOf(" * Controls\n")));
const bare = block.replace(/\/\*[\s\S]*?\*\//g, "");

test("the board's CSS is all .board / bd-* (plus the toggle it hosts)", () => {
  assert.ok(block.length > 5000, "the board block was not found");
  const classes = new Set([...bare.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]));
  const stray = [...classes].filter((c) => !/^(bd-|board$|theme-toggle$)/.test(c));
  assert.deepEqual(stray, [], "every class in the block is the page's own");
});

test("the old unscoped .board-* rules are gone", () => {
  assert.doesNotMatch(css, /\.board-(number|tile|name|meta|heading)/);
});

test("the board has no motion: no keyframes, no animation, transitions off under reduced motion", () => {
  assert.doesNotMatch(bare, /@keyframes|animation/);
  assert.match(bare, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.board \*, \.board \*::before, \.board \*::after \{ transition: none !important; \}/);
});

test("pulse-waiting is kept for the pages that still use it", () => {
  assert.match(css, /\.pulse-waiting\s*\{\s*animation: waiting-pulse/);
});

test("a long team number still fits its tile: --num-len drives the size inside a container", () => {
  assert.match(bare, /\.bd-tile \{[^}]*container-type: inline-size/);
  assert.match(bare, /var\(--num-len, 5\)/);
  assert.match(bare, /100cqw/);
});

test("pit floor: the tile column is capped, so a tile cannot grow over the next column", () => {
  assert.match(bare, /\.bd-fg \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
});

test("pit floor: a narrow column stacks the tile, status on its own line, phones included", () => {
  const narrow = /@container \(max-width: max\(430px, 22\.4vw\)\) \{[^@]*?\n\}/.exec(bare)?.[0] ?? "";
  assert.match(narrow, /\.bd-pit:not\(\.bd-pit--shared\) \{[^}]*flex-wrap: wrap/);
  assert.match(narrow, /\.bd-ps \{[^}]*flex: 0 0 100%/);
  const phone = bare.slice(bare.indexOf("@media (max-width: 767px)"));
  assert.doesNotMatch(phone, /\.bd-(pit|pcode|pnum|ps)(?![\w-])/);
});

test("pit floor: still one row, however narrow", () => {
  assert.match(bare, /\.bd-floor \{[^}]*grid-auto-flow: column/);
  for (const [, body] of bare.matchAll(/\.bd-floor \{([^}]*)\}/g)) {
    assert.doesNotMatch(body, /grid-template-columns|grid-auto-flow: (?!column)|flex-wrap/);
  }
});

test("pit floor: a shared pit sets its whole border, since it has no division colour to inherit one from", () => {
  assert.match(bare, /\.board \.bd-pit\.bd-pit--shared \{ border: 3px solid var\(--caution\); \}/);
});

test("the tiles never shrink below the mock's sizes on a laptop: the unit only scales up", () => {
  assert.match(bare, /--bd-u: max\(1px, calc\(100vw \/ 1920\)\)/);
});

test("zoom: the two sizes grow with the window only on a screen that is really larger", () => {
  const larger = /@media \(min-width: 1921px\) and \(min-resolution: 1dppx\) \{[^@]*?\n\}/.exec(bare)?.[0] ?? "";
  assert.match(larger, /--bd-u: max\(1px, calc\(100vw \/ 1920\)\)/);
  assert.match(larger, /--bd-h: max\(0\.7px, calc\(100vw \/ 1920\)\)/);
  const rest = bare.replace(larger, "");
  assert.match(rest, /--bd-u: 1px;/);
  assert.match(rest, /--bd-h: clamp\(0\.7px, calc\(100vw \/ 1920\), 1px\);/);
  assert.doesNotMatch(rest, /--bd-[uh]: max\([^;]*100vw/);
});

test("768px and up: the wait on a requesting card is on its own line under the number", () => {
  const at = bare.indexOf("@media screen and (min-width: 768px)");
  assert.notEqual(at, -1, "no 768px block");
  const wide = bare.slice(at, bare.indexOf("@media (max-width: 1199px)"));
  assert.match(wide, /\.bd-tile--big \{[^}]*flex-direction: column/);
  assert.match(wide, /\.bd-l \{ display: contents; \}/);
  assert.match(wide, /\.bd-r \{[^}]*order: 2/);
});

test("the waiting block keeps its padding: its own rules outrank `.board p`", () => {
  // `.board p { padding: 0 }` is a class and a type, so a lone class loses to it. --none's rules
  // need the same two classes, or the base rule would beat its padding, background and size.
  const own = [...bare.matchAll(/^ *([^{}\n]*\.bd-wait(?:--none)?) \{/gm)].map((m) => m[1]);
  assert.equal(own.length, 4, "base and below-1200px, each with its --none");
  for (const selector of own) assert.match(selector, /^\.board \.bd-wait(--none)?$/);
});

test("phone: the toggle, Hide completed and the way back are at least 44px tall; only Fullscreen goes", () => {
  const phone = bare.slice(bare.indexOf("@media (max-width: 767px)"));
  assert.match(phone, /\.bd-fs \{ display: none; \}/);
  assert.doesNotMatch(phone, /\.bd-back[^{]*\{[^}]*display: none/, "the way back stays on a phone");
  assert.doesNotMatch(bare, /bd-links/);
  const stacked = bare.slice(bare.indexOf("@media (max-width: 1199px)"), bare.indexOf("@media (max-width: 767px)"));
  assert.match(stacked, /\.bd-back \{[^}]*min-height: 44px/);
  assert.match(stacked, /\.theme-toggle \{[^}]*width: 44px; height: 44px/);
  assert.match(stacked, /\.bd-chk \{[^}]*min-height: 44px/);
});

test("phone: panels stretch to the full width, and the brand row is out-ranked off the header", () => {
  const phone = bare.slice(bare.indexOf("@media (max-width: 767px)"));
  assert.match(phone, /\.bd-panels \{[^}]*align-items: stretch/);
  const stacked = bare.slice(bare.indexOf("@media (max-width: 1199px)"), bare.indexOf("@media (max-width: 767px)"));
  assert.match(stacked, /\.bd-panels \{[^}]*width: 100%/);
  // .lp-brand (the landing's, later in the file) sets display:flex at the same specificity.
  assert.match(stacked, /\.board \.bd-brand \{ display: none; \}/);
});

test("the number's reserve is in characters of the neighbour's own font size, which a phone sets", () => {
  assert.match(bare, /var\(--bd-rc, 0\) \* 0\.55 \* var\(--bd-tf\)/);
  const phone = bare.slice(bare.indexOf("@media (max-width: 767px)"));
  assert.match(phone, /\.bd-tile \{ --bd-nom: 22px; --bd-tf: 15px;/);
  assert.match(phone, /\.bd-tt \{ font-size: 15px;/, "--bd-tf must match the phone time size");
  assert.match(phone, /\.bd-tile--big \{ --bd-nom: 32px; --bd-tf: 40px;/);
});

test("the keys list only divisions that have teams, in config order", () => {
  const divisions = ["Elementary School", "Middle School", "High School", "Blended"];
  const teams = [{ division: "Middle School" }, { division: "Elementary School" }, { division: "Middle School" }];
  assert.deepEqual(divisionsInUse(divisions, teams), ["Elementary School", "Middle School"]);
  assert.deepEqual(divisionsInUse(divisions, []), []);
  // A division's colour still comes from its place in the whole list.
  assert.equal(divisionClass("Middle School", divisions), "bd-dv-2");
});

test("the way back: each role's own screen, anyone else Home", () => {
  assert.deepEqual(backLinkFor("admin"), { href: "/admin", label: "Judge Advisor" });
  assert.deepEqual(backLinkFor("queuer"), { href: "/queue", label: "Queue desk" });
  assert.deepEqual(backLinkFor("judge"), { href: "/judge", label: "My panel" });
  assert.deepEqual(backLinkFor("referee"), { href: "/referee", label: "Referee" });
  assert.deepEqual(backLinkFor("team"), { href: "/", label: "Home" });
  assert.deepEqual(backLinkFor("public"), { href: "/", label: "Home" });
});

test("two rows from 13 panels: the columns are half the count, rounded up", () => {
  for (const [count, columns] of [[0, null], [9, null], [12, null], [13, 7], [19, 10], [24, 12]]) {
    assert.equal(panelColumns(count), columns, `${count} panels`);
  }
});

test("two rows: every .bd-two rule is inside a min-width 1200px query, so tablet and phone cannot be reached", () => {
  // Cut out each such @media block by matching braces; no .bd-two may be left over.
  let rest = bare;
  const opener = /@media \(min-width: 1200px\)[^{]*\{/;
  let inside = "";
  for (let m = opener.exec(rest); m; m = opener.exec(rest)) {
    let depth = 1;
    let i = m.index + m[0].length;
    for (; depth; i++) depth += rest[i] === "{" ? 1 : rest[i] === "}" ? -1 : 0;
    // Every query in the list must carry the 1200px floor: a bare comma branch would reach a phone.
    const branches = m[0].slice("@media ".length, -1).split(",");
    for (const b of branches) assert.match(b, /\(min-width: 1200px\)/);
    inside += rest.slice(m.index, i);
    rest = rest.slice(0, m.index) + rest.slice(i);
  }
  assert.match(inside, /\.bd-panels\.bd-two \{[^}]*repeat\(var\(--bd-cols\), minmax\(100px, 1fr\)\)/);
  assert.doesNotMatch(rest, /bd-two/);
});
