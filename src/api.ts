import { TEMPLATES, compareTemplatesNewestFirst } from "./data/templates";
import type { HiddenFields } from "./lib/hidden-fields";
import type { Reply } from "./lib/rsvp";
import type { EventId, InviteFields, SavedInvite, Template } from "./types";

const TOKEN = "invitesready.token.v1";
const STALE_SESSION = "That session is no longer valid.";
const listeners = new Set<() => void>();

export type Host = { id: string; email: string; name: string; admin: boolean };

export function onSessionChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifySession() {
  listeners.forEach((listener) => listener());
}
export const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "" : "https://invites-be.vercel.app")).replace(/\/$/, "");

export function assetUrl(url: string) {
  if (!url || /^(https?:|data:|blob:)/.test(url) || url.startsWith("/music/")) return url;
  return `${API_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export function getToken() {
  return localStorage.getItem(TOKEN);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    if (response.status === 401 && token && payload.error === STALE_SESSION) {
      localStorage.removeItem(TOKEN);
      notifySession();
    }
    const error = new Error(payload.error || "Request failed.") as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return payload as T;
}

function storeToken(token: string) {
  localStorage.setItem(TOKEN, token);
  notifySession();
}

export async function signUp(name: string, email: string, password: string) {
  const session = await request<{ token: string }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  storeToken(session.token);
}

export async function logIn(email: string, password: string) {
  const session = await request<{ token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  storeToken(session.token);
}

export async function logInWithGoogle(code: string, redirectUri: string) {
  const session = await request<{ token: string; created?: boolean }>("/api/auth/google", {
    method: "POST",
    body: JSON.stringify({ code, redirectUri }),
  });
  storeToken(session.token);
  return session.created === true;
}

export async function googleClientId() {
  const configured = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
  if (configured) return configured;
  try {
    const response = await fetch(`${API_URL}/api/auth/google`);
    if (!response.ok) return "";
    const payload = (await response.json().catch(() => ({}))) as { clientId?: string };
    return payload.clientId?.trim() || "";
  } catch {
    throw new Error("Could not reach sign-in. Try again.");
  }
}

export async function ensureSession(email: string, name: string) {
  const session = await request<{ token: string }>("/api/session", {
    method: "POST",
    body: JSON.stringify({ email, name: name.trim() || "Host" }),
  });
  storeToken(session.token);
  return session.token;
}

export async function signOut() {
  const token = getToken();
  if (token) {
    await fetch(`${API_URL}/api/session`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  }
  localStorage.removeItem(TOKEN);
  notifySession();
}

export type AdminSummary = {
  admin: { name: string; email: string };
  users: { id: string; name: string; email: string; events: number; joined: string }[];
  events: { id: string; name: string; templateId: string; host: string; date: string; replies: number; yes: number; code: string }[];
  purchases: { id: string; templateId: string; host: string; price: number; at: string }[];
  feedback: { id: string; rating: number; topic: string; message: string; name: string; email: string; at: string }[];
};

export function sendFeedback(body: { rating: number; topic: string; message: string; name: string; email: string }) {
  return request<{ ok: true }>("/api/feedback", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function adminSummary() {
  return request<AdminSummary>("/api/admin/summary");
}

export function getHost() {
  return request<Host>("/api/session").then((host) => ({ ...host, admin: host.admin === true }));
}

export async function updateHostName(name: string) {
  const host = await request<Host>("/api/session", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  }).then((person) => ({ ...person, admin: person.admin === true }));
  notifySession();
  return host;
}

export type CatalogEvent = {
  id: EventId;
  label: string;
  cardLabel: string;
  detailLabel: string;
  namesLabel: string;
  hostsLabel: string;
  titleLabel: string;
};

export function listEvents() {
  return request<CatalogEvent[]>("/api/events");
}

export async function listTemplates() {
  const rows = (await request<Template[]>("/api/templates")).filter((row) => row.id !== "pastal" && row.id !== "baptism");
  const seen = new Set(rows.map((row) => row.id));
  return [...TEMPLATES.filter((template) => !seen.has(template.id)), ...rows].sort(compareTemplatesNewestFirst);
}

export function getTemplateRecord(id: string) {
  return request<Template>(`/api/templates/${encodeURIComponent(id)}`);
}

export function listPurchases() {
  return request<string[]>("/api/purchases");
}

export type PurchaseReceipt = { templateId: string; price: number; coupon: string; at: string; paymentId: string };

export function listPurchaseReceipts() {
  return request<PurchaseReceipt[]>("/api/purchases/receipts");
}

export function verifyCoupon(code: string) {
  return request<{ valid: boolean; code: string; percent: number }>("/api/coupons/verify", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export type RazorpayPayment = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type PaymentOrder =
  | { action: "pay"; keyId: string; orderId: string; amount: number; currency: string; attemptId: string; reused: boolean }
  | { action: "recover"; attemptId: string };

export function createPaymentOrder(templateId: string, coupon?: string) {
  return request<PaymentOrder>("/api/create-order", {
    method: "POST",
    body: JSON.stringify({ templateId, coupon: coupon || undefined }),
  });
}

export type PendingAttempt = {
  id: string;
  templateId: string;
  amount: number;
  currency: string;
  coupon: string;
  status: string;
};

export function listPendingPayments(templateId: string) {
  return request<{ attempts: PendingAttempt[] }>(`/api/payments/pending?templateId=${encodeURIComponent(templateId)}`);
}

export type RecoveryPreview =
  | { state: "captured"; attemptId: string; templateId: string; amount: number; currency: string; coupon: string }
  | { state: "completed"; templateId: string; coupon: string; amount: number; currency: string; paymentId: string }
  | { state: "recovered"; owned: true; templateId: string; paymentId: string; coupon: string; amount: number; currency: string }
  | { state: "unpaid"; attemptId: string; templateId: string; orderId: string; amount: number; currency: string; coupon: string; keyId: string };

export function inspectPaymentAttempt(attemptId: string, finalize = false) {
  return request<RecoveryPreview>("/api/payments/recover", {
    method: "POST",
    body: JSON.stringify({ attemptId, finalize }),
  });
}

export function verifyPayment(payment: RazorpayPayment) {
  return request<{ success: true }>("/api/verify-payment", {
    method: "POST",
    body: JSON.stringify(payment),
  });
}

export function purchaseTemplate(templateId: string, coupon?: string, payment?: RazorpayPayment) {
  return request<{ templateId: string }>("/api/purchases", {
    method: "POST",
    body: JSON.stringify({ templateId, coupon: coupon || undefined, payment }),
  });
}

export function listInvites() {
  return request<SavedInvite[]>("/api/invites");
}

export type Greeting = {
  id: string;
  name: string;
  note: string;
  attending: boolean;
  guests: number | null;
  functions: string[];
  details: string;
  kind: "reply" | "wish";
  approved: boolean;
  at: string;
};

export function listGreetings(slug: string) {
  return request<Greeting[]>(`/api/invites/${slug}/greetings`);
}

export function approveGreeting(slug: string, id: string, approved: boolean) {
  return request<{ id: string; approved: boolean }>(`/api/invites/${slug}/greetings/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ approved }),
  });
}

