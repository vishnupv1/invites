import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublicInvite, sendGreeting } from "../api";
import { AudioClipGuard } from "../components/AudioClipGuard";
import { GuestCta } from "../components/GuestCta";
import { InviteSite } from "../components/InviteSite";
import { Spinner } from "../components/Loader";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import { SongControl } from "../components/SongControl";
import { getTemplate } from "../data/templates";
import { trackRsvpSubmit } from "../lib/analytics";
import { decodeInvite } from "../lib/codec";
import type { InviteFields, Template } from "../types";
import "./legal.css";

export function InvitePage() {
  const { code = "" } = useParams();
  const legacy = useMemo(() => decodeInvite(code), [code]);
  const [loaded, setLoaded] = useState<{ template: Template; fields: InviteFields; swatch: string; greetings: { name: string; note: string }[] } | null>(
    legacy && getTemplate(legacy.t) ? { template: getTemplate(legacy.t)!, fields: legacy.f, swatch: "", greetings: [] } : null,
  );
  const [missing, setMissing] = useState<"incomplete" | "missing" | "failed" | null>(code.length < 4 ? "incomplete" : null);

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
    if (legacy || code.length < 4) return;
    getPublicInvite(code)
      .then((invite) => {
        const template = getTemplate(invite.templateId);
        if (!template) setMissing("missing");
        else setLoaded({ template, fields: invite.fields, swatch: invite.swatch ?? "", greetings: invite.greetings ?? [] });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : "";
        setMissing(message === "Invitation not found." ? "missing" : "failed");
      });
  }, [code, legacy]);

  if (missing || (!legacy && !loaded)) {
    if (!loaded && !missing) return <main className="public missing" aria-busy="true"><p className="wait-line"><Spinner size="md" /> Opening the invitation…</p></main>;
    const heading = missing === "incomplete"
      ? "This invitation link is incomplete."
      : missing === "failed"
        ? "We couldn’t open that invitation."
        : "We couldn’t find that invitation.";
    return (
      <IrApp>
        <DesktopNav />
        <div className="legal">
          <main>
            <h1>{heading}</h1>
            <p className="legal-lede">{missing === "missing" ? "Check the link, or ask the host to send it again." : "Check the link and try again."}</p>
            <div className="legal-actions">
              <Link className="legal-go" to="/">Back to home</Link>
            </div>
          </main>
        </div>
      </IrApp>
    );
  }

  if (!loaded) return <main className="public missing" aria-busy="true"><p className="wait-line"><Spinner size="md" /> Opening the invitation…</p></main>;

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
