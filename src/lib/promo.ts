import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { BOXING_WEEK } from "@/config/promos";
import { getSiteData, PRICING_CACHE_TAG } from "./pricing";
import type { PromoKey } from "./types";

export type PromoPhase = "coming_soon" | "live";

export interface ActivePromo {
  /** The promo to show right now ("boxing_week" turns into "none" once it ends). */
  promo: PromoKey;
  /** Only for time-boxed promos: before or during the window. */
  phase: PromoPhase | null;
}

const DAY = 86_400;
const HOUR = 3_600;
/** Shortest expire that still keeps the banner in the static prerender (see cacheLife docs). */
const MIN_EXPIRE = 300;

/**
 * The owner's chosen promo, resolved against the clock. For Boxing Week the cache expires
 * a few seconds after the next switch moment, so the first visitor after midnight gets the
 * new banner instead of a stale one. Owner saves still refresh it instantly via the
 * shared "pricing" tag.
 */
export async function getActivePromo(): Promise<ActivePromo> {
  "use cache";
  cacheTag(PRICING_CACHE_TAG);

  const { promo } = await getSiteData();
  let active: ActivePromo = { promo, phase: null };
  let secondsToNextSwitch = Infinity;

  if (promo === "boxing_week") {
    const now = Date.now();
    const start = Date.parse(BOXING_WEEK.startsAt);
    const end = Date.parse(BOXING_WEEK.endsAt);
    if (now < start) {
      active = { promo, phase: "coming_soon" };
      secondsToNextSwitch = (start - now) / 1000;
    } else if (now < end) {
      active = { promo, phase: "live" };
      secondsToNextSwitch = (end - now) / 1000;
    } else {
      // Deal over: hide the banner and its deal text. The owner can pick Winter again.
      active = { promo: "none", phase: null };
    }
  }

  const expire = Math.min(DAY, Math.max(MIN_EXPIRE, Math.ceil(secondsToNextSwitch) + 5));
  const revalidate = Math.min(HOUR, expire - 1);
  cacheLife({ stale: Math.min(300, revalidate), revalidate, expire });
  return active;
}
