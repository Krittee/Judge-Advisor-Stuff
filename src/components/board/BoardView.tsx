"use client";

import Link from "next/link";
import { Fragment, useMemo, type CSSProperties, type ReactNode } from "react";
import { STATUS_META } from "@/lib/status";
import { PitMap, StatusSwatches } from "@/components/PitMap";
import { ThemeToggle } from "@/components/ThemeToggle";
import { slotLabel } from "@/components/ui";
import type { AppState, TeamCategoryView } from "@/lib/types";
import {
  backLinkFor,
  divisionClass,
  divisionsInUse,
  groupByPanel,
  markerKey,
  notebookMarker,
  panelColumns,
  plural,
  slotCountdown,
  statusClass,
  tileSections,
  waitParts,
  type Marker,
  type PanelGroup,
  type TileData,
} from "./boardLogic";
import { TileTime, trimmable, useMinutes, useTick } from "./TileTime";

/**
 * The Live board, drawn ("Panel columns, refined", design/board-redesign/; By
 * panel on one screen, design/board-one-screen/).
 *
 * Meant for a TV in the judges' room, read from about three metres, and for
 * a phone opened from the landing page. Everything it shows comes in as
 * props, so the page keeps the polling and this can be rendered to markup.
 * Styles are the `bd-*` ones under `.board` in globals.css.
 *
 * No motion anywhere: waiting stands out by fill, size and position, and a
 * booking coming due by its orange outline and countdown.
 */

export type BoardTab = "queue" | "pits";

export type BoardViewProps = {
  state: AppState;
  online: boolean;
  view: BoardTab;
  hideDone: boolean;
  onView: (view: BoardTab) => void;
  onHideDone: (hide: boolean) => void;
};

export function BoardView({ state, online, view, hideDone, onView, onHideDone }: BoardViewProps) {
  const groups = useMemo(
    () => groupByPanel(state.panels, state.teams, state.requests),
    [state.panels, state.teams, state.requests],
  );

  const waiting = state.requests.filter((r) => r.status === "requested").length;
  const active = state.requests.filter((r) => r.status === "interviewing").length;
  const done = state.requests.filter((r) => r.status === "completed").length;

  const back = backLinkFor(state.viewer.role);
  const cols = panelColumns(groups.length);

  return (
    // By panel is held to the window's height; the pit floor stays free to grow.
    <div className={`board${view === "queue" ? " bd-fit" : ""}`}>
      <header className="bd-hd">
        <div className="bd-hl">
          {/* The board opens in a new tab, so Back does nothing: say where to go. */}
          <Link href={back.href} className="bd-back" aria-label={`Back to ${back.label}`}>
            <span aria-hidden="true">←</span>
            {back.label}
          </Link>
          <div className="lp-brand bd-brand">
            <span className="lp-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M5 7h14M5 12h10M5 17h6" />
              </svg>
            </span>
            <span className="lp-brand-n">Judge Queue</span>
            <span className="lp-brand-s">VEX IQ · V5RC</span>
          </div>
          <h1 className="bd-title">Judging Board</h1>
        </div>

        {/* The one number the board exists to show: solid orange, the biggest
            thing on screen. At zero it goes quiet rather than reading "0". */}
        {waiting > 0 ? (
          <p className="bd-wait">
            <b>{waiting}</b>
            <span>waiting for a judge</span>
          </p>
        ) : (
          <p className="bd-wait bd-wait--none">Nobody waiting</p>
        )}

        <ul className="bd-tal">
          <li className="bd-t-int">
            <b>{active}</b>
            <span>in interview</span>
          </li>
          <li className="bd-t-done">
            <b>{done}</b>
            <span>complete</span>
          </li>
        </ul>

        {/* Whoever set the screen up. Small and muted: the room reads the tiles. */}
        <div className="bd-chrome">
          <div className="bd-crow">
            <div className="bd-seg" role="group" aria-label="Board view">
              {(
                [
                  ["queue", "By panel"],
                  ["pits", "Pit floor"],
                ] as [BoardTab, string][]
              ).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={view === id} onClick={() => onView(id)}>
                  {label}
                </button>
              ))}
            </div>
            <ThemeToggle />
          </div>
          <div className="bd-crow">
            <label className="bd-chk">
              <input type="checkbox" checked={hideDone} onChange={(e) => onHideDone(e.target.checked)} />
              Hide completed
            </label>
            <LiveDot online={online} />
            <button type="button" className="bd-fs" onClick={() => document.documentElement.requestFullscreen?.()}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
              Fullscreen
            </button>
          </div>
        </div>
      </header>

      <main className="bd-main">
        {view === "pits" ? (
          <PitMap state={state} hideDone={hideDone} />
        ) : (
          <>
            <ColourKey categories={state.categories} divisions={state.divisions} used={divisionsInUse(state.divisions, state.teams)} />
            {/* Unassigned, when there is one, comes last out of groupByPanel: the last column. */}
            <div className={`bd-panels${cols ? " bd-two" : ""}`} style={cols ? ({ "--bd-cols": cols } as CSSProperties) : undefined}>
              {groups.map((g) => (
                <PanelCard key={g.panel?.id ?? "unassigned"} group={g} hideDone={hideDone} state={state} />
              ))}
            </div>
            <p className="bd-pkey">
              <StatusSwatches />
              <span className="bd-ki">
                <i className="bd-sw bd-s-soon" aria-hidden="true" />
                Booked, 10 min or less
              </span>
            </p>
          </>
        )}

        {!state.teams.length ? (
          <p className="bd-none">No teams imported yet. Sign in as Judge Advisor to add them.</p>
        ) : null}
      </main>
    </div>
  );
}

