"use client";

import { useEffect } from "react";

/** `?go=quote` value that scrolls to the quote widget (used by Google Ads sitelinks). */
const GO_PARAM = "go";
const QUOTE_TARGET = "quote";

/**
 * Scrolls to the quote widget on load when the URL has `?go=quote`. Ad platforms can
 * drop or mangle `#quote` fragments, but query params survive with gclid and UTMs.
 * The URL is left untouched, so attribution capture still sees every parameter, and
 * `/#quote` keeps working natively.
 */
export function QuoteDeepLink() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get(GO_PARAM) !== QUOTE_TARGET) return;
    // A real #fragment wins: the browser already handled it.
    if (window.location.hash) return;

    const target = document.getElementById(QUOTE_TARGET);
    if (!target) return;

    // Wait a frame so hydration and font swap have settled before measuring. Jump instead of
    // the site's smooth scroll: an ad click should land on the form, and a smooth scroll
    // started during page load can be cut short. scroll-padding-top still clears the header.
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return null;
}