export function createInvite(templateId: string, fields: InviteFields) {
  return request<SavedInvite>("/api/invites", {
    method: "POST",
    body: JSON.stringify({ templateId, fields }),
  });
}

export type EditorState = {
  swatch?: string;
  receptionOn?: boolean;
  sections?: { id: string; on: boolean }[];
  /** Content of sections that are switched off. Only the host gets this back. */
  hidden?: HiddenFields;
};

export type InviteRecord = SavedInvite & { fields: InviteFields; editor?: EditorState | null };

export function saveDraft(templateId: string, fields: InviteFields, editor?: EditorState) {
  return request<SavedInvite>("/api/invites/draft", {
    method: "POST",
    body: JSON.stringify({ templateId, fields, editor }),
  });
}

export function updateInvite(id: string, templateId: string, fields: InviteFields, editor?: EditorState) {
  return request<SavedInvite>(`/api/invites/record/${id}`, {
    method: "PUT",
    body: JSON.stringify({ templateId, fields, editor }),
  });
}

export function publishSaved(id: string) {
  return request<SavedInvite>(`/api/invites/record/${id}/publish`, { method: "POST" });
}

export function getInviteRecord(id: string) {
  return request<InviteRecord>(`/api/invites/record/${id}`);
}

export function deleteInvite(id: string) {
  return request<{ ok: true }>(`/api/invites/record/${id}`, { method: "DELETE" });
}

export function getPublicInvite(slug: string, signal?: AbortSignal) {
  return request<{ slug: string; templateId: string; fields: InviteFields; swatch?: string; greetings?: { name: string; note: string }[] }>(`/api/invites/${encodeURIComponent(slug)}`, { signal });
}

const REPLIES = "invitesready.replies.v1";

function readReplies() {
  try {
    const parsed = JSON.parse(localStorage.getItem(REPLIES) || "{}") as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function sendGreeting(slug: string, body: Reply) {
  const wish = body.kind === "wish";
  const replies = readReplies();
  const saved = await request<{ replyToken?: string }>(`/api/invites/${slug}/greetings`, {
    method: "POST",
    body: JSON.stringify({ ...body, replyToken: wish ? undefined : replies[slug] }),
  });
  if (saved.replyToken && !wish) {
    replies[slug] = saved.replyToken;
    try {
      localStorage.setItem(REPLIES, JSON.stringify(replies));
    } catch {
      /* The reply is saved. This device just cannot change it later. */
    }
  }
  return saved;
}

export async function uploadMedia(file: File) {
  if (!file.size) throw new Error("That file is empty. Choose it again.");
  if (file.size > 4_500_000) throw new Error("That file is larger than 4.5 MB. Choose a smaller one.");
  const song = file.type.startsWith("audio/") || file.type === "video/mpeg" || file.type === "video/mpg" || /\.(mp3|mpeg|mpg|mp2|mpa)$/i.test(file.name);
  if (!file.type.startsWith("image/") && !song) {
    throw new Error("Upload a photo or an audio file.");
  }
  const body = new FormData();
  body.append("file", file);
  try {
    const saved = await request<{ url: string }>("/api/media", { method: "POST", body });
    if (!saved.url) throw new Error("Could not upload that file. Try again.");
    return saved.url;
  } catch (reason) {
    if (reason instanceof TypeError) throw new Error("Could not reach the server. Check your connection and try again.");
    if (reason instanceof Error && reason.message !== "Request failed.") throw reason;
    throw new Error("Could not upload that file. Try again.");
  }
}