/** The connection dot. Static: ConnectionDot's offline state pulses, and the board does not move. */
function LiveDot({ online }: { online: boolean }) {
  return (
    <span className={`bd-live${online ? "" : " bd-live--off"}`} title={online ? "Live" : "Reconnecting…"}>
      <span className="bd-ld" aria-hidden="true" />
      {online ? "Live" : "Reconnecting"}
    </span>
  );
}

function PanelCard({ group, hideDone, state }: { group: PanelGroup; hideDone: boolean; state: AppState }) {
  const { panel, teams } = group;
  const shown = teams.filter((t) => !hideDone || t.status !== "completed");
  const id = `bd-pn-${panel?.id ?? "unassigned"}`;

  return (
    <section
      className={`bd-panel ${panel ? divisionClass(panel.division, state.divisions) : ""}`}
      aria-labelledby={id}
    >
      <header>
        <div className="bd-pr">
          <h2 id={id} title={panel?.name}>
            {panel?.name ?? "Unassigned"}
          </h2>
          {panel ? (
            <span className="bd-pd" title={panel.division}>
              <i className="bd-dvs" aria-hidden="true" />
              {panel.division}
            </span>
          ) : null}
          <span className="bd-pcount">
            {shown.length < teams.length ? `${shown.length} of ${plural(teams.length, "team")}` : plural(teams.length, "team")}
          </span>
        </div>
        {/* Always say who is judging, even when nobody has been named yet: a
            blank line reads as "no panel here" rather than "nobody filled this in". */}
        <p className="bd-pj">
          {!panel ? (
            "No panel yet"
          ) : panel.judges.length ? (
            // One line each on a wide screen; the separator is for a phone's single line.
            panel.judges.map((judge, i) => (
              <Fragment key={i}>
                {i ? <span className="bd-sep"> · </span> : null}
                <span className="bd-j" title={judge}>
                  {judge}
                </span>
              </Fragment>
            ))
          ) : (
            <span className="bd-na">NA</span>
          )}
        </p>
      </header>

      <div className="bd-col">
        {tileSections(shown).map((section) => {
          const firstQuiet = section.tiles.findIndex(isQuiet);
          return (
            <div key={section.label} className="bd-grp">
              <h3 className="bd-gl">
                {section.label} <b>{section.tiles.length}</b>
              </h3>
              <ul className="bd-g2">
                {section.tiles.map((tile, i) => (
                  <TileView key={tile.team.id} tile={tile} categories={state.categories} first={i === firstQuiet} />
                ))}
              </ul>
            </div>
          );
        })}
        {!teams.length ? <p className="bd-pnone">No teams</p> : null}
      </div>
    </section>
  );
}

