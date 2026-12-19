import { outcomeEvent, saveDraftEvent } from "./funnel-events.ts";
import { adsPurchaseConversion, googleAdsId } from "./google-ads.ts";
import { metaPixelId, metaPurchaseEvent } from "./meta-pixel.ts";
import { purchaseEventKey } from "./purchase-event-key.ts";

const env = import.meta.env ?? {};
const measurementId = String(env.VITE_GA_MEASUREMENT_ID || "").trim();
const adsId = googleAdsId(env.VITE_GOOGLE_ADS_ID);
const pixelId = metaPixelId(env.VITE_META_PIXEL_ID);
const INTERNAL_KEY = "invitesready.internal";

type MetaPixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: IArguments[];
  loaded: boolean;
  version: string;
  push: MetaPixel;
};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    fbq?: MetaPixel;
    _fbq?: MetaPixel;
  }
}

let initialized = false;
let blocked = false;
let lastPage: string | undefined;
let internal = false;
let htmlPixelPageView = false;

const PERSONAL = new Set(["email", "phone", "name", "guest", "guest_name", "host_name", "full_name", "first_name", "last_name"]);

export function shouldLoadAnalytics(agent?: { webdriver?: boolean; userAgent?: string }) {
  const nav = agent ?? (typeof navigator === "undefined" ? undefined : navigator);
  if (!nav) return true;
  if (nav.webdriver) return false;
  return !/HeadlessChrome|bot|crawler|spider|Lighthouse/i.test(nav.userAgent || "");
}

function withoutPersonal<T extends Record<string, unknown>>(params?: T) {
  if (!params) return params;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (PERSONAL.has(key)) continue;
    next[key] = value;
  }
  return next as T;
}

function rememberInternalTraffic() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("team") === "1") {
      localStorage.setItem(INTERNAL_KEY, "1");
    }
    internal = localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    internal = false;
  }
}

function withTraffic<T extends Record<string, unknown>>(params?: T) {
  if (!internal) return params;
  return { ...params, traffic_type: "internal" };
}

function gtagScriptLoaded() {
  return Boolean(document.querySelector?.('script[src*="googletagmanager.com/gtag/js"]'));
}

function installGtag() {
  window.dataLayer = window.dataLayer ?? [];
  if (typeof window.gtag === "function") return;
  window.gtag = function gtag() {
    // Google's script only accepts the special arguments object, not a normal array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
}

function initialize() {
  if (initialized) return;
  initialized = true;
  if (!shouldLoadAnalytics()) {
    blocked = true;
    return;
  }
  rememberInternalTraffic();
  installGtag();

  const tagId = measurementId || adsId;
  if (tagId) {
    const alreadyLoaded = gtagScriptLoaded();
    if (!alreadyLoaded) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
      document.head.appendChild(script);
      window.gtag("js", new Date());
    }
    if (measurementId) {
      const config: Record<string, unknown> = { send_page_view: false };
      if (internal) config.traffic_type = "internal";
      window.gtag("config", measurementId, config);
    }
    if (adsId && !alreadyLoaded) window.gtag("config", adsId);
    if (internal) window.gtag("set", { traffic_type: "internal" });
  }
  installMetaPixel();
}

function installMetaPixel() {
  if (!pixelId) return;
  if (window.fbq) {
    htmlPixelPageView = true;
    return;
  }
  const fbq = function (this: MetaPixel) {
    // Meta's loader reads the special arguments object, same as gtag.
    // eslint-disable-next-line prefer-rest-params
    const args = arguments;
    const pixel = window.fbq;
    if (!pixel) return;
    if (pixel.callMethod) pixel.callMethod.apply(pixel, args as unknown as unknown[]);
    else pixel.queue.push(args);
  } as MetaPixel;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  window.fbq("init", pixelId);
}

function trackMeta(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (!pixelId || blocked || internal || !window.fbq) return;
  const args: unknown[] = ["track", event, params ?? {}];
  if (eventId) args.push({ eventID: eventId });
  window.fbq(...args);
}

const META_EVENTS: Record<string, string> = {
  template_preview: "ViewContent",
  start_design: "CustomizeProduct",
  begin_checkout: "InitiateCheckout",
  sign_up: "CompleteRegistration",
};

function toMetaParams(params?: Record<string, unknown>) {
  if (!params) return undefined;
  const out: Record<string, unknown> = {};
  if (params.template_id) {
    out.content_ids = [String(params.template_id)];
    out.content_type = "product";
  }
  if (params.template_name) out.content_name = String(params.template_name);
  if (typeof params.value === "number") {
    out.value = params.value;
    out.currency = params.currency ?? "INR";
  }
  return Object.keys(out).length ? out : undefined;
}

type EventItem = { item_id: string; item_name: string; price: number };
type EventValue = string | number | boolean | EventItem[] | undefined;

