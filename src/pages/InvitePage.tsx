import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { getPublicInvite, sendGreeting } from "../api";
import { AudioClipGuard } from "../components/AudioClipGuard";
import { GuestCta } from "../components/GuestCta";
import { InviteSite } from "../components/InviteSite";
import { DesignWait } from "../components/DesignWait";
import { SongControl } from "../components/SongControl";
import { getTemplate } from "../data/templates";
import { trackRsvpSubmit } from "../lib/analytics";
import { decodeInvite } from "../lib/codec";
import { loadChunk } from "../lib/load-chunk";
import type { InviteFields, Template } from "../types";
import { isNotFound, openWithRetries } from "../lib/open-invite";

const InviteProblem = lazy(() => loadChunk(() => import("./InviteProblem")).then((module) => ({ default: module.InviteProblem })));

export function InvitePage() {
  const { code = "" } = useParams();
  const legacy = useMemo(() => decodeInvite(code), [code]);
  const [loaded, setLoaded] = useState<{ template: Template; fields: InviteFields; swatch: string; greetings: { name: string; note: string }[] } | null>(
    legacy && getTemplate(legacy.t) ? { template: getTemplate(legacy.t)!, fields: legacy.f, swatch: "", greetings: [] } : null,
  );
  const [attempt, setAttempt] = useState(0);
  const [missing, setMissing] = useState<"incomplete" | "missing" | "failed" | null>(code.length < 4 ? "incomplete" : null);
  const retry = useCallback(() => {
    setMissing(null);
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!loaded?.fields.names) return;
    document.title = `${loaded.fields.names} | InvitesReady`;
    const description = loaded.template.events.includes("christmas")
      ? (loaded.fields.message || loaded.fields.title || "Open the Christmas wish.")
      : [loaded.fields.date, loaded.fields.venue].filter(Boolean).join(" · ") || "Open the invitation and reply on the page.";
    const set = (attribute: "name" | "property", key: string, value: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    set("name", "description", description);
    set("property", "og:title", `${loaded.fields.names} | InvitesReady`);
    set("property", "og:description", description);
    if (code) {
      const image = `${window.location.origin}/og/i/${encodeURIComponent(code)}.jpg`;
      set("property", "og:image", image);
      set("name", "twitter:image", image);
    }
  }, [loaded, code]);

  useEffect(() => {
    if (legacy || code.length < 4 || loaded) return;
    const stop = new AbortController();
    openWithRetries((signal) => getPublicInvite(code, signal), stop.signal)
      .then((invite) => {
        if (stop.signal.aborted) return;
        const template = getTemplate(invite.templateId);
        if (!template) setMissing("missing");
        else setLoaded({ template, fields: invite.fields, swatch: invite.swatch ?? "", greetings: invite.greetings ?? [] });
      })
      .catch((error: unknown) => {
        if (stop.signal.aborted) return;
        setMissing(isNotFound(error) ? "missing" : "failed");
      });
    return () => stop.abort();
  }, [code, legacy, loaded, attempt]);

  useEffect(() => {
    if (missing !== "failed") return;
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [missing, retry]);

  if (!loaded) {
    if (!missing) return <DesignWait />;
    return (
      <Suspense fallback={<DesignWait />}>
        <InviteProblem kind={missing} onRetry={retry} />
      </Suspense>
    );
  }

  return (
    <div className="guest-page">
      <InviteSite
        template={loaded.template}
        fields={loaded.fields}
        swatch={loaded.swatch}
        wishes={loaded.greetings}
        onReply={async (reply) => {
          if (legacy) throw new Error("This older link cannot take replies. Please reply to the host directly.");
          await sendGreeting(code, reply);
          if (reply.kind !== "wish") trackRsvpSubmit(reply.attending ? "yes" : "no", loaded.template);
        }}
      />
      <GuestCta templateName={loaded.template.name} templateId={loaded.template.id} />
      {loaded.fields.audio ? <SongControl src={loaded.fields.audio} /> : null}
      {loaded.fields.audio ? <AudioClipGuard src={loaded.fields.audio} /> : null}
    </div>
  );
}
