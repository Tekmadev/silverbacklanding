/**
 * Boxing Week promo window, in Toronto time. Pick "Boxing Week" in /owner/prices and the
 * banner runs itself: "coming soon" before `startsAt`, the live deal until `endsAt`,
 * then no banner at all. Update both dates (and the year) for next season.
 */
export const BOXING_WEEK = {
  /** Deal goes live: Dec 20, 12:00 a.m. Toronto (EST, UTC-5). */
  startsAt: "2026-12-20T00:00:00-05:00",
  /** Deal ends after Jan 1, 11:59 p.m. Toronto (exclusive end: Jan 2, 12:00 a.m. EST). */
  endsAt: "2027-01-02T00:00:00-05:00",
  /** Human-readable dates for the banner copy. */
  startLabel: "Dec 20",
  endLabel: "Jan 1",
} as const;