export function trackEvent(name: string, params?: Record<string, EventValue>) {
  initialize();
  if (blocked) return;
  window.gtag("event", name, withTraffic(withoutPersonal(params)));
  const metaEvent = META_EVENTS[name];
  if (metaEvent) trackMeta(metaEvent, toMetaParams(params));
}

const once = new Set<string>();

export function trackOnce(name: string, key: string, params?: Record<string, EventValue>) {
  const id = `${name}:${key}`;
  if (once.has(id)) return;
  once.add(id);
  trackEvent(name, params);
}

export function trackPageView(page: string, title: string, pageType?: string) {
  if (lastPage === page) return;

  initialize();
  if (blocked) return;
  lastPage = page;
  document.title = title;
  const params: Record<string, EventValue> = {
    page_path: page,
    page_location: window.location.href,
    page_title: title,
  };
  if (pageType) params.page_type = pageType;
  window.gtag("event", "page_view", withTraffic(params));
  if (htmlPixelPageView) htmlPixelPageView = false;
  else trackMeta("PageView");
}

export function trackNamesEntered() {
  trackOnce("names_entered_landing", "landing");
}

export function trackTemplatePreview(template: { id: string; name: string }) {
  trackOnce("template_preview", template.id, {
    template_id: template.id,
    template_name: template.name,
  });
}

export function trackStartDesign(template: { id: string; name: string }) {
  trackOnce("start_design", template.id, {
    template_id: template.id,
    template_name: template.name,
  });
}

export function trackFirstEdit(template: { id: string }) {
  trackOnce("first_edit", template.id, { template_id: template.id });
}

export function trackSaveDraft(saved: { id: string; status?: string; templateId?: string }, fallbackTemplateId?: string) {
  const event = saveDraftEvent({
    reachedServer: true,
    ok: Boolean(saved.id),
    inviteId: saved.id,
    templateId: saved.templateId || fallbackTemplateId,
    status: saved.status,
  });
  if (!event) return;
  trackOnce(event.name, event.key, event.params);
}

export function trackPaymentOutcome(
  outcome: "cancelled" | "failed",
  facts: { templateId: string; value: number; currency: string; errorCode?: string },
) {
  const event = outcomeEvent(outcome, facts);
  if (!event || event.name === "purchase") return;
  trackEvent(event.name, event.params);
}

export function trackSignUp(method: "google" | "email") {
  trackEvent("sign_up", { method });
}

export function trackLogin(method: "google" | "email") {
  trackEvent("login", { method });
}

const recentActions = new Map<string, number>();

function trackAction(name: string, key: string, params?: Record<string, EventValue>) {
  const id = `${name}:${key}`;
  const now = Date.now();
  const previous = recentActions.get(id);
  if (previous !== undefined && now - previous < 1000) return;
  recentActions.set(id, now);
  trackEvent(name, params);
}

export function trackPublish(template: { id: string; name: string }) {
  trackAction("publish", template.id, {
    template_id: template.id,
    template_name: template.name,
  });
}

export function trackShareWhatsApp(templateName?: string) {
  trackAction("share_whatsapp", templateName || "invite", {
    method: "whatsapp",
    ...(templateName ? { template_name: templateName } : {}),
  });
}

export function trackRsvpSubmit(response: "yes" | "no", template?: { id: string; name: string }) {
  trackEvent("rsvp_submit", {
    response,
    page_type: "guest",
    ...(template ? { template_id: template.id, template_name: template.name } : {}),
  });
}

export { purchaseEventKey };

export function trackPurchase(params: {
  templateId: string;
  templateName: string;
  value: number;
  currency: string;
  transactionId?: string;
  coupon?: string;
  items: EventItem[];
}) {
  const purchaseKey = purchaseEventKey(params.templateId, params.transactionId, params.coupon);
  const firstPurchase = !once.has(`purchase:${purchaseKey}`);
  trackOnce("purchase", purchaseKey, {
    currency: params.currency,
    value: params.value,
    template_id: params.templateId,
    template_name: params.templateName,
    ...(params.transactionId ? { transaction_id: params.transactionId } : {}),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items,
  });
  if (firstPurchase) {
    trackMetaPurchase(params.value, params.currency, params.transactionId);
    trackAdsPurchase(params.value, params.currency, params.transactionId);
  }
}

function trackMetaPurchase(value: number, currency: string, transactionId?: string) {
  initialize();
  const event = metaPurchaseEvent({ value, currency, transactionId });
  if (!event) return;
  trackMeta("Purchase", { value: event.value, currency: event.currency }, event.eventId);
}

function trackAdsPurchase(value: number, currency: string, transactionId?: string) {
  initialize();
  if (blocked || internal || !adsId) return;
  const payload = adsPurchaseConversion({ adsId, value, currency, transactionId });
  if (!payload) return;
  window.gtag("event", "conversion", payload);
}

export function trackGuestCtaClick(templateName?: string) {
  trackEvent("guest_cta_click", {
    page_type: "guest",
    ...(templateName ? { template_name: templateName } : {}),
  });
}

export function isInternalTraffic() {
  rememberInternalTraffic();
  return internal;
}
