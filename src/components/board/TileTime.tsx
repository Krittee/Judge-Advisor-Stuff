"use client";

import { useEffect, useState } from "react";
import { formatMinutes, slotLabel } from "@/components/ui";
import type { TileData } from "./boardLogic";

/** Whole minutes since then, re-read every 15 seconds like Elapsed; null without a readable time. */
export function useMinutes(since: string | null): number | null {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 15_000);
    return () => clearInterval(t);
  }, []);

  const mins = since ? Math.round((Date.now() - Date.parse(since)) / 60000) : NaN;
  return Number.isFinite(mins) ? Math.max(0, mins) : null;
}

/** Marks what a narrow column drops (.bd-x): "8 min" reads "8m", "2:50 PM" reads "2:50". */
function trimmable(text: string) {
  return text.split(/(^just | (?=min$)|in$| [AP]M$)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="bd-x" suppressHydrationWarning>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * The time on a tile: a held booking's clock time, a live request's time
 * since it last moved, nothing once complete.
 *
 * Not BookingTime: that one turns orange and pulses as a slot comes due,
 * and the board does not move. The clock reads the same.
 */
export function TileTime({
  tile,
  className,
}: {
  tile: Pick<TileData, "status" | "since" | "slotStart">;
  className: string;
}) {
  const mins = useMinutes(tile.since);
  const live = tile.status && tile.status !== "completed";
  const text = tile.slotStart ? slotLabel(tile.slotStart) : live && mins !== null ? formatMinutes(mins) : null;
  if (text === null) return null;
  return (
    <span className={className} suppressHydrationWarning>
      {trimmable(text)}
    </span>
  );
}
