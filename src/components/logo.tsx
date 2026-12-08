import Image from "next/image";
import { LOGO } from "@/config/media";
import { SITE } from "@/config/site";

/**
 * Round emblem (config/media.ts) to the left of the typeset wordmark.
 * `placement="nav"` loads the emblem eagerly (above the fold); the footer copy lazy-loads.
 */
export function Logo({ tone = "dark", placement = "nav" }: { tone?: "dark" | "light"; placement?: "nav" | "footer" }) {
  const ink = tone === "dark" ? "text-ink" : "text-paper";
  const sub = tone === "dark" ? "text-slate" : "text-mist";
  const isNav = placement === "nav";

  // The header copy is a touch smaller below `sm` so it fits a 360px phone; the footer keeps full size.
  const gap = isNav ? "gap-2 sm:gap-2.5 md:gap-3" : "gap-2.5 md:gap-3";
  const word = isNav ? "text-[1.45rem] sm:text-[1.65rem] md:text-[1.85rem]" : "text-[1.65rem] md:text-[1.85rem]";
  const tracking = isNav ? "tracking-[0.22em] sm:tracking-[0.42em]" : "tracking-[0.42em]";

  return (
    <span className={`flex items-center ${gap}`}>
      {LOGO && (
        <Image
          src={LOGO.src}
          width={isNav ? 44 : 56}
          height={isNav ? 44 : 56}
          alt=""
          loading={isNav ? "eager" : "lazy"}
          className={isNav ? "size-9 shrink-0 sm:size-10 md:size-11" : "size-14 shrink-0"}
        />
      )}
      <span className="flex flex-col leading-none" aria-label={SITE.name} role="img">
        <span className={`display tracking-[0.04em] ${word} ${ink}`}>Silverback</span>
        <span className={`mt-0.5 whitespace-nowrap text-[0.6rem] font-semibold uppercase ${tracking} ${sub}`}>
          Auto Detailing
        </span>
      </span>
    </span>
  );
}
