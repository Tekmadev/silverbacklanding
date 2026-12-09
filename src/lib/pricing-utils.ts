import type { ServiceCategory, ServicePricing } from "./types";

const CATEGORIES: readonly ServiceCategory[] = ["protection", "interior", "packages", "addons"];

/** Coerces a raw DB row into a safe `ServicePricing`, or null if unusable. */
/** Prices are shown without tax wording to match the ads: "From $1,549 + HST" → "From $1,549". */
export function stripTaxWording(price: string): string {
  return price.replace(/\s*(?:\+|plus)\s*(?:HST|tax(?:es)?)\b\.?/gi, "").trim();
}

export function normalizeRow(raw: unknown): ServicePricing | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.slug !== "string" || typeof r.display_price !== "string") return null;
  const display = stripTaxWording(r.display_price);
  if (!display) return null;
  const price = r.price_cad === null || r.price_cad === undefined ? null : Number(r.price_cad);
  const category = CATEGORIES.includes(r.category as ServiceCategory)
    ? (r.category as ServiceCategory)
    : "addons";
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : null);
  return {
    slug: r.slug,
    name: typeof r.name === "string" ? r.name : r.slug,
    category,
    price_cad: price !== null && Number.isFinite(price) ? price : null,
    display_price: display,
    compare_at_price: str(r.compare_at_price),
    badge: str(r.badge),
    short_desc: typeof r.short_desc === "string" ? r.short_desc : "",
    sort_order: Number.isFinite(Number(r.sort_order)) ? Number(r.sort_order) : 999,
    is_active: r.is_active !== false,
  };
}

export function findService(services: ServicePricing[], slug: string): ServicePricing | undefined {
  return services.find((s) => s.slug === slug);
}

/** Active services matching the given slugs, in the order the slugs were given. */
export function pickServices(services: ServicePricing[], slugs: readonly string[]): ServicePricing[] {
  return slugs
    .map((slug) => findService(services, slug))
    .filter((s): s is ServicePricing => Boolean(s?.is_active));
}

export function formatCad(value: number): string {
  return `$${value.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;
}

/**
 * "Was / value" label as typed by the owner. A bare number ("2499", "3000+") gets a $ and
 * thousands separators ("$2,499", "$3,000+"); anything else ("$3,000+", "Reg. $500") is
 * shown exactly as entered. The number itself is never changed.
 */
export function formatCompareAt(value: string): string {
  const trimmed = value.trim();
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(\+?)$/.exec(trimmed);
  if (!match) return trimmed;
  const whole = Number(match[1].replace(/,/g, ""));
  return `$${whole.toLocaleString("en-CA")}${match[2] ?? ""}${match[3]}`;
}

/**
 * First dollar amount in a display price ("From $1,549" → 1549, "$400 / step" → 400),
 * or null when it has none ("Quoted by size").
 */
export function displayPriceAmount(display: string): number | null {
  const match = /\$\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?/.exec(display);
  return match ? Number(match[1].replace(/,/g, "") + (match[2] ?? "")) : null;
}

/**
 * True when the owner's display price and the "number for ads" disagree, e.g. display
 * "From $1,549" but number 1749. The quote widget chips and ad conversion values use
 * the number, so a mismatch shows visitors and Google two different prices.
 */
export function pricesDisagree(display: string, priceCad: number | null): boolean {
  const shown = displayPriceAmount(display);
  return shown !== null && priceCad !== null && shown !== priceCad;
}

/** Lowest active numeric price among the given slugs (used for "From $X" copy). */
export function minPrice(services: ServicePricing[], slugs: readonly string[]): number | null {
  const prices = pickServices(services, slugs)
    .map((s) => s.price_cad)
    .filter((p): p is number => p !== null);
  return prices.length ? Math.min(...prices) : null;
}