/** Not yet and complete: rows on a wide screen, number-only chips on a phone. */
const isQuiet = (t: TileData) => t.status === null || t.status === "completed";

/* How many characters of the time's own font size sit beside the number (the
   gap included), so the number can shrink to fit instead of clipping. Elapsed
   is read at render time, so assume its longest ("1h 15m"). */
const ELAPSED_CHARS = 7;

function TileView({ tile, categories, first }: { tile: TileData; categories: TeamCategoryView[]; first: boolean }) {
  const { team, status } = tile;
  const meta = status ? STATUS_META[status] : null;
  const big = status === "requested";
  const quiet = isQuiet(tile);

  // --num-len drives the fit-to-tile shrink of .bd-n (globals.css): a plain
  // size reads a 4-digit number fine but clips a longer one (a real
  // 6-character number was cut to its first five).
  const reserve = tile.since && status && status !== "completed" ? ELAPSED_CHARS : 0;
  const style = { "--num-len": team.number.length, "--bd-rc": reserve } as CSSProperties;
  // The row shows only the number and time: the rest is here on hover.
  const title = `${team.number} · ${team.name} · ${meta ? meta.short : "Not yet"}`;

  const category = categories.find((c) => c.id === team.category);
  const name = (
    <span className="bd-nm">
      {category ? <MarkerDot marker={notebookMarker(category.id, categories)} label={category.label} /> : null}
      <span className="bd-nt" title={team.name}>
        {team.name}
      </span>
    </span>
  );

  const cls = `bd-tile ${statusClass(status)}${big ? " bd-tile--big" : ""}${quiet ? " bd-tile--q" : ""}${
    first ? " bd-tile--q1" : ""
  }`;

  if (big) {
    return (
      <RequestCard tile={tile} className={cls} title={title}>
        <span className="bd-st">{STATUS_META.requested.label}</span>
        {name}
      </RequestCard>
    );
  }

  const row = { tile, className: cls, style, title, word: meta ? meta.short : "Not yet", name };
  return status === "scheduled" ? <BookedTile {...row} /> : <RowTile {...row} />;
}

type RowProps = {
  tile: TileData;
  className: string;
  style: CSSProperties;
  title: string;
  word: string;
  name: ReactNode;
  now?: number;
  countdown?: string | null;
};

/** A tile that is not waiting for a judge: number, time, status word, name. */
function RowTile({ tile, className, style, title, word, name, now, countdown }: RowProps) {
  const late = countdown?.endsWith(" late");
  return (
    <li className={className} style={style} title={title}>
      <div className="bd-tr">
        {/* The box a row's number shrinks to; not there at all on a phone. */}
        <span className="bd-nbx">
          <span className="bd-n">{tile.team.number}</span>
        </span>
        <TileTime tile={tile} className="bd-tt" now={now} />
      </div>
      <div className="bd-st">
        {countdown ? (
          <>
            <span className="bd-vh">{word} </span>
            {/* A narrow column reads "in 7m" and "9m late". */}
            {trimmable(late ? countdown.slice(0, -5) : countdown)}
            {late ? " late" : null}
          </>
        ) : (
          word
        )}
      </div>
      {name}
    </li>
  );
}

/**
 * A held booking, which turns into an orange card as its slot comes up. It
 * reads the clock itself, once a render, so its colour, text and reserve agree.
 */
