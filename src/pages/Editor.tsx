import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AnnaInvite,
  AureliaInvite,
  BackwaterInvite,
  BaliInvite,
  Baptism2Invite,
  BeachInvite,
  BetterTogetherInvite,
  BlockbusterInvite,
  BloomInvite,
  BotanicaInvite,
  CelestialInvite,
  DeepamInvite,
  EstateInvite,
  FirstDanceInvite,
  ForeverInvite,
  GazalInvite,
  GoaInvite,
  GrandDoorInvite,
  GrandEnvelopeInvite,
  HansaInvite,
  HeavenlyInvite,
  HomeInvite,
  InlandInvite,
  JasmineInvite,
  JournalInvite,
  LaceInvite,
  LotusEngageInvite,
  LotusInvite,
  MarbleInvite,
  MoonlitInvite,
  PalaceInvite,
  PastalInvite,
  PeaceInvite,
  PeacockInvite,
  PeonyInvite,
  PullInvite,
  RaasInvite,
  RedThreadInvite,
  RoseInvite,
  SageInvite,
  SatinBowInvite,
  SecretGardenInvite,
  ShaadiInvite,
  StarryFairytaleInvite,
  TempleBellsInvite,
  ThiruvizhaInvite,
  VillaInvite,
  VivahInvite,
  WeddingRideInvite,
} from "../components/designs";
import type { AnnaTheme } from "../components/AnnaInvite";
import type { ThiruvizhaLang } from "../components/ThiruvizhaInvite";
import { AudioClipGuard } from "../components/AudioClipGuard";
import { ClipWave } from "../components/ClipWave";
import { SongControl } from "../components/SongControl";
import { SHAADI_SHOTS, SHAADI_STORY_COUNT, festivitiesOf, shaadiPhotoShots, type ShaadiFunction } from "../components/shaadi";
import { clipStart, librarySong, songFile, SONGS, withClip } from "../data/music";
import { notesJson, photoCrop, photoNotes, spliceNotes, type PhotoNote } from "../data/photos";
import { PhotoAdjust } from "../components/PhotoAdjust";
import { InviteView } from "../components/InviteView";
import { Checkout } from "../components/Checkout";
import { LiveShare } from "../components/LiveShare";
import { GuestAuthDialog } from "../components/GuestAuthDialog";
import { ArrowIcon, BackIcon, CheckIcon, PencilIcon, PlayIcon } from "../components/shell/marks";
import { getEvent } from "../data/events";
import { eventName, titleArtOn, withEventName, withTitleArt } from "../data/custom";
import { DateField, TimeField } from "../components/WhenFields";
import { draftDecision, sameDraft } from "../lib/draft-choice";
import { splitFields } from "../lib/hidden-fields";
import { PackFields } from "./PackFields";
import { formatPrice, getTemplate, hasComponent, isWishTemplate, sampleFor, usesField } from "../data/templates";
import { isMultiFunction } from "../lib/multi-function";
import { missingChecks, publishChecks } from "../lib/publish-check";
import { readCoupleNames } from "../lib/couple-names";
import { defaultsForWishLang, wishLangOf, type WishLang } from "../lib/wish-copy";
import { assetUrl, getInviteRecord, getToken, listPurchases, publishSaved, saveDraft, updateInvite, uploadMedia, type EditorState, type InviteRecord } from "../api";
import { searchPlaces, type PlaceHit } from "../lib/media";
import { annaThemeOf, baptism2ThemeOf, beachThemeOf, botanicaThemeOf, firstDanceThemeOf, homeThemeOf, moonlitThemeOf, palaceThemeOf, pastalThemeOf, peaceThemeOf, pullThemeOf, shaadiThemeOf, thiruThemeOf, villaThemeOf, vivahThemeOf, weddingRideThemeOf } from "../lib/themes";
import { useLibrary } from "../state";
import { useSession } from "../session";
import { hold, SmartButton, Spinner } from "../components/Loader";
import { Notice, type NoticeTone } from "../components/Notice";
import { Breadcrumbs } from "../components/Breadcrumbs";
import type { EventId, InviteFields, Template } from "../types";
import { formatShortDate } from "../lib/dates";
import { trackFirstEdit, trackPublish, trackSaveDraft, trackShareWhatsApp, trackStartDesign } from "../lib/analytics";
import { guestInviteUrl, whatsAppShareHref } from "../lib/share";
import { useFonts } from "../lib/fonts";
import "./editor.css";
import "./editor-shell.css";

type Tab = "Details" | "Functions" | "Design" | "Sections" | "RSVP" | "Music";
type FnKind = "main" | "reception";

type Section = { id: string; label: string; help: string; on: boolean; configurable: boolean };

type Model = {
  draft: InviteFields;
  receptionOn: boolean;
  swatch: string;
  sections: Section[];
};

const HIDEABLE = new Set(["dress", "gallery", "music", "message", "reception", "titleart"]);

