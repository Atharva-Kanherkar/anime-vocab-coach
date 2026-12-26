/**
 * Watch time: one minute per minute of anime the learner could actually be
 * watching.
 *
 * Every tab runs its own minute timer, and a video keeps "playing" in a
 * background tab (a long playlist, autoplay, a second window). Counting those
 * credited one learner 16 hours a day, so a minute now needs a playing video
 * in a visible tab, and the device credits at most one minute per minute
 * however many tabs tick.
 */

/** Ticks closer together than this are the same minute from another tab. */
export const WATCH_TICK_MIN_GAP_MS = 55_000;

export function isWatching(
  video: Pick<HTMLVideoElement, "paused" | "ended"> | null | undefined,
  doc: Pick<Document, "visibilityState">
): boolean {
  return !!video && !video.paused && !video.ended && doc.visibilityState === "visible";
}

/** False when another tab already credited this minute. */
export function isNewWatchMinute(lastTickAt: unknown, now: number): boolean {
  if (typeof lastTickAt !== "number" || !Number.isFinite(lastTickAt)) return true;
  // A clock set backwards must not freeze the counter until it catches up.
  return now - lastTickAt >= WATCH_TICK_MIN_GAP_MS || now < lastTickAt;
}