function BookedTile(row: RowProps) {
  useTick();
  const now = Date.now();
  const { slotStart, since } = row.tile;
  const time = slotStart ? slotLabel(slotStart, now) : null;
  const countdown = slotCountdown(slotStart, now);
  const style = { ...row.style, "--bd-rc": time ? time.length + 1 : since ? ELAPSED_CHARS : 0 } as CSSProperties;

  return (
    <RowTile
      {...row}
      now={now}
      countdown={countdown}
      className={countdown ? row.className.replace("bd-s-bk", "bd-s-soon") : row.className}
      style={style}
      title={countdown ? `${row.title} ${time}, ${countdown}` : row.title}
    />
  );
}

/**
 * A team that needs a judge now, with the wait at the size of the thing it is
 * about. It reads the clock itself, so the wait it draws and the room reserved
 * for it always agree.
 */
function RequestCard({
  tile,
  className,
  title,
  children,
}: {
  tile: TileData;
  className: string;
  title: string;
  children: ReactNode;
}) {
  const mins = useMinutes(tile.since);
  const wait = mins === null ? null : waitParts(mins);
  // In characters of the wait's big size: hours are set at 0.7 of it but are mostly wide glyphs, "min" at 0.45.
  const reserve = !wait
    ? 0
    : Math.ceil(wait.unit ? wait.value.length + 0.2 + wait.unit.length * 0.45 : wait.value.length * 0.8);
  const style = { "--num-len": tile.team.number.length, "--bd-rc": reserve } as CSSProperties;

  return (
    <li className={className} style={style} title={title}>
      <div className="bd-l">
        <span className="bd-n">{tile.team.number}</span>
        {children}
      </div>
      {wait ? (
        <div className="bd-r">
          <b className={wait.unit ? undefined : "bd-long"} suppressHydrationWarning>
            {wait.value}
          </b>
          {wait.unit ? (
            <>
              {" "}
              <span suppressHydrationWarning>{wait.unit}</span>
            </>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** Filled, half or hollow, in the ink colour: no hue, so it never competes with status. */
function MarkerDot({ marker, label }: { marker: Marker; label: string }) {
  const shape = marker === "full" ? "f" : marker === "half" ? "d" : "u";
  return <span className={`bd-nb bd-nb--${shape}`} role="img" aria-label={label} />;
}

/** `divisions` is the whole config list (a division's colour is its position in it); `used` is what gets listed. */
function ColourKey({ categories, divisions, used }: { categories: TeamCategoryView[]; divisions: string[]; used: string[] }) {
  const statuses: [string, string][] = [
    ["bd-s-req", "Requesting a judge"],
    ["bd-s-soon", "Booked, 10 min or less"],
    ["bd-s-en", "Judges on the way"],
    ["bd-s-int", "Interviewing"],
    ["bd-s-bk", "Booked slot"],
    ["bd-s-done", "Complete"],
    ["bd-s-none", "Not yet in the queue"],
  ];
  return (
    <section className="bd-keyrow bd-keyrow--top" aria-labelledby="bd-key-t">
      <h2 id="bd-key-t">What the colours mean</h2>
      <ul>
        {statuses.map(([cls, label]) => (
          <li key={cls} className="bd-ki">
            <i className={`bd-sw ${cls}`} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
      <ul>
        {markerKey(categories).map((c) => (
          <li key={c.id} className="bd-ki">
            <i className={`bd-nb bd-nb--${c.marker === "full" ? "f" : c.marker === "half" ? "d" : "u"}`} aria-hidden="true" />
            {c.label}
          </li>
        ))}
      </ul>
      {used.length ? (
        <ul>
          {used.map((d) => (
            <li key={d} className={`bd-ki ${divisionClass(d, divisions)}`}>
              <i className="bd-rg" aria-hidden="true" />
              {d}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
