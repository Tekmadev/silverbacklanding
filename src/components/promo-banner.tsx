import { BOXING_WEEK } from "@/config/promos";
import type { PromoPhase } from "@/lib/promo";
import { findService } from "@/lib/pricing-utils";
import type { PromoKey, ServicePricing } from "@/lib/types";

/** PPF + Ceramic bundle and free ozone offer, priced live from the database. */
function bundleOffer(services: ServicePricing[]) {
  const bundle = findService(services, "ppf_ceramic_bundle");
  const ozone = findService(services, "ozone_treatment");
  const bundlePrice = bundle?.display_price ?? "From $2,499 + HST";
  const saving = bundle?.badge ? ` (${bundle.badge})` : "";
  const ozoneValue = ozone?.price_cad ? `$${ozone.price_cad}` : "$150";
  return `Full Front PPF + Ceramic ${bundlePrice}${saving}, or Free ${ozoneValue} Ozone Treatment with Winter Interior Reset.`;
}

/**
 * Slim urgency bar driven by `site_settings.active_promo` (see lib/promo.ts for the
 * Boxing Week clock). Renders nothing for "none".
 */
export function PromoBanner({
  promo,
  phase,
  services,
}: {
  promo: PromoKey;
  phase: PromoPhase | null;
  services: ServicePricing[];
}) {
  if (promo === "none") return null;

  let tag: string | null = null;
  let message: string;
  let cta = "Claim it";

  if (promo === "boxing_week") {
    if (phase === "coming_soon") {
      tag = "Coming soon";
      message = `Early Boxing Day Deal starts ${BOXING_WEEK.startLabel} (First 10 Bookings): ${bundleOffer(services)}`;
      cta = "Book ahead";
    } else {
      tag = "Live now";
      message = `Early Boxing Day Deal, until ${BOXING_WEEK.endLabel} (First 10 Bookings): ${bundleOffer(services)}`;
    }
  } else if (promo === "black_friday") {
    message = `Black Friday Week (First 10 Bookings): ${bundleOffer(services)}`;
  } else {
    message =
      "Winter Shield Season: beat Ontario road salt & QEW/403 rock chips. Detailed, coated and cured in our heated indoor bay.";
  }

  return (
    <div className="border-b border-line bg-obsidian text-paper">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 text-center text-[0.8125rem] leading-snug font-medium md:text-sm">
        {tag && (
          <span
            className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold tracking-wide uppercase ${
              phase === "live" ? "bg-whatsapp text-ink" : "bg-paper text-ink"
            }`}
          >
            {tag}
          </span>
        )}
        <span>{message}</span>
        <a
          href="#quote"
          className="inline-flex min-h-6 items-center font-semibold text-paper underline decoration-mist underline-offset-4 hover:decoration-paper"
        >
          {cta}&nbsp;→
        </a>
      </p>
    </div>
  );
}