const TABS: { id: Tab; icon: string }[] = [
  { id: "Details", icon: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" },
  { id: "Functions", icon: "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18" },
  { id: "Design", icon: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-.9-.7-1.4-.7-2.3 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5zM7.5 11h.01M10 7h.01M15 7h.01" },
  { id: "Sections", icon: "M4 6h16M4 12h16M4 18h16" },
  { id: "RSVP", icon: "M5 12l4 4L19 7" },
  { id: "Music", icon: "M9 18V5l12-2v13M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" },
];

const SWATCHES = [
  { id: "terracotta", name: "Terracotta", cover: "#F6F0E6", dot: "#A44B32" },
  { id: "plum", name: "Plum & gold", cover: "#4A263E", dot: "#D9B26A" },
  { id: "emerald", name: "Emerald & gold", cover: "#12352B", dot: "#D9B26A" },
  { id: "sky", name: "Sky blue", cover: "#DCEBF7", dot: "#2F5E8A" },
  { id: "rose", name: "Rose blush", cover: "#F6DCE2", dot: "#9B4A5E" },
  { id: "midnight", name: "Midnight", cover: "#1B2433", dot: "#D9B26A" },
  { id: "rani", name: "Rani", cover: "#4A0D1F", dot: "#F5D77A" },
  { id: "ivory", name: "Ivory", cover: "#F6EFE4", dot: "#7A1633" },
  { id: "blush", name: "Blush", cover: "#F8E6E4", dot: "#C27A78" },
  { id: "noir", name: "Noir", cover: "#1C1718", dot: "#E8C987" },
  { id: "sage", name: "Sage", cover: "#E4EBE3", dot: "#6E8A72" },
  { id: "redthread", name: "The Red Thread", cover: "#F5EFE3", dot: "#A3292B" },
  { id: "bettertogether", name: "Better Together", cover: "#F7F2E9", dot: "#65775E" },
  { id: "deepam", name: "Deepam", cover: "#F4E7C8", dot: "#1A140E" },
  { id: "peony", name: "Peony", cover: "#F8E4E2", dot: "#7A2A3C" },
  { id: "burgundy", name: "Burgundy & gold", cover: "#4A0716", dot: "#F3DDA8" },
  { id: "post", name: "Inland post", cover: "#CFE2F2", dot: "#C8342B" },
  { id: "wine", name: "Wine & gold", cover: "#1A0C0A", dot: "#E8C987" },
  { id: "paper", name: "Blush paper", cover: "#F3E2D8", dot: "#6E4A42" },
  { id: "night", name: "Moonlit gold", cover: "#0B1226", dot: "#E9BE6A" },
  { id: "olive", name: "Tuscan olive", cover: "#F7F1E6", dot: "#66703F" },
  { id: "twilight", name: "Twilight", cover: "#2A221C", dot: "#E9D8B8" },
  { id: "starry", name: "Starry night", cover: "#1B3A7A", dot: "#F3D98A" },
];

function ceremonyLabel(template: Template, draft: InviteFields) {
  if ((draft.lines ?? "").trim().startsWith("[")) return template.meta.ceremony;
  const fallback = template.id === "aurelia" ? draft.title || "Wedding ceremony" : template.meta.ceremony;
  return eventName(draft.lines, "ceremonyName", fallback);
}

function receptionLabel(template: Template, draft: InviteFields) {
  if ((draft.lines ?? "").trim().startsWith("[")) return template.meta.reception ?? "";
  const fallback = template.id === "anna"
    ? "Reception & dinner"
      : template.id === "gazal"
      ? "Walima reception"
      : template.meta.reception ?? "";
  return eventName(draft.lines, "receptionName", fallback);
}

function splitNames(names: string) {
  const parts = names.split(/\s+&\s+/);
  return { first: parts[0] ?? "", second: parts.slice(1).join(" & ") };
}

function joinNames(first: string, second: string, couple: boolean) {
  if (!couple || !second) return first;
  return `${first} & ${second}`;
}

function swatchForAnna(theme: AnnaTheme) {
  if (theme === "sage") return "emerald";
  if (theme === "dusk") return "midnight";
  return "terracotta";
}

function sectionHelp(id: string, configurable: boolean) {
  if (!configurable) return "Stays with this design.";
  if (HIDEABLE.has(id)) return "Turn off to leave it off the invitation.";
  if (id === "rsvp") return "Set the reply date under RSVP.";
  if (id === "ceremony" || id === "when") return "Edit the time and place under Functions.";
  if (id === "programme" || id === "story" || id === "house" || id === "travel") return "Edit this copy under Functions. Photographs, when this design has them, are under Design.";
  return "Edit the wording under Details.";
}

function sectionsFor(template: Template, draft: InviteFields): Section[] {
  return template.meta.components.map((component) => ({
    id: component.id,
    label: component.label,
    help: sectionHelp(component.id, component.configurable),
    configurable: component.configurable,
    on:
      component.id === "dress"
        ? Boolean(draft.dress)
        : component.id === "reception"
          ? Boolean(draft.receptionVenue || draft.receptionTime)
          : component.id === "message"
            ? Boolean(draft.message)
            : component.id === "titleart"
              ? titleArtOn(draft.lines)
              : true,
  }));
}

function splitModel(model: Model) {
  const on = (id: string) => model.sections.find((item) => item.id === id)?.on !== false;
  return splitFields(model.draft, (id) => (id === "reception" ? on(id) && model.receptionOn : on(id)));
}

function shownFields(model: Model): InviteFields {
  return splitModel(model).shown;
}

function editorState(model: Model): EditorState {
  return {
    swatch: model.swatch,
    receptionOn: model.receptionOn,
    sections: model.sections.map((item) => ({ id: item.id, on: item.on })),
    hidden: splitModel(model).hidden,
  };
}

function sideOf(model: Model) {
  return { fields: shownFields(model), editor: editorState(model) };
}

function modelFromSaved(template: Template, fields: InviteFields, editor?: EditorState | null): Model {
  const merged = { ...sampleFor(template, fields.event), ...fields, ...editor?.hidden };
  if (template.id === "peace" && merged.detail === "Priya & Vivek") merged.detail = "Our guest";
  const base = sectionsFor(template, merged);
  const saved = new Map((editor?.sections ?? []).map((item) => [item.id, item.on]));
  return {
    draft: merged,
    receptionOn: editor?.receptionOn ?? Boolean(merged.receptionVenue || merged.receptionTime),
    swatch: editor?.swatch || template.meta.defaultTheme,
    sections: base.map((item) => (saved.has(item.id) ? { ...item, on: Boolean(saved.get(item.id)) } : item)),
  };
}

function localDraftKey(templateId: string) {
  return `invitesready.editor-draft.v1.${templateId}`;
}

function readLocal(templateId: string) {
  try {
    const raw = localStorage.getItem(localDraftKey(templateId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fields?: InviteFields; editor?: EditorState | null; at?: number };
    if (!parsed.fields) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Saving the same content again, as signing in does, does not count as an edit. */
function writeLocal(templateId: string, side: { fields: InviteFields; editor: EditorState }) {
  const before = readLocal(templateId);
  const same = before?.fields && sameDraft(side, { fields: before.fields, editor: before.editor });
  localStorage.setItem(localDraftKey(templateId), JSON.stringify({ ...side, at: (same && before.at) || Date.now() }));
}

function editedLabel(value: string | number | undefined) {
  const at = value ? new Date(value) : null;
  if (!at || Number.isNaN(at.getTime())) return "edited just now";
  return `edited ${at.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`;
}

function modelFor(template: Template, eventId: string | undefined): Model {
  const draft = sampleFor(template, eventId);
  const couple = readLocal(template.id) ? null : readCoupleNames();
  if (couple?.bride) draft.names = couple.groom ? `${couple.bride} & ${couple.groom}` : couple.bride;
  return {
    draft,
    receptionOn: Boolean(template.meta.reception && (draft.receptionVenue || draft.receptionTime)),
    swatch: template.meta.defaultTheme,
    sections: sectionsFor(template, draft),
  };
}

function Icon({ d, stroke = "currentColor" }: { d: string; stroke?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Editor({
  embedded = false,
  templateId: templateIdProp,
  eventId: eventIdProp,
  onInvite,
  onSummary,
}: {
  embedded?: boolean;
  templateId?: string;
  eventId?: string;
  onInvite?: (id: string) => void;
  onSummary?: (summary: { names: string; date: string; time: string; venue: string }) => void;
} = {}) {
  useFonts("Cormorant Garamond", "Pinyon Script");
  const { id: routeId } = useParams();
  const id = templateIdProp || routeId;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const template = getTemplate(id);
  const inviteQuery = embedded ? "" : (params.get("invite") ?? "");
  function keepFrom(path: string) {
    const from = params.get("from");
    if (!from) return path;
    return `${path}${path.includes("?") ? "&" : "?"}from=${encodeURIComponent(from)}`;
  }
  const eventQuery = eventIdProp || params.get("event") || undefined;
  const { owns, purchase, grant, remember, invites, ready: libraryReady, loadInvites } = useLibrary();
  useEffect(() => {
    if (embedded || !template) return;
    trackStartDesign(template);
  }, [embedded, template]);
  useEffect(() => {
    loadInvites();
  }, [loadInvites]);
  const onInviteRef = useRef(onInvite);
  const onSummaryRef = useRef(onSummary);
  onInviteRef.current = onInvite;
  onSummaryRef.current = onSummary;
  const { signedIn, host } = useSession();
  const [model, setModel] = useState<Model | null>(() => {
    if (!template || inviteQuery) return null;
    const local = readLocal(template.id);
    if (local?.fields) return modelFromSaved(template, local.fields, local.editor);
    return modelFor(template, eventQuery);
  });
  const [past, setPast] = useState<Model[]>([]);
  const [future, setFuture] = useState<Model[]>([]);
  const [saveLabel, setSaveLabel] = useState(inviteQuery ? "Opening your invitation…" : template && readLocal(template.id) ? "Saved on this device" : "Draft");
  const [tab, setTab] = useState<Tab>("Details");
  const [sheet, setSheet] = useState(true);
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [expanded, setExpanded] = useState(false);
  const [guestPreview, setGuestPreview] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState(false);
  const [paid, setPaid] = useState<{ amount: number; coupon?: string }>({ amount: 0 });
  const [pubPhase, setPubPhase] = useState<"idle" | "loading" | "done">("idle");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [toastTone, setToastTone] = useState<NoticeTone>("ok");
  const [showQr, setShowQr] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState<"save" | "publish" | "upload">("publish");
  const [playing, setPlaying] = useState(false);
  const [preview, setPreview] = useState("");
  const [songLength, setSongLength] = useState(0);
  const [placeQuery, setPlaceQuery] = useState("");
  const [places, setPlaces] = useState<PlaceHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [audioBusy, setAudioBusy] = useState(false);
  const [inviteLang, setInviteLang] = useState<ThiruvizhaLang>("both");
  const [engageLang, setEngageLang] = useState<"en" | "ml">("en");
  const [scale, setScale] = useState(1);
  const [innerHeight, setInnerHeight] = useState(1600);
  const modelRef = useRef(model);
  const inviteIdRef = useRef(inviteQuery);
  const statusRef = useRef<"draft" | "live">("draft");
  const codeRef = useRef("");
  const dirtyRef = useRef(false);
  const creatingRef = useRef<Promise<void> | null>(null);
  const resumedRef = useRef(false);
  const persistRef = useRef<() => Promise<void>>(async () => undefined);
  const beginPublishRef = useRef<() => void>(() => undefined);
  const resumePublish = useRef(false);
  const [choosing, setChoosing] = useState(false);
  const [draftChoice, setDraftChoice] = useState<InviteRecord | null>(null);
  const settled = useRef<{ promise: Promise<void>; done: () => void } | null>(null);
  const openedSaved = useRef(false);
  const resumeUpload = useRef<(() => Promise<void>) | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const photoSlot = useRef(0);
  const audioPickRef = useRef<HTMLInputElement>(null);
  modelRef.current = model;

  useEffect(() => {
    if (!template || !inviteQuery) return;
    if (inviteIdRef.current === inviteQuery && modelRef.current) return;
    let cancel = false;
    setSaveLabel("Opening your invitation…");
    getInviteRecord(inviteQuery)
      .then((record) => {
        if (cancel) return;
        if (record.templateId !== template.id) {
          if (!embedded) navigate(keepFrom(`/create/${record.templateId}?invite=${record.id}`), { replace: true });
          return;
        }
        inviteIdRef.current = record.id;
        statusRef.current = record.status === "live" ? "live" : "draft";
        codeRef.current = record.code;
        dirtyRef.current = false;
        setModel(modelFromSaved(template, record.fields, record.editor));
        setSaveLabel(statusRef.current === "live" ? "Saved" : "Draft saved");
        if (statusRef.current === "live") setLink(guestInviteUrl(record.code, template.id));
      })
      .catch(() => {
        if (cancel) return;
        setSaveLabel("Could not open that invitation");
        if (!modelRef.current) setModel(modelFor(template, eventQuery));
      });
    return () => {
      cancel = true;
    };
  }, [template, inviteQuery, navigate, params]);

  /** True until we know whether this account already has a draft of this design. Nothing is saved to it before that. */
  function mustSettle() {
    return !resumedRef.current && !inviteIdRef.current && !inviteQuery && params.get("fresh") !== "1";
  }

  function settle() {
    if (!mustSettle()) return Promise.resolve();
    if (!settled.current) {
      let done: () => void = () => undefined;
      const promise = new Promise<void>((resolve) => { done = resolve; });
      settled.current = { promise, done };
    }
    return settled.current.promise;
  }

  function finishSettling() {
    resumedRef.current = true;
    settled.current?.done();
    settled.current = null;
  }

  function openSaved(record: InviteRecord) {
    if (!template) return;
    inviteIdRef.current = record.id;
    codeRef.current = record.code;
    statusRef.current = record.status === "live" ? "live" : "draft";
    dirtyRef.current = false;
    openedSaved.current = true;
    const next = modelFromSaved(template, record.fields, record.editor);
    modelRef.current = next;
    setModel(next);
    setPast([]);
    setFuture([]);
    setSaveLabel("Draft saved");
    localStorage.removeItem(localDraftKey(template.id));
    onInviteRef.current?.(record.id);
    finishSettling();
    if (!embedded) navigate(keepFrom(`/create/${template.id}?invite=${record.id}`), { replace: true });
  }

  /** The draft on this device goes on as its own invitation. The one on the account is left alone. */
  function keepThisDevice() {
    setDraftChoice(null);
    dirtyRef.current = true;
    finishSettling();
    void persistRef.current();
  }

  /** The draft on this device is saved as its own draft first, then the one on the account opens. */
  async function continueSaved(record: InviteRecord) {
    const current = modelRef.current;
    if (!current || !template) return;
    setChoosing(true);
    try {
      const { fields, editor } = sideOf(current);
      const other = await saveDraft(template.id, fields, editor);
      trackSaveDraft(other, template.id);
      setDraftChoice(null);
      openSaved(record);
      remember(other);
      notify("Your other version is kept under Drafts.");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not save this version. Try again.", "bad");
    } finally {
      setChoosing(false);
    }
  }

  useEffect(() => {
    if (resumedRef.current || !template || !signedIn || !libraryReady || inviteQuery || params.get("fresh") === "1") return;
    const local = Boolean(readLocal(template.id)?.fields);
    const existing = inviteIdRef.current ? undefined : invites.find((item) => item.templateId === template.id && item.status === "draft");
    const saveOwn = () => {
      finishSettling();
      if (!local && !dirtyRef.current) return;
      dirtyRef.current = true;
      void persistRef.current();
    };
    if (!existing) {
      saveOwn();
      return;
    }
    let cancel = false;
    getInviteRecord(existing.id)
      .then((record) => {
        const current = modelRef.current;
        if (cancel || resumedRef.current || !current) return;
        if (!local && !dirtyRef.current) return openSaved(record);
        const samples = template.events.flatMap((event) => {
          const sample = modelFor(template, event);
          return [sample, { ...sample, draft: { ...sample.draft, names: sampleFor(template, event).names } }];
        });
        const saved = sideOf(modelFromSaved(template, record.fields, record.editor));
        if (draftDecision(sideOf(current), saved, samples.map(sideOf)) === "saved") openSaved(record);
        else setDraftChoice(record);
      })
      .catch(() => {
        // The saved draft could not be read, so it is left alone. This one is saved on its own.
        if (!cancel && !resumedRef.current) saveOwn();
      });
    return () => { cancel = true; };
  }, [template, signedIn, libraryReady, inviteQuery, invites, navigate, params, remember]);

  useEffect(() => {
    if (!model) return;
    if (!dirtyRef.current) return;
    const timer = window.setTimeout(() => {
      void persistRef.current();
    }, 700);
    return () => window.clearTimeout(timer);
  }, [model, signedIn, inviteQuery]);

  useEffect(() => {
    const flush = () => {
      if (dirtyRef.current) void persistRef.current();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  useEffect(() => {
    if (!embedded || !model) return;
    onSummaryRef.current?.({
      names: model.draft.names,
      date: model.draft.date,
      time: model.draft.time,
      venue: model.draft.venue,
    });
  }, [embedded, model]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 5200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!expanded && !guestPreview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setExpanded(false);
      setGuestPreview(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, guestPreview]);

  useEffect(() => {
    if (!publishOpen) return;
    const dialog = document.querySelector<HTMLElement>(".ed-dialog");
    dialog?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPublishOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [publishOpen]);

  useEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner || device !== "desktop") return;
    const measure = () => {
      setScale(Math.min(1, frame.clientWidth / 1040));
      setInnerHeight(inner.scrollHeight || 1600);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [device, model, tab]);

  persistRef.current = async () => {
    if (!modelRef.current || !template || !dirtyRef.current) return;
    if (getToken() && mustSettle()) {
      // Kept on this device while we check the account, in case the page closes first.
      writeLocal(template.id, sideOf(modelRef.current));
      await settle();
    }
    const current = modelRef.current;
    if (!current || !dirtyRef.current) return;
    dirtyRef.current = false;
    const { fields, editor } = sideOf(current);
    if (!getToken()) {
      writeLocal(template.id, { fields, editor });
      setSaveLabel("Saved on this device");
      return;
    }
    setSaveLabel("Saving…");
    try {
      if (!inviteIdRef.current) {
        if (!creatingRef.current) {
          creatingRef.current = saveDraft(template.id, fields, editor).then((saved) => {
            inviteIdRef.current = saved.id;
            codeRef.current = saved.code;
            statusRef.current = saved.status === "live" ? "live" : "draft";
            trackSaveDraft(saved, template.id);
            remember(saved);
            localStorage.removeItem(localDraftKey(template.id));
            onInviteRef.current?.(saved.id);
            if (!embedded) navigate(keepFrom(`/create/${template.id}?invite=${saved.id}`), { replace: true });
          });
        }
        await creatingRef.current;
        creatingRef.current = null;
      }
      const latest = modelRef.current;
      if (inviteIdRef.current && latest) {
        const nextFields = shownFields(latest);
        const nextEditor = editorState(latest);
        try {
          const saved = await updateInvite(inviteIdRef.current, template.id, nextFields, nextEditor);
          trackSaveDraft(saved, template.id);
          remember(saved);
          localStorage.removeItem(localDraftKey(template.id));
        } catch (reason) {
          if (!(reason instanceof Error) || reason.message !== "Invitation not found.") throw reason;
          inviteIdRef.current = "";
          const saved = await saveDraft(template.id, nextFields, nextEditor);
          inviteIdRef.current = saved.id;
          codeRef.current = saved.code;
          statusRef.current = saved.status === "live" ? "live" : "draft";
          trackSaveDraft(saved, template.id);
          remember(saved);
          localStorage.removeItem(localDraftKey(template.id));
          onInviteRef.current?.(saved.id);
        }
      }
      setSaveLabel(statusRef.current === "live" ? "Saved" : "Draft saved");
    } catch (reason) {
      creatingRef.current = null;
      dirtyRef.current = true;
      setSaveLabel("Could not save");
      setToastTone("bad");
      setToast(reason instanceof Error ? reason.message : "Could not save this invitation.");
    }
  };

  useEffect(() => {
    if (embedded || !template || !signedIn || !model || resumePublish.current) return;
    let pending = "";
    try {
      pending = sessionStorage.getItem("invitesready.publish-after-login") || "";
    } catch {
      return;
    }
    if (pending !== template.id) return;
    resumePublish.current = true;
    try {
      sessionStorage.removeItem("invitesready.publish-after-login");
    } catch {
      /* The flag is already consumed in memory. */
    }
    beginPublishRef.current();
  }, [embedded, template, signedIn, model]);

  const libraryPick = librarySong(model?.draft.audio || "");

  useEffect(() => {
    if (!libraryPick) {
      setSongLength(0);
      return;
    }
    const probe = new Audio(libraryPick.src);
    probe.preload = "metadata";
    const read = () => setSongLength(Number.isFinite(probe.duration) ? probe.duration : 0);
    probe.addEventListener("loadedmetadata", read);
    return () => {
      probe.removeEventListener("loadedmetadata", read);
      probe.src = "";
    };
  }, [libraryPick]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!playing || !preview) {
      audio.pause();
      return;
    }
    const wanted = assetUrl(songFile(preview));
    if (audio.getAttribute("src") !== wanted) audio.src = wanted;
    const start = clipStart(preview);
    const seek = () => {
      if (Math.abs(audio.currentTime - start) > 0.35) audio.currentTime = start;
    };
    if (audio.readyState >= 1) seek();
    else audio.addEventListener("loadedmetadata", seek, { once: true });
    void audio.play().catch(() => setPlaying(false));
  }, [playing, preview]);

  if (!template) return embedded ? null : <Navigate to="/" replace />;
  if (!model) return <div className="ed-root"><p className="ed-save wait-line"><Spinner /> Opening your invitation…</p></div>;

  const adminTest = host?.admin === true;
  const needsPay = !adminTest && !owns(template.id, template.free);
  const draft = model.draft;
  const event = getEvent(draft.event);
  const couple = template.meta.names === "couple";
  const names = splitNames(draft.names);
  const title = `${draft.names.trim() || template.name} — ${event.label}`;
  const previewFields = shownFields(model);
  const functions: FnKind[] = template.meta.reception && model.receptionOn ? ["main", "reception"] : ["main"];
  const namedLines = template.id !== "shaadi" && !(draft.lines ?? "").trim().startsWith("[");
  const photoShots = template.id === "shaadi" ? shaadiPhotoShots(draft.lines, template.meta.shots) : template.meta.shots;
  const captions = photoNotes(draft.notes, photoShots);
  const themeName = template.meta.themes.find((item) => item.id === model.swatch)?.name ?? "This design";
  const nameLabel = isWishTemplate(template) ? "Your name" : template.meta.names === "child" ? "Child's name" : template.meta.names === "family" ? "Family name" : "Your name";
  const tabs = TABS.filter((item) => {
    if (item.id === "Music") return true;
    if (item.id === "Functions") return hasComponent(template, "ceremony");
    if (item.id === "RSVP") return hasComponent(template, "rsvp");
    return true;
  });
  const stepIndex = Math.max(0, tabs.findIndex((item) => item.id === tab));
  const nextTab = tabs[stepIndex + 1];

  function notify(message: string, tone: NoticeTone = "ok") {
    setToastTone(tone);
    setToast(message);
  }

  async function beginPublish() {
    setError("");
    dirtyRef.current = true;
    if (!getToken()) {
      if (!template) return;
      try {
        await persistRef.current();
      } catch {
        /* The draft is still on this device. Sign-in can continue. */
      }
      try {
        sessionStorage.setItem("invitesready.publish-after-login", template.id);
      } catch {
        /* Sign-in still works if the browser blocks session storage. */
      }
      const nextPath = inviteIdRef.current
        ? `/create/${template.id}?invite=${inviteIdRef.current}`
        : params.get("fresh") === "1"
          ? `/create/${template.id}?fresh=1`
          : `/create/${template.id}`;
      navigate(`/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }
    void persistRef.current();
    openedSaved.current = false;
    await settle();
    if (openedSaved.current) {
      notify("This is your saved draft. Publish it when you are ready.");
      return;
    }
    if (statusRef.current === "live" && codeRef.current && template) {
      setLink(guestInviteUrl(codeRef.current, template.id));
      setGuestPreview(false);
      setLiveOpen(true);
      return;
    }
    if (template && missingChecks(template, modelRef.current?.draft ?? draft).length) {
      setCheckOpen(true);
      return;
    }
    if (await ownsNow()) {
      void showLive();
      return;
    }
    setPayOpen(true);
  }

  async function continuePublish() {
    setCheckOpen(false);
    if (await ownsNow()) {
      void showLive();
      return;
    }
    setPayOpen(true);
  }

  beginPublishRef.current = () => {
    void beginPublish();
  };

  function update(patch: Partial<Model>) {
    const current = modelRef.current;
    if (!current) return;
    setPast((items) => [...items.slice(-40), current]);
    setFuture([]);
    setModel({ ...current, ...patch });
    dirtyRef.current = true;
    if (template) trackFirstEdit(template);
  }

  function shotLimit(lines: string | undefined) {
    if (!template) return 0;
    if (template.id !== "shaadi") return template.meta.shots.length;
    return SHAADI_STORY_COUNT + festivitiesOf(lines).length + 1;
  }

  function patchFestivity(index: number, patch: Partial<ShaadiFunction>) {
    const next = festivitiesOf(draft.lines).map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item));
    patchDraft({ lines: JSON.stringify(next) });
  }

  function removeFestivity(index: number) {
    const current = modelRef.current;
    if (!current || !template) return;
    const items = festivitiesOf(current.draft.lines).filter((_, itemIndex) => itemIndex !== index);
    const photos = [...(current.draft.photos ?? [])];
    const photoIndex = SHAADI_STORY_COUNT + index;
    if (photoIndex < photos.length) photos.splice(photoIndex, 1);
    const name = festivitiesOf(current.draft.lines)[index]?.name || "celebration";
    const notes = spliceNotes(current.draft.notes, shaadiPhotoShots(current.draft.lines, template.meta.shots), photoIndex, 1);
    patchDraft({ lines: JSON.stringify(items), photos, notes });
    notify(`${name} removed. Use undo to bring it back.`, "warn");
  }

  function addFestivity() {
    const current = modelRef.current;
    if (!current || !template) return;
    const items = festivitiesOf(current.draft.lines);
    const photos = [...(current.draft.photos ?? [])];
    const insertAt = SHAADI_STORY_COUNT + items.length;
    if (photos.length > insertAt) photos.splice(insertAt, 0, "");
    const notes = spliceNotes(current.draft.notes, shaadiPhotoShots(current.draft.lines, template.meta.shots), insertAt, 0, { title: "New celebration", text: "" });
    patchDraft({
      lines: JSON.stringify([...items, { day: "", name: "New celebration", hindi: "", when: "", venue: "", dress: "" }]),
      photos,
      notes,
    });
  }

  function patchDraft(partial: Partial<InviteFields>) {
    const current = modelRef.current;
    if (!current) return;
    update({ draft: { ...current.draft, ...partial } });
  }

  function undo() {
    setPast((items) => {
      if (!items.length || !modelRef.current) return items;
      const previous = items[items.length - 1];
      setFuture((next) => [modelRef.current as Model, ...next]);
      setModel(previous);
      dirtyRef.current = true;
      if (template) trackFirstEdit(template);
      return items.slice(0, -1);
    });
  }

  function redo() {
    setFuture((items) => {
      if (!items.length || !modelRef.current) return items;
      const next = items[0];
      setPast((history) => [...history.slice(-40), modelRef.current as Model]);
      setModel(next);
      dirtyRef.current = true;
      if (template) trackFirstEdit(template);
      return items.slice(1);
    });
  }

  function chooseEvent(next: EventId) {
    const current = modelRef.current;
    if (!current || !template) return;
    const fresh = sampleFor(template, next);
    update({
      draft: {
        ...fresh,
        date: current.draft.date,
        time: current.draft.time,
        venue: current.draft.venue,
        address: current.draft.address,
        rsvpBy: current.draft.rsvpBy,
        hostEmail: current.draft.hostEmail,
        lat: current.draft.lat,
        lng: current.draft.lng,
        photos: current.draft.photos,
        notes: current.draft.notes,
        audio: current.draft.audio,
      },
      receptionOn: Boolean(fresh.receptionVenue || fresh.receptionTime),
    });
  }

  /** Files belong to an account. A signed-out host signs in first, then the same file carries on. */
  function signInToUpload(upload: () => Promise<void>) {
    if (getToken()) return false;
    resumeUpload.current = upload;
    askToSignIn("upload");
    return true;
  }

  async function setPhoto(index: number, file: File) {
    if (!modelRef.current || !template || uploading != null) return;
    if (signInToUpload(() => setPhoto(index, file))) return;
    setUploading(index);
    try {
      const url = await uploadMedia(file);
      const current = modelRef.current;
      if (!current) return;
      const next = [...(current.draft.photos ?? [])];
      const limit = shotLimit(current.draft.lines);
      while (next.length < limit) next.push("");
      next[index] = url;
      const shots = template.id === "shaadi" ? shaadiPhotoShots(current.draft.lines, template.meta.shots) : template.meta.shots;
      const notes = photoNotes(current.draft.notes, shots).map((item, itemIndex) =>
        itemIndex === index ? { title: item.title, text: item.text } : item,
      );
      patchDraft({ photos: next.slice(0, limit), notes: notesJson(notes) });
      setError("");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not add that photo.", "bad");
    } finally {
      setUploading(null);
    }
  }

  function patchNote(index: number, patch: Partial<PhotoNote>) {
    const current = modelRef.current;
    if (!current || !template) return;
    const shots = template.id === "shaadi" ? shaadiPhotoShots(current.draft.lines, template.meta.shots) : template.meta.shots;
    const next = photoNotes(current.draft.notes, shots).map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    );
    patchDraft({ notes: notesJson(next) });
  }

  function clearPhoto(index: number) {
    const current = modelRef.current;
    if (!current || !template) return;
    const next = [...(current.draft.photos ?? [])];
    while (next.length <= index) next.push("");
    next[index] = "";
    const shots = template.id === "shaadi" ? shaadiPhotoShots(current.draft.lines, template.meta.shots) : template.meta.shots;
    const notes = photoNotes(current.draft.notes, shots).map((item, itemIndex) =>
      itemIndex === index ? { title: item.title, text: item.text } : item,
    );
    patchDraft({ photos: next, notes: notesJson(notes) });
  }

  async function addAudio(file: File) {
    if (audioBusy) return;
    if (signInToUpload(() => addAudio(file))) return;
    setAudioBusy(true);
    try {
      const audio = await uploadMedia(file);
      patchDraft({ audio });
      setPreview("");
      setPlaying(false);
      setError("");
    } catch (reason) {
      notify(reason instanceof Error ? reason.message : "Could not add that audio.", "bad");
    } finally {
      setAudioBusy(false);
    }
  }

  function chooseAudio(src: string) {
    audioRef.current?.pause();
    setPlaying(false);
    setPreview("");
    patchDraft({ audio: src ? withClip(src, 0) : "" });
  }

  function setClip(start: number) {
    const song = librarySong(draft.audio);
    if (!song) return;
    const next = withClip(song.src, start);
    patchDraft({ audio: next });
    setPreview((current) => (songFile(current) === song.src ? next : current));
  }

  function togglePreview(src: string) {
    if (!src) {
      notify("Add a song file first, or choose one from the library.", "warn");
      return;
    }
    if (songFile(preview) === songFile(src) && playing) {
      setPlaying(false);
      return;
    }
    setPreview(src);
    setPlaying(true);
  }

  function toggleSection(id: string) {
    if (!model) return;
    const section = model.sections.find((item) => item.id === id);
    if (!section?.configurable || !HIDEABLE.has(id)) {
      notify(section?.configurable ? "Edit this piece in the other tabs. It stays on the invitation." : "This piece stays with the design.", "warn");
      return;
    }
    const on = !section.on;
    update({
      draft: id === "titleart" ? { ...model.draft, lines: withTitleArt(model.draft.lines, on) } : model.draft,
      sections: model.sections.map((item) => (item.id === id ? { ...item, on } : item)),
      receptionOn: id === "reception" ? on : model.receptionOn,
    });
  }

  function pickSwatch(swatchId: string) {
    if (!template) return;
    if (template.meta.themes.some((item) => item.id === swatchId)) {
      update({ swatch: swatchId });
      return;
    }
    notify("This invitation keeps its own colours.", "warn");
  }

  async function publish() {
    const current = modelRef.current;
    if (!current || !template) return false;
    if (!getToken()) {
      setAuthIntent("publish");
      setAuthOpen(true);
      return false;
    }
    const fields = shownFields(current);
    const needsDate = usesField(template, "date");
    if (!fields.names.trim() || (needsDate && !fields.date)) {
      const message = needsDate ? "Add the names and a date before publishing." : "Add your name before publishing.";
      setError(message);
      notify(message, "bad");
      return false;
    }
    setPubPhase("loading");
    try {
      dirtyRef.current = true;
      await persistRef.current();
      if (!inviteIdRef.current) {
        const message = "Could not save this invitation.";
        setError(message);
        notify(message, "bad");
        return false;
      }
      if (statusRef.current === "live") {
        setError("");
        setLink(guestInviteUrl(codeRef.current, template.id));
        setShowQr(false);
        return true;
      }
      const saved = await publishSaved(inviteIdRef.current);
      statusRef.current = "live";
      codeRef.current = saved.code;
      remember(saved);
      setError("");
      setSaveLabel("Saved");
      setPubPhase("done");
      setLink(guestInviteUrl(saved.code, template.id));
      setShowQr(false);
      setGuestPreview(false);
      setLiveOpen(true);
      await hold();
      setSaveLabel("Saved");
      trackPublish(template);
      return true;
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not publish.";
      setError(message);
      notify(message, "bad");
      return false;
    } finally {
      setPubPhase("idle");
    }
  }

  async function showLive() {
    setPayOpen(false);
    setPublishOpen(false);
    const ok = await publish();
    if (!ok) return;
    setGuestPreview(false);
    setLiveOpen(true);
  }

  async function ownsNow(fresh = false) {
    if (!template) return false;
    if (host?.admin) return true;
    if (template.free) return true;
    if (!fresh && libraryReady && owns(template.id, false)) return true;
    try {
      const purchased = await listPurchases();
      if (purchased.includes(template.id)) {
        grant(template.id);
        return true;
      }
    } catch {
      return libraryReady && owns(template.id, false);
    }
    return false;
  }

  function askToSignIn(intent: "save" | "publish" | "upload") {
    setAuthIntent(intent);
    setAuthOpen(true);
  }

  async function onSignedIn() {
    setAuthOpen(false);
    dirtyRef.current = true;
    const saving = persistRef.current();
    const upload = resumeUpload.current;
    resumeUpload.current = null;
    if (upload) {
      await saving;
      await upload();
      return;
    }
    if (authIntent === "publish") {
      openedSaved.current = false;
      await settle();
      if (openedSaved.current) return;
      if (await ownsNow(true)) void showLive();
      else setPayOpen(true);
    }
  }

  async function copyLink() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    notify("Link copied.");
  }

  const fromPublic = params.get("from") === "template" || params.get("from") === "browse";
  const backTo = params.get("from") === "template"
    ? `/template/${template.id}`
    : !signedIn || fromPublic
      ? "/browse"
      : "/templates";

  const liveWhen = usesField(template, "date")
    ? (draft.date ? formatShortDate(draft.date).toUpperCase() : "Date not set")
    : (draft.title.trim() || "Merry Christmas");

  const editor = (
    <div className={`ed-root ed-shell${embedded ? " ed-embedded" : ""}${sheet ? " ed-sheet" : ""}${!embedded && !signedIn ? " ed-as-guest" : ""}${expanded || guestPreview ? " is-expanded" : ""}${guestPreview ? " is-guest-preview" : ""}`}>
      <header className="ed-top">
        <div className="ed-brand">
          {embedded ? null : (
          <Link className="ed-back" to={backTo} aria-label="Back to templates">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2c1b22" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </Link>
          )}
          <div>
            <div className="ed-title">{title}</div>
            <div className="ed-save">
              {saveLabel === "Saving…" || saveLabel.startsWith("Opening") ? <Spinner /> : <span className="ed-dot" />}
              {saveLabel}
            </div>
          </div>
        </div>
        <div className="ed-tools">
          <button type="button" className="ed-iconbtn" aria-label="Undo" disabled={!past.length} onClick={undo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 14L4 9l5-5" />
              <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
            </svg>
          </button>
          <button type="button" className="ed-iconbtn ed-redo" aria-label="Redo" disabled={!future.length} onClick={redo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 14l5-5-5-5" />
              <path d="M20 9H9a5 5 0 0 0 0 10h3" />
            </svg>
          </button>
          <div className="ed-device" role="group" aria-label="Preview device">
            <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>
              Mobile
            </button>
            <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
              Desktop
            </button>
          </div>
        </div>
        <div className="ed-actions">
          {signedIn || embedded ? null : (
            <>
              <span className="ed-guest">Guest view</span>
              <button type="button" className="ed-iconbtn" onClick={() => askToSignIn("save")}>
                Save
              </button>
            </>
          )}
          {embedded ? null : (
          <button type="button" className="ed-publish" onClick={() => { void beginPublish(); }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20z" />
            </svg>
            {statusRef.current === "live" ? (
              <span>Share</span>
            ) : (
              <>
                <span className="ed-pub-long">Publish & share</span>
                <span className="ed-pub-short">Publish</span>
              </>
            )}
          </button>
          )}
        </div>
      </header>
      {embedded ? null : (
        <>
          <Breadcrumbs
            className="ed-crumbs"
            items={!signedIn || fromPublic
              ? [
                  { label: "Home", to: "/" },
                  { label: "Templates", to: "/browse" },
                  { label: template.name },
                ]
              : [
                  { label: "Dashboard", to: "/studio" },
                  { label: "Templates", to: "/templates" },
                  { label: template.name },
                ]}
          />
          {signedIn ? null : <div className="ed-guest-strip">Designing as a guest · {saveLabel === "Draft" ? "your changes save on this phone" : saveLabel.toLowerCase()}</div>}
        </>
      )}

      <div className="ed-body">
        <header className="ed-proto">
          <div className="ed-proto-mobile">
            <div className="ed-proto-bar">
              {embedded ? <span /> : (
                <Link className="ed-proto-back" to={backTo} aria-label="Back to templates"><BackIcon /></Link>
              )}
              <h1>Make it yours</h1>
              <button type="button" className="ed-proto-preview" onClick={() => setGuestPreview(true)}>Preview</button>
              {embedded ? null : (
                <button type="button" className="ed-proto-publish" onClick={() => { void beginPublish(); }}>
                  {statusRef.current === "live" ? "Share" : "Publish"}
                </button>
              )}
            </div>
            <div className="ed-proto-live">
              <img src={`/covers/${template.id}.webp`} alt="" />
              <div>
                <p>{template.name} · {link ? "live" : "draft"}</p>
                <strong>{draft.names.trim() || template.name}</strong>
                <span>{liveWhen}</span>
              </div>
            </div>
          </div>
          <div className="ed-proto-desk">
            {embedded ? <span /> : (
              <Link className="ed-proto-back" to={backTo} aria-label="Back to templates"><BackIcon /></Link>
            )}
            <p className="ed-proto-crumb">Templates <span>/</span> {template.name} <span>/</span> <b>Make it yours</b></p>
            <span className="ed-proto-saved"><CheckIcon />{signedIn ? saveLabel : "Autosaved"}</span>
            <button type="button" className="ed-proto-full" onClick={() => setGuestPreview(true)}>Full preview</button>
          </div>
        </header>
        <div className="ed-proto-main">
          <p className="ed-proto-kicker">Step {stepIndex + 1} of {tabs.length}</p>
          <h2 className="ed-proto-title">{tab}</h2>
          <div className="ed-proto-steps" role="tablist" aria-label="Editor sections">
            {tabs.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={tab === item.id ? "is-on" : index < stepIndex ? "is-done" : ""}
                onClick={() => setTab(item.id)}
              >
                {String(index + 1).padStart(2, "0")} {item.id}
              </button>
            ))}
          </div>
        <nav className="ed-rail" aria-label="Editor sections">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ed-tab"
              aria-current={tab === item.id ? "page" : undefined}
              aria-pressed={sheet && tab === item.id}
              onClick={() => {
                if (window.matchMedia("(max-width: 860px)").matches) setSheet((open) => (tab === item.id ? !open : true));
                setTab(item.id);
              }}
            >
              <Icon d={item.icon} stroke={sheet && tab === item.id ? "#2c1b22" : "#7a655c"} />
              <span>{item.id}</span>
            </button>
          ))}
        </nav>

        <aside className="ed-panel">
          <div className="ed-sheet-head">
            <span className="ed-grab" aria-hidden="true" />
            <div>
              <h2>{tab}</h2>
              <div className="ed-sheet-actions">
                <button type="button" className="ed-view" onClick={() => setExpanded(true)}>View invitation</button>
                <button type="button" className="ed-done" onClick={() => setSheet(false)}>
                  Done
                </button>
              </div>
            </div>
          </div>
          {tab === "Details" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>{isWishTemplate(template) ? "Wish details" : "Invitation details"}</h2>
                <p className="ed-lead">Only the wording this design actually prints.</p>
              </div>
              {isWishTemplate(template) ? null : (
              <div className="ed-field">
                <span className="ed-label">Occasion</span>
                <div className="ed-grid-2">
                  {template.events.map((eventId) => (
                    <button key={eventId} type="button" className="ed-chip" aria-pressed={draft.event === eventId} onClick={() => chooseEvent(eventId)}>
                      {getEvent(eventId).label}
                    </button>
                  ))}
                </div>
              </div>
              )}
              {usesField(template, "names") ? (
                <div className={couple ? "ed-grid-2" : "ed-field"}>
                  <div className="ed-field">
                    <label className="ed-label" htmlFor="ed-n1">{nameLabel}</label>
                    <input id="ed-n1" className="ed-input" value={names.first} onChange={(change) => patchDraft({ names: joinNames(change.target.value, names.second, couple) })} />
                  </div>
                  {couple ? (
                    <div className="ed-field">
                      <label className="ed-label" htmlFor="ed-n2">Partner's name</label>
                      <input id="ed-n2" className="ed-input" value={names.second} onChange={(change) => patchDraft({ names: joinNames(names.first, change.target.value, true) })} />
                    </div>
                  ) : null}
                </div>
              ) : null}
              {usesField(template, "hosts") ? (
                <div className="ed-field">
                  <label className="ed-label" htmlFor="ed-hosts">{template.meta.components.find((item) => item.id === "hosts")?.label ?? "Opening line"}</label>
                  <input id="ed-hosts" className="ed-input" value={draft.hosts} onChange={(change) => patchDraft({ hosts: change.target.value })} />
                </div>
              ) : null}
              {usesField(template, "title") ? (
                <div className="ed-field">
                  <label className="ed-label" htmlFor="ed-title">{template.meta.components.find((item) => item.id === "line")?.label ?? event.titleLabel}</label>
                  <textarea id="ed-title" className="ed-input" rows={3} value={draft.title} onChange={(change) => patchDraft({ title: change.target.value })} />
                </div>
              ) : null}
              {usesField(template, "detail") ? (
                <div className="ed-field">
                  <label className="ed-label" htmlFor="ed-detail">{template.meta.components.find((item) => item.id === "detail")?.label ?? "Detail"}</label>
                  <textarea id="ed-detail" className="ed-input" rows={3} value={draft.detail} onChange={(change) => patchDraft({ detail: change.target.value.slice(0, 500) })} />
                </div>
              ) : null}
              {usesField(template, "date") ? (
                <div className="ed-grid-2 ed-date">
                  <div className="ed-field">
                    <label className="ed-label" htmlFor="ed-date">Date</label>
                    <DateField id="ed-date" label="Date" value={draft.date} onChange={(date) => patchDraft({ date })} />
                  </div>
                  <div className="ed-field">
                    <label className="ed-label" htmlFor="ed-time">Time</label>
                    <TimeField id="ed-time" label="Time" value={draft.time} onChange={(time) => patchDraft({ time })} />
                  </div>
                </div>
              ) : null}
              {usesField(template, "message") ? (
                <div className="ed-field">
                  <label className="ed-label" htmlFor="ed-msg">{template.meta.components.find((item) => item.fields.includes("message"))?.label ?? "Welcome message"}</label>
                  <textarea id="ed-msg" rows={3} value={draft.message} onChange={(change) => patchDraft({ message: change.target.value.slice(0, 500) })} />
                  <span className="ed-count">{Math.min(draft.message.length, 500)}/500</span>
                </div>
              ) : null}
              <div className="ed-field">
                <span className="ed-label">Language</span>
                <div className="ed-grid-3">
                  {template.id === "thiruvizha" ? (
                    <>
                      <button type="button" className="ed-chip" aria-pressed={inviteLang === "en"} onClick={() => setInviteLang("en")}>English</button>
                      <button type="button" className="ed-chip" aria-pressed={inviteLang === "ta"} onClick={() => setInviteLang("ta")}>தமிழ்</button>
                      <button type="button" className="ed-chip" aria-pressed={inviteLang === "both"} onClick={() => setInviteLang("both")}>Bilingual</button>
                    </>
                  ) : template.style === "lotusengage" ? (
                    <>
                      <button type="button" className="ed-chip" aria-pressed={engageLang === "en"} onClick={() => setEngageLang("en")}>English</button>
                      <button type="button" className="ed-chip" lang="ml" aria-pressed={engageLang === "ml"} onClick={() => setEngageLang("ml")}>മലയാളം</button>
                    </>
                  ) : template.id === "cabin" || template.id === "giftroom" ? (
                    <>
                      {([
                        ["en", "English"],
                        ["ml", "മലയാളം"],
                      ] as const).map(([item, label]) => (
                        <button
                          key={item}
                          type="button"
                          className="ed-chip"
                          lang={item === "ml" ? "ml" : undefined}
                          aria-pressed={wishLangOf(draft) === item}
                          onClick={() => {
                            const next = defaultsForWishLang(item as WishLang, draft.title, draft.message);
                            patchDraft({ lines: item === "en" ? "" : item, title: next.title, message: next.message });
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      <button type="button" className="ed-chip" aria-pressed="true">English</button>
                      <button type="button" className="ed-chip" aria-pressed="false" onClick={() => notify("Malayalam and bilingual wording aren't available on this design.", "warn")}>മലയാളം</button>
                      <button type="button" className="ed-chip" aria-pressed="false" onClick={() => notify("Malayalam and bilingual wording aren't available on this design.", "warn")}>Bilingual</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "Functions" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>Functions</h2>
                <p className="ed-lead">
                  {isMultiFunction(template)
                    ? "Add each gathering. Guests see the time and place for every function."
                    : "This design shows one gathering. Pick a multi-function design if you need Haldi, Mehendi, or a reception as well."}
                </p>
              </div>
              {functions.map((kind) => {
                const isMain = kind === "main";
                return (
                  <div className="ed-fn" key={kind}>
                    <div className="ed-fn-head">
                      <input
                        className="ed-input"
                        aria-label="Function name"
                        readOnly={!namedLines}
                        value={isMain ? ceremonyLabel(template, draft) : receptionLabel(template, draft)}
                        onChange={(change) => {
                          if (!namedLines) return;
                          patchDraft({ lines: withEventName(draft.lines, isMain ? "ceremonyName" : "receptionName", change.target.value) });
                        }}
                      />
                      {isMain ? null : (
                        <button
                          type="button"
                          className="ed-remove"
                          aria-label={`Remove ${template.meta.reception}`}
                          onClick={() => {
                            update({
                              receptionOn: false,
                              sections: model.sections.map((item) => (item.id === "reception" ? { ...item, on: false } : item)),
                            });
                            notify(`${template.meta.reception} removed. Add it again to bring it back.`, "warn");
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a33b45" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                          </svg>
                        </button>
                      )}
                    </div>
                    <div className="ed-grid-2">
                      <DateField label="Date" value={draft.date} onChange={(date) => patchDraft({ date })} />
                      <TimeField
                        label="Time"
                        value={isMain ? draft.time : draft.receptionTime}
                        onChange={(time) => patchDraft(isMain ? { time } : { receptionTime: time })}
                      />
                    </div>
                    <label className="ed-field">
                      <span className="ed-label">Venue</span>
                      <input
                        className="ed-input"
                        aria-label="Venue"
                        placeholder="Venue"
                        value={isMain ? draft.venue : draft.receptionVenue}
                        onChange={(change) => patchDraft(isMain ? { venue: change.target.value } : { receptionVenue: change.target.value })}
                      />
                    </label>
                    <label className="ed-field">
                      <span className="ed-label">Town or city</span>
                      <input
                        className="ed-input"
                        aria-label="Address"
                        placeholder="Town or city"
                        value={isMain ? draft.address : draft.receptionAddress}
                        onChange={(change) => patchDraft(isMain ? { address: change.target.value } : { receptionAddress: change.target.value })}
                      />
                    </label>
                    {isMain && usesField(template, "map") ? (
                      <label className="ed-field">
                        <span className="ed-label">Google Maps link</span>
                        <input
                          className="ed-input"
                          aria-label="Google Maps link"
                          placeholder="Google Maps link"
                          value={draft.map}
                          onChange={(change) => patchDraft({ map: change.target.value })}
                        />
                      </label>
                    ) : null}
                  </div>
                );
              })}
              {usesField(template, "lines") && template.id !== "shaadi" ? <PackFields id={template.id} lines={draft.lines} date={draft.date} onChange={(lines) => patchDraft({ lines })} /> : null}
              {template.id === "shaadi" && usesField(template, "lines")
                ? festivitiesOf(draft.lines).map((item, index) => (
                    <div className="ed-fn" key={`${SHAADI_SHOTS[SHAADI_STORY_COUNT + index] ?? "festivity"}-${index}`}>
                      <div className="ed-fn-head">
                        <input className="ed-input" aria-label="Festivity name" value={item.name} onChange={(change) => patchFestivity(index, { name: change.target.value })} />
                        <button type="button" className="ed-remove" aria-label={`Remove ${item.name || "celebration"}`} onClick={() => removeFestivity(index)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a33b45" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                      <input className="ed-input" aria-label="Hindi name" placeholder="Hindi name" value={item.hindi} onChange={(change) => patchFestivity(index, { hindi: change.target.value })} />
                      <input className="ed-input" aria-label="Day" placeholder="Day" value={item.day} onChange={(change) => patchFestivity(index, { day: change.target.value })} />
                      <div className="ed-grid-2">
                        <input className="ed-input" aria-label="When" placeholder="When" value={item.when} onChange={(change) => patchFestivity(index, { when: change.target.value })} />
                        <input className="ed-input" aria-label="Dress" placeholder="Dress" value={item.dress} onChange={(change) => patchFestivity(index, { dress: change.target.value })} />
                      </div>
                      <input className="ed-input" aria-label="Venue" placeholder="Venue" value={item.venue} onChange={(change) => patchFestivity(index, { venue: change.target.value })} />
                      <p className="ed-lead">Photograph · {item.name || "this celebration"}, under Design</p>
                    </div>
                  ))
                : null}
              {template.id === "shaadi" && usesField(template, "lines") ? (
                <button type="button" className="ed-add" onClick={addFestivity}>+ Add a celebration</button>
              ) : null}
              {template.meta.reception ? (
                <button
                  type="button"
                  className="ed-add"
                  onClick={() => {
                    if (model.receptionOn) {
                      notify(`This invitation has ${template.meta.ceremony} and ${template.meta.reception}.`, "warn");
                      return;
                    }
                    update({
                      receptionOn: true,
                      sections: model.sections.map((item) => (item.id === "reception" ? { ...item, on: true } : item)),
                    });
                  }}
                >
                  + Add {template.meta.reception}
                </button>
              ) : null}
              {usesField(template, "lat") ? (
                <div className="ed-field">
                  <span className="ed-label">Find the ceremony on the map</span>
                  <div className="ed-search">
                    <input className="ed-input" value={placeQuery} placeholder="Search a venue or address" onChange={(change) => setPlaceQuery(change.target.value)} />
                    <button
                      type="button"
                      aria-busy={searching || undefined}
                      onClick={async () => {
                        if (!placeQuery.trim()) return;
                        setSearching(true);
                        try {
                          setPlaces(await searchPlaces(placeQuery.trim()));
                        } catch (reason) {
                          notify(reason instanceof Error ? reason.message : "Could not search places.", "bad");
                        } finally {
                          setSearching(false);
                        }
                      }}
                    >
                      {searching ? <Spinner /> : "Search"}
                      {searching ? <span className="spin-sr">Searching</span> : null}
                    </button>
                  </div>
                  <ul className="ed-places">
                    {places.map((place) => (
                      <li key={`${place.lat}-${place.lng}`}>
                        <button
                          type="button"
                          onClick={() => {
                            patchDraft({
                              venue: place.label.split(",")[0]?.trim() || place.label,
                              address: place.label,
                              lat: place.lat,
                              lng: place.lng,
                            });
                            setPlaces([]);
                          }}
                        >
                          {place.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "Design" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>Design</h2>
                <p className="ed-lead">Colours this design can change. Layout, type, motion and the opening stay with it.</p>
              </div>
              {template.meta.themes.length ? (
                <div className="ed-field">
                  <span className="ed-label">Colour theme · <span style={{ fontWeight: 500, color: "#7a655c" }}>{themeName}</span></span>
                  <div className="ed-swatches">
                    {template.meta.themes.map((theme) => {
                      const tone = SWATCHES.find((item) => item.id === theme.id);
                      return (
                        <button key={theme.id} type="button" className="ed-swatch" aria-label={theme.name} aria-pressed={model.swatch === theme.id} style={{ background: tone?.cover ?? "#F6F0E6" }} onClick={() => pickSwatch(theme.id)}>
                          <i style={{ background: tone?.dot ?? "#A44B32" }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="ed-lead">This invitation keeps its own colours.</p>
              )}
              {photoShots.length ? (
              <div className="ed-field">
                <span className="ed-label">Photographs</span>
                <div className="ed-shots">
                  {photoShots.map((shot, index) => {
                    const photo = draft.photos[index];
                    const lotusSample: Record<string, string> = {
                      "Footer photo": "/lotus/photo-6.webp",
                      "Opening background": "/lotus/opening-bg.webp",
                      "Sky background": "/lotus/sky-bg.webp",
                    };
                    const lotusHint: Record<string, string> = {
                      "Save the date photo": "Behind the garden on the save-the-date page. Hidden until you upload.",
                      "Footer photo": "The top of the closing page. A different example stays until you upload.",
                      "Opening background": "The view through the camera. The lotus pond stays until you upload.",
                      "Sky background": "The save-the-date page. The pastel sky stays until you upload.",
                    };
                    const sample = !photo && template.id === "lotus" ? lotusSample[shot.label] ?? "" : "";
                    const hint = template.id === "lotus" ? lotusHint[shot.label] ?? "" : "";
                    const caption = captions[index] ?? { title: shot.label, text: "" };
                    const crop = photoCrop(caption);
                    const busy = uploading === index;
                    return (
                      <div className={busy ? "ed-shot is-busy" : "ed-shot"} key={`${shot.label}-${index}`}>
                        {busy ? (
                          <span className="ed-shot-empty ed-shot-busy" role="status" aria-label={`Uploading ${shot.label}`}>
                            <Spinner />
                          </span>
                        ) : photo ? (
                          template.style === "lotusengage" ? (
                            <span className="ed-shot-thumb">
                              <img
                                src={assetUrl(photo)}
                                alt=""
                                style={{
                                  objectPosition: `${crop.x}% ${crop.y}%`,
                                  transform: crop.zoom > 1 ? `scale(${crop.zoom})` : undefined,
                                  transformOrigin: `${crop.x}% ${crop.y}%`,
                                }}
                              />
                            </span>
                          ) : <img src={assetUrl(photo)} alt="" />
                        ) : sample ? (
                          <img src={sample} alt="" />
                        ) : <span className="ed-shot-empty" aria-hidden="true" />}
                        <div className="ed-shot-copy">
                          {hint ? <p className="ed-lead">{hint}</p> : null}
                          <label>
                            <span>Title</span>
                            <input className="ed-input" aria-label={`Title for ${shot.label}`} value={caption.title} onChange={(event) => patchNote(index, { title: event.target.value })} />
                          </label>
                          <label>
                            <span>Description</span>
                            <input className="ed-input" aria-label={`Description for ${shot.label}`} value={caption.text} placeholder="A line about this photograph" onChange={(event) => patchNote(index, { text: event.target.value })} />
                          </label>
                          {template.style === "lotusengage" && photo ? (
                            <PhotoAdjust
                              src={assetUrl(photo)}
                              crop={crop}
                              place={index < 3 ? "In the window, after the camera opens" : "In Us, so far"}
                              onChange={(next) => patchNote(index, next)}
                            />
                          ) : null}
                          <div className="ed-shot-actions">
                            <button
                              type="button"
                              aria-label={`${photo ? "Replace" : "Upload"} ${shot.label}`}
                              disabled={uploading != null}
                              onClick={() => {
                                photoSlot.current = index;
                                photoRef.current?.click();
                              }}
                            >
                              {busy ? "Uploading…" : photo ? "Replace" : "Upload"}
                            </button>
                            {photo ? (
                              <button type="button" aria-label={`Remove ${shot.label}`} onClick={() => clearPhoto(index)}>
                                Remove
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <input
                  ref={photoRef}
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(change) => {
                    const file = change.target.files?.[0];
                    change.target.value = "";
                    if (file) void setPhoto(photoSlot.current, file);
                  }}
                />
              </div>
              ) : null}
            </div>
          ) : null}

          {tab === "Sections" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>Components</h2>
                <p className="ed-lead">Every piece on this design. Switches only hide pieces you can leave out.</p>
              </div>
              {model.sections.map((section) => {
                const hideable = section.configurable && HIDEABLE.has(section.id);
                return (
                  <div className={section.on ? "ed-row" : "ed-row off"} key={section.id}>
                    {hideable ? (
                      <input type="checkbox" checked={section.on} aria-label={`${section.on ? "Hide" : "Show"} ${section.label}`} onChange={() => toggleSection(section.id)} />
                    ) : null}
                    <div className="grow">
                      <b>{section.label}</b>
                      <small>{section.help}</small>
                    </div>
                  </div>
                );
              })}
              {usesField(template, "dress") ? (
                <div className="ed-field">
                  <label className="ed-label" htmlFor="ed-dress">Dress code</label>
                  <input id="ed-dress" className="ed-input" value={draft.dress} onChange={(change) => patchDraft({ dress: change.target.value })} />
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "RSVP" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>RSVP form</h2>
                <p className="ed-lead">Guests reply on this invitation. The reply date is saved with it.</p>
              </div>
              <div className="ed-field">
                <label className="ed-label" htmlFor="ed-dl">Reply by</label>
                <DateField id="ed-dl" label="Reply by" value={draft.rsvpBy} onChange={(rsvpBy) => patchDraft({ rsvpBy })} />
              </div>
              <p className="ed-lead">Replies stay on your dashboard. Email alerts are not available yet.</p>
              <div className="ed-row">
                <div className="grow">
                  <b>Reply on the page</b>
                  <small>
                    Guests reply on the page.
                    {template.meta.rsvp.meal ? " They can note a meal." : ""}
                    {template.meta.rsvp.song ? " They can request a song." : ""}
                    {template.meta.rsvp.maxGuests > 0 ? ` The form allows up to ${template.meta.rsvp.maxGuests}.` : ""}
                  </small>
                </div>
              </div>
            </div>
          ) : null}

          {tab === "Music" ? (
            <div className="ed-stack">
              <div className="ed-intro">
                <h2>Background music</h2>
                <p className="ed-lead">{template.id === "thiruvizha" ? "Choose a song, or leave the included nadaswaram. Drag the wave to choose where a library song starts. Guests start it from the music button." : "Choose a song from the library, or add your own. Drag the wave to choose where a library song starts. Guests start it from the music button."}</p>
              </div>
              <div className={draft.audio ? "ed-row ed-track" : "ed-row ed-track on"}>
                <button type="button" className="ed-play" aria-label="No music" disabled>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#b3a297" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
                </button>
                <div className="grow">
                  <b>{template.id === "thiruvizha" && !draft.audio ? "Nadaswaram" : "No music"}</b>
                  <small>{template.id === "thiruvizha" && !draft.audio ? "Included with this design" : "Silent"}</small>
                </div>
                <button type="button" className={draft.audio ? "ed-use" : "ed-use on"} onClick={() => chooseAudio("")}>
                  {draft.audio ? "Use" : "Selected"}
                </button>
              </div>
              {SONGS.map((song) => {
                const selected = songFile(draft.audio) === song.src;
                const active = songFile(preview) === song.src && playing;
                const rawStart = clipStart(draft.audio);
                const maxStart = songLength > 1 ? Math.floor(songLength) - 1 : 0;
                const start = songLength > 0 ? Math.min(rawStart, maxStart) : rawStart;
                return (
                  <div className={selected ? "ed-song on" : "ed-song"} key={song.src}>
                    <div className="ed-row ed-track">
                      <button type="button" className={active ? "ed-play on" : "ed-play"} aria-label={active ? `Pause ${song.name}` : `Play ${song.name}`} onClick={() => togglePreview(selected ? withClip(song.src, start) : withClip(song.src, 0))}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d={active ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5l11 7-11 7z"} />
                        </svg>
                      </button>
                      <div className="grow">
                        <b>{song.name}</b>
                        <small>{song.by}</small>
                      </div>
                      <button type="button" className={selected ? "ed-use on" : "ed-use"} onClick={() => chooseAudio(song.src)}>
                        {selected ? "Selected" : "Use"}
                      </button>
                    </div>
                    {selected ? (
                      <div className="ed-clip">
                        <ClipWave
                          src={song.src}
                          start={start}
                          duration={songLength}
                          playing={active}
                          audioRef={audioRef}
                          onStart={setClip}
                          onToggle={() => togglePreview(withClip(song.src, start))}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
              <div className={draft.audio && !librarySong(draft.audio) ? "ed-row ed-track on" : "ed-row ed-track"}>
                <button type="button" className={playing && preview && !librarySong(preview) ? "ed-play on" : "ed-play"} aria-label={playing && preview && !librarySong(preview) ? "Pause your song" : "Play your song"} onClick={() => togglePreview(draft.audio && !librarySong(draft.audio) ? draft.audio : "")}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5l11 7-11 7z"} />
                  </svg>
                </button>
                <div className="grow">
                  <b>Your song</b>
                  <small>{draft.audio && !librarySong(draft.audio) ? "Uploaded file" : "MP3, MPEG, or a link"}</small>
                </div>
                <button type="button" className={draft.audio && !librarySong(draft.audio) ? "ed-use on" : "ed-use"} disabled={audioBusy} onClick={() => audioPickRef.current?.click()}>
                  {audioBusy ? "Uploading…" : draft.audio && !librarySong(draft.audio) ? "Selected" : "Use"}
                </button>
              </div>
              <input
                ref={audioPickRef}
                hidden
                type="file"
                accept="audio/*,video/mpeg,.mp3,.mpeg,.mpg,.mp2"
                onChange={(change) => {
                  const file = change.target.files?.[0];
                  change.target.value = "";
                  if (file) void addAudio(file);
                }}
              />
              <div className="ed-field">
                <label className="ed-label" htmlFor="ed-audio">Or paste a link to a song</label>
                <input
                  id="ed-audio"
                  className="ed-input"
                  type="url"
                  placeholder="https://"
                  value={draft.audio.startsWith("http") ? draft.audio : ""}
                  onChange={(change) => patchDraft({ audio: change.target.value })}
                />
              </div>
              {preview || draft.audio ? <audio ref={audioRef} src={assetUrl(songFile(preview || draft.audio))} onEnded={() => setPlaying(false)} /> : null}
              <AudioClipGuard src={preview || draft.audio} />
            </div>
          ) : null}
        </aside>

        <div className="ed-proto-foot">
          <button
            type="button"
            className="ed-proto-next"
            onClick={() => {
              const index = tabs.findIndex((item) => item.id === tab);
              const next = tabs[index + 1];
              if (next) setTab(next.id);
              else setGuestPreview(true);
            }}
          >
            <span>{nextTab ? `Next — ${nextTab.id.toLowerCase()}` : "Preview my invitation"}</span>
            <b aria-hidden="true">{nextTab ? <ArrowIcon /> : <PlayIcon />}</b>
          </button>
          <p>{signedIn ? saveLabel : "Autosaved on this phone"}</p>
        </div>
        </div>

        <main className="ed-canvas">
          <aside className="ed-proto-livecopy">
            <p>Live preview · {template.name}</p>
            <strong>{draft.names.trim() || template.name}</strong>
            <span>{liveWhen}</span>
            <small>This is exactly how it opens on your guests' phones. Change anything on the left and it updates instantly.</small>
          </aside>
          <div className="ed-stage">
            <div className={device === "phone" ? "ed-frame ed-phone" : "ed-frame ed-desk"} ref={frameRef}>
              <button
                type="button"
                className="ed-expand"
                aria-pressed={expanded}
                aria-label={expanded ? "Leave full screen" : "View full screen"}
                onClick={() => setExpanded((open) => !open)}
              >
                {expanded ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                )}
              </button>
              <div className="ed-screen" style={device === "desktop" ? { height: innerHeight * scale } : undefined}>
                <div ref={innerRef} className="ed-zoom" style={device === "desktop" ? { width: 1040, transform: `scale(${scale})` } : undefined}>
                  {template.style === "gazal" ? (
                    <GazalInvite fields={previewFields} />
                  ) : template.style === "aurelia" ? (
                    <AureliaInvite fields={previewFields} />
                  ) : template.style === "anna" ? (
                    <AnnaInvite fields={previewFields} theme={annaThemeOf(model.swatch)} onTheme={(next) => update({ swatch: swatchForAnna(next) })} />
                  ) : template.style === "baptism2" ? (
                    <Baptism2Invite fields={previewFields} theme={baptism2ThemeOf(model.swatch)} />
                  ) : template.style === "vivah" ? (
                    <VivahInvite fields={previewFields} theme={vivahThemeOf(model.swatch)} />
                  ) : template.style === "beach" ? (
                    <BeachInvite fields={previewFields} theme={beachThemeOf(model.swatch)} />
                  ) : template.style === "botanica" ? (
                    <BotanicaInvite fields={previewFields} theme={botanicaThemeOf(model.swatch)} />
                  ) : template.style === "heavenly" ? (
                    <HeavenlyInvite fields={previewFields} />
                  ) : template.style === "grandoor" ? (
                    <GrandDoorInvite fields={previewFields} />
                  ) : template.style === "grandenvelope" ? (
                    <GrandEnvelopeInvite fields={previewFields} />
                  ) : template.style === "pull" ? (
                    <PullInvite fields={previewFields} theme={pullThemeOf(model.swatch)} />
                  ) : template.style === "inland" ? (
                    <InlandInvite fields={previewFields} />
                  ) : template.style === "pastal" ? (
                    <PastalInvite fields={previewFields} theme={pastalThemeOf(model.swatch)} />
                  ) : template.style === "palace" ? (
                    <PalaceInvite fields={previewFields} theme={palaceThemeOf(model.swatch)} />
                  ) : template.style === "moonlit" ? (
                    <MoonlitInvite fields={previewFields} theme={moonlitThemeOf(model.swatch)} />
                  ) : template.style === "villa" ? (
                    <VillaInvite fields={previewFields} theme={villaThemeOf(model.swatch)} />
                  ) : template.style === "hansa" ? (
                    <HansaInvite fields={previewFields} />
                  ) : template.style === "bloom" ? (
                    <BloomInvite fields={previewFields} />
                  ) : template.style === "lace" ? (
                    <LaceInvite fields={previewFields} />
                  ) : template.style === "goa" ? (
                    <GoaInvite fields={previewFields} />
                  ) : template.style === "lotus" ? (
                    <LotusInvite fields={previewFields} />
                  ) : template.style === "lotusengage" ? (
                    <LotusEngageInvite fields={previewFields} lang={engageLang} onLang={setEngageLang} />
                  ) : template.style === "rose" ? (
                    <RoseInvite fields={previewFields} />
                  ) : template.style === "firstdance" ? (
                    <FirstDanceInvite fields={previewFields} theme={firstDanceThemeOf(model.swatch)} />
                  ) : template.style === "satinbow" ? (
                    <SatinBowInvite fields={previewFields} />
                  ) : template.style === "templebells" ? (
                    <TempleBellsInvite fields={previewFields} />
                  ) : template.style === "journal" ? (
                    <JournalInvite fields={previewFields} />
                  ) : template.style === "peacock" ? (
                    <PeacockInvite fields={previewFields} />
                  ) : template.style === "blockbuster" ? (
                    <BlockbusterInvite fields={previewFields} />
                  ) : template.style === "backwater" ? (
                    <BackwaterInvite fields={previewFields} />
                  ) : template.style === "jasmine" ? (
                    <JasmineInvite fields={previewFields} />
                  ) : template.style === "celestial" ? (
                    <CelestialInvite fields={previewFields} />
                  ) : template.style === "marble" ? (
                    <MarbleInvite fields={previewFields} />
                  ) : template.style === "forever" ? (
                    <ForeverInvite fields={previewFields} />
                  ) : template.style === "estate" ? (
                    <EstateInvite fields={previewFields} />
                  ) : template.style === "bali" ? (
                    <BaliInvite fields={previewFields} />
                  ) : template.style === "secretgarden" ? (
                    <SecretGardenInvite fields={previewFields} />
                  ) : template.style === "sage" ? (
                    <SageInvite fields={previewFields} />
                  ) : template.style === "peony" ? (
                    <PeonyInvite fields={previewFields} />
                  ) : template.style === "deepam" ? (
                    <DeepamInvite fields={previewFields} />
                  ) : template.style === "redthread" ? (
                    <RedThreadInvite fields={previewFields} />
                  ) : template.style === "bettertogether" ? (
                    <BetterTogetherInvite fields={previewFields} />
                  ) : template.style === "raas" ? (
                    <RaasInvite fields={previewFields} />
                  ) : template.style === "weddingride" ? (
                    <WeddingRideInvite fields={previewFields} theme={weddingRideThemeOf(model.swatch)} />
                  ) : template.style === "starryfairytale" ? (
                    <StarryFairytaleInvite fields={previewFields} />
                  ) : template.style === "home" ? (
                    <HomeInvite fields={previewFields} theme={homeThemeOf(model.swatch)} />
                  ) : template.style === "shaadi" ? (
                    <ShaadiInvite fields={previewFields} theme={shaadiThemeOf(model.swatch)} />
                  ) : template.style === "thiruvizha" ? (
                    <ThiruvizhaInvite fields={previewFields} theme={thiruThemeOf(model.swatch)} lang={inviteLang} allowMusic={model.sections.find((item) => item.id === "music")?.on !== false} />
                  ) : template.style === "peace" ? (
                    <PeaceInvite fields={previewFields} theme={peaceThemeOf(model.swatch)} allowMusic={model.sections.find((item) => item.id === "music")?.on !== false} />
                  ) : (
                    <InviteView template={template} fields={previewFields} live={isWishTemplate(template)} />
                  )}
                </div>
                {previewFields.audio ? <SongControl src={previewFields.audio} autoplay={false} /> : null}
              </div>
            </div>
          </div>
          {guestPreview ? (
            <div className="ed-gp">
              <div className="ed-gp-top">
                <button type="button" aria-label="Back to editor" onClick={() => setGuestPreview(false)}><BackIcon /></button>
                <span>Exactly what guests will see</span>
              </div>
              <div className="ed-gp-sheet">
                <button type="button" onClick={() => setGuestPreview(false)}>Edit</button>
                <button type="button" className="ed-gp-go" onClick={beginPublish}>
                  <span>{link ? "Share invitation" : needsPay ? `Publish · ${formatPrice(template)}` : "Publish"}</span>
                  <b aria-hidden="true"><ArrowIcon /></b>
                </button>
                <p>Edits stay free</p>
              </div>
            </div>
          ) : null}
          <div className="ed-caption">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7a655c" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16h.01" />
            </svg>
            Live preview · changes update instantly
          </div>
        </main>
      </div>

      {guestPreview ? (
        <div className="ed-gp-desk">
          <button type="button" className="ed-gp-back" onClick={() => setGuestPreview(false)}>
            <span aria-hidden="true"><BackIcon /></span>
            Back to editor
          </button>
          <div className="ed-gp-devices" role="group" aria-label="Preview device">
            <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>Phone</button>
            <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Laptop</button>
          </div>
          <aside className="ed-gp-side">
            <p>Preview</p>
            <h2>Happy with <i>how it opens?</i></h2>
            <p>Edits stay free forever — guests always see the latest version.</p>
            <button type="button" className="ed-gp-go" onClick={beginPublish}>
              <span>{link ? "Share invitation" : needsPay ? `Publish · ${formatPrice(template)}` : "Publish"}</span>
              <b aria-hidden="true"><ArrowIcon /></b>
            </button>
            <button type="button" className="ed-gp-keep" onClick={() => setGuestPreview(false)}>
              <span>Keep editing</span>
              <b aria-hidden="true"><PencilIcon /></b>
            </button>
          </aside>
        </div>
      ) : null}

      {publishOpen ? (
        <div className="ed-modal">
          <div className="ed-dialog" role="dialog" aria-modal="true" aria-label="Publish and share" tabIndex={-1}>
            <div className="ed-dialog-head">
              <div>
                <h2>{link ? "Your invitation is live" : needsPay ? "Pay and publish" : "Publish your invitation"}</h2>
                <p className="ed-lead">{link ? "Share it with your guests now." : needsPay ? "Your draft is saved in My drafts. Watch it as a guest, then pay once to publish." : "Publish when the preview looks right."}</p>
              </div>
              <button type="button" className="ed-x" aria-label="Close" onClick={() => { setPublishOpen(false); setPubPhase("idle"); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2c1b22" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            {error ? <div className="ed-alert" role="alert">{error}</div> : null}
            {link ? (
              <div className="ed-stack">
                <div className="ed-live">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4E6853" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l4 4L19 7" />
                  </svg>
                  <span>{link.replace(/^https?:\/\//, "")}</span>
                </div>
                <div className="ed-shares">
                  <button type="button" onClick={() => {
                    trackShareWhatsApp(template.name);
                    window.open(whatsAppShareHref(link), "_blank", "noopener");
                  }}>
                    <img src="/whatsapp.png" alt="" width={22} height={22} />
                    WhatsApp
                  </button>
                  <button type="button" onClick={() => void copyLink()}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2c1b22" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 9h12v12H9zM5 15V5a2 2 0 0 1 2-2h10" /></svg>
                    Copy link
                  </button>
                  <button type="button" onClick={() => setShowQr(true)}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2c1b22" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM17 17h4v4h-4" /></svg>
                    QR code
                  </button>
                </div>
                {showQr ? <img className="ed-qr" alt="QR code for the invitation" src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(link)}`} /> : null}
                <Link className="ed-studio" to={signedIn ? "/guests" : "/browse"}>{signedIn ? "Go to guest list" : "Browse templates"}</Link>
              </div>
            ) : needsPay ? (
              <div className="ed-stack">
                <button type="button" className="ed-go" onClick={() => setPayOpen(true)}>Pay {formatPrice(template)} and publish</button>
              </div>
            ) : (
              <SmartButton className="ed-go" phase={pubPhase} idle="Publish invite" onClick={() => void publish()} />
            )}
          </div>
        </div>
      ) : null}

      {toast ? <Notice message={toast} tone={toastTone} onClose={() => setToast("")} /> : null}
      {authOpen ? (
        <GuestAuthDialog
          heading={authIntent === "upload" ? "Sign in to add your file" : "Sign in to save your invitation"}
          goal={authIntent === "publish" ? "publish" : authIntent === "save" ? "save" : "add your file"}
          names={draft.names.trim() || template.name}
          templateName={template.name}
          cover={`/covers/${template.id}.webp`}
          onClose={() => { resumeUpload.current = null; setAuthOpen(false); }}
          onDone={onSignedIn}
        />
      ) : null}
      {liveOpen && link ? (
        <LiveShare
          names={draft.names.trim() || template.name}
          amountPaid={paid.amount}
          coupon={paid.coupon}
          link={link}
          when={draft.date ? formatShortDate(draft.date) : ""}
          venue={draft.venue}
          photo={draft.photos?.[0] ? assetUrl(draft.photos[0]) : undefined}
          onClose={() => setLiveOpen(false)}
        />
      ) : null}
      {payOpen ? (
        <Checkout
          template={template}
          detail={[draft.names.trim(), event.label, draft.date ? formatShortDate(draft.date) : ""].filter(Boolean).join(" · ")}
          onClose={() => setPayOpen(false)}
          onPurchased={async (coupon, payment, amount) => {
            await purchase(template.id, coupon, payment);
            setPaid({ amount: amount ?? (payment ? template.price : 0), coupon });
            await showLive();
          }}
          onEntitled={async () => {
            grant(template.id);
            await showLive();
          }}
          onAlreadyOwned={() => { void showLive(); }}
        />
      ) : null}
      {draftChoice ? (
        <div className="ed-modal" role="presentation">
          <div className="ed-dialog" role="dialog" aria-modal="true" aria-labelledby="ed-draft-title">
            <h2 id="ed-draft-title">You have two versions</h2>
            <p className="ed-lead">Your account already has a draft of this design. Choose the one to continue with. The other stays under Drafts.</p>
            <ul className="ed-versions">
              <li>
                <b>{draft.names.trim() || "No names yet"}</b>
                <small>On this device · {editedLabel(readLocal(template.id)?.at)}</small>
                <button type="button" className="ed-go" disabled={choosing} onClick={keepThisDevice}>Continue with this one</button>
              </li>
              <li>
                <b>{draftChoice.fields.names?.trim() || "No names yet"}</b>
                <small>In your account · {editedLabel(draftChoice.updatedAt || draftChoice.createdAt)}</small>
                <button type="button" className="ed-go quiet" disabled={choosing} onClick={() => { void continueSaved(draftChoice); }}>Continue with this one</button>
              </li>
            </ul>
          </div>
        </div>
      ) : null}
      {checkOpen ? (
        <div className="ed-modal" role="presentation" onClick={() => setCheckOpen(false)}>
          <div className="ed-dialog" role="dialog" aria-modal="true" aria-labelledby="ed-check-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="ed-check-title">Ready to publish?</h2>
            <p className="ed-lead">Guests would see these as they are now. Fix them first, or publish anyway.</p>
            <ul className="ed-check">
              {publishChecks(template, draft).map((item) => (
                <li key={item.text} className={item.ok ? "is-ok" : "is-wait"}>
                  <span>{item.ok ? "✓" : "!"}</span>
                  <span>{item.text}</span>
                  {item.ok ? null : (
                    <button
                      type="button"
                      className="ed-check-fix"
                      aria-label={`Fix: ${item.text}`}
                      onClick={() => { setCheckOpen(false); setTab(item.tab); }}
                    >
                      Fix
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <div className="ed-check-actions">
              <button type="button" className="ed-go" onClick={() => {
                const first = missingChecks(template, draft)[0];
                setCheckOpen(false);
                if (first) setTab(first.tab);
              }}>Fix the first one</button>
              <button type="button" className="ed-keep" onClick={() => { void continuePublish(); }}>Publish anyway</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
  return editor;
}
