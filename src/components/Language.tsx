"use client";

import type { Language } from "@/lib/presets";
import type { PublicPanel } from "@/lib/types";

export type { Language };
export { languageNames } from "@/lib/presets";

/** The language an interview will run in, as a small outlined tag in the colour around it. */
export function LanguageTag({
  language,
  languages,
  size,
}: {
  language: string;
  languages: Language[];
  /** "row" and "large" draw the bigger, named tag used on queue rows and headers. */
  size?: "row" | "large";
}) {
  const found = languages.find((l) => l.id === language);
  if (!found) return null;

  if (size) {
    return (
      <span
        role="img"
        aria-label={"Interview language: " + found.label}
        title={found.label}
        className={size === "large" ? "lg-tag lg-xl" : "lg-tag"}
      >
        {found.short}
      </span>
    );
  }

  return (
    <span
      title={found.label}
      className="inline-flex h-6 items-center whitespace-nowrap rounded-md border border-current/45 px-2 text-xs font-semibold tracking-[0.04em]"
    >
      {found.short}
    </span>
  );
}

/**
 * Whether a request in `asking` lands on a panel that has said which
 * languages it covers and left that one out. An unstated cover is never a gap.
 */
export function hasLanguageGap(covers: string[], asking?: string): boolean {
  return !!asking && covers.length > 0 && !covers.includes(asking);
}

/**
 * What this panel can interview in.
 *
 * Says nothing when a panel has not stated its languages — an unstated
 * cover is not the same as no cover, and warning about it would train
 * everyone to ignore the warning.
 */
export function LanguageCover({
  panel,
  languages,
  asking,
}: {
  panel: PublicPanel;
  languages: Language[];
  /** When set, flags a request this panel cannot cover. */
  asking?: string;
}) {
  if (!panel.languages.length) return null;

  const covered = panel.languages
    .map((id) => languages.find((l) => l.id === id)?.label ?? id)
    .join(", ");

  const gap = hasLanguageGap(panel.languages, asking);
  const wanted = languages.find((l) => l.id === asking)?.label ?? asking;

  return (
    <p className={`text-xs ${gap ? "text-caution-quiet" : "text-ink-faint"}`}>
      {gap ? (
        <>
          {panel.name} interviews in {covered} — this team asked for {wanted}. The Judge Advisor
          can move them.
        </>
      ) : (
        <>
          {panel.name} interviews in {covered}
        </>
      )}
    </p>
  );
}
