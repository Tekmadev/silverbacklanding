/**
 * Centralized conversion tracking. Every high-intent action fans out to:
 *   1. Supabase (via /api/track or /api/lead): our own proof-of-ROI ledger
 *   2. GTM dataLayer: Google Ads conversions + Enhanced Conversions
 *   3. Meta Pixel: with the same event_id the server uses for CAPI dedupe
 *
 * Every call is fire-and-forget and wrapped so tracking can never block a tap.
 */
import { getAttribution, getDeviceType, uuid } from "./attribution";
import type { SiteEventType } from "./types";

type Fbq = (command: "track", event: string, params?: Record<string, unknown>, options?: { eventID?: string }) => void;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    fbq?: Fbq;
    gtag?: Gtag;
  }
}

function safe(fn: () => void) {
  try {
    fn();
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.warn("[tracking]", error);
  }
}

function pushDataLayer(payload: Record<string, unknown>) {
  safe(() => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  });
}

function fbqTrack(event: string, params: Record<string, unknown>, eventId?: string) {
  safe(() => {
    if (typeof window.fbq === "function") {
      window.fbq("track", event, params, eventId ? { eventID: eventId } : undefined);
    }
  });
}

function postJson(url: string, body: Record<string, unknown>) {
  const payload = JSON.stringify(body);
  safe(() => {
    if (typeof navigator.sendBeacon === "function") {
      const queued = navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      if (queued) return;
    }
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  });
}

/** Logs an event row to Supabase `site_events` without blocking navigation. */
export function logSiteEvent(eventType: SiteEventType, buttonLocation?: string) {
  safe(() => {
    postJson("/api/track", {
      event_type: eventType,
      page_path: window.location.pathname,
      button_location: buttonLocation ?? null,
      device_type: getDeviceType(),
      ...getAttribution(),
    });
  });
}

export function trackPageView() {
  logSiteEvent("page_view");
}

export function trackCallClick(buttonLocation: string) {
  pushDataLayer({ event: "phone_call_click", button_location: buttonLocation });
  fbqTrack("Contact", { content_name: "phone_call" });
  logSiteEvent("call_click", buttonLocation);
}

export function trackWhatsAppDirectClick(buttonLocation: string) {
  pushDataLayer({ event: "whatsapp_direct_click", button_location: buttonLocation });
  fbqTrack("Contact", { content_name: "whatsapp_direct" });
  logSiteEvent("whatsapp_direct_click", buttonLocation);
}

export function trackDirectionsClick(buttonLocation: string) {
  pushDataLayer({ event: "directions_click", button_location: buttonLocation });
  logSiteEvent("directions_click", buttonLocation);
}

export interface LeadInput {
  eventId: string;
  /** Every service picked in the quote widget (one or more). */
  serviceSlugs: string[];
  /** Human-readable names joined with " + ", used as the ad conversion label. */
  serviceName: string;
  /** Sum of the picked services' prices (null when none has a fixed price). */
  valueCad: number | null;
  vehicle: string;
  /** E.164, e.g. +19055196290 */
  phoneE164: string;
  /** Honeypot field. Must be empty for real visitors. */
  website?: string;
}

const LEAD_IDS_KEY = "sb_lead_ids";
const MAX_REMEMBERED_LEADS = 20;

/** 53-bit string hash (cyrb53), so the phone and vehicle are not kept as readable text. */
function hash53(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Same services (any order), vehicle (any case/spacing) and phone = the same quote. */
function quoteFingerprint(serviceSlugs: string[], vehicle: string, phoneE164: string) {
  const services = [...new Set(serviceSlugs)].sort().join(",");
  const car = vehicle.trim().toLowerCase().replace(/\s+/g, " ");
  return hash53(`${services}|${car}|${phoneE164}`);
}

/**
 * Event id for a quote. Re-submitting the same quote in this browser session returns the
 * id it got the first time, so Google Ads (transaction_id), Meta (eventID) and /api/lead
 * all see one lead instead of several. A different quote gets a new id.
 */
export function leadEventId(serviceSlugs: string[], vehicle: string, phoneE164: string): string {
  const fingerprint = quoteFingerprint(serviceSlugs, vehicle, phoneE164);
  let remembered: [string, string][] = [];
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(LEAD_IDS_KEY) ?? "[]");
    if (Array.isArray(parsed)) {
      remembered = parsed.filter(
        (e): e is [string, string] => Array.isArray(e) && typeof e[0] === "string" && typeof e[1] === "string",
      );
    }
  } catch {
    // Storage blocked or corrupt: fall through to a fresh id.
  }

  const known = remembered.find(([fp]) => fp === fingerprint);
  if (known) return known[1];

  const id = uuid();
  safe(() => {
    remembered.push([fingerprint, id]);
    sessionStorage.setItem(LEAD_IDS_KEY, JSON.stringify(remembered.slice(-MAX_REMEMBERED_LEADS)));
  });
  return id;
}

/**
 * Fires browser-side conversion tags and posts the lead to /api/lead.
 * Returns immediately; the POST uses keepalive so it survives the WhatsApp redirect.
 */
export function trackLead(lead: LeadInput) {
  // Honeypot filled in: a bot. Fire nothing (no dataLayer, gtag, Pixel or lead row).
  if (lead.website?.trim()) return;

  const value = lead.valueCad ?? 0;

  safe(() => {
    if (typeof window.gtag === "function") {
      window.gtag("set", "user_data", { phone_number: lead.phoneE164 });
    }
  });

  pushDataLayer({
    event: "whatsapp_lead",
    event_id: lead.eventId,
    service: lead.serviceName,
    value_cad: value,
    currency: "CAD",
    user_data: { phone_number: lead.phoneE164 },
  });

  fbqTrack("Lead", { content_name: lead.serviceName, value, currency: "CAD" }, lead.eventId);

  safe(() => {
    void fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_id: lead.eventId,
        services: lead.serviceSlugs,
        vehicle: lead.vehicle,
        phone: lead.phoneE164,
        website: lead.website ?? "",
        page_path: window.location.pathname,
        device_type: getDeviceType(),
        ...getAttribution(),
      }),
    }).catch(() => {});
  });
}
