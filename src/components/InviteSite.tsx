import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { InviteFields, Template } from "../types";
import { formatLongDate, formatTime } from "../lib/dates";
import { assetUrl } from "../api";
import "./invite-site.css";
import { AnnaInvite } from "./AnnaInvite";
import { Baptism2Invite } from "./Baptism2Invite";
import { BeachInvite } from "./BeachInvite";
import { BotanicaInvite } from "./BotanicaInvite";
import { GrandDoorInvite } from "./GrandDoorInvite";
import { GrandEnvelopeInvite } from "./GrandEnvelopeInvite";
import { HeavenlyInvite } from "./HeavenlyInvite";
import { PullInvite } from "./PullInvite";
import { InlandInvite } from "./InlandInvite";
import { HomeInvite } from "./HomeInvite";
import { VivahInvite } from "./VivahInvite";
import { AureliaInvite } from "./AureliaInvite";
import { GazalInvite, type GazalWish } from "./GazalInvite";
import { ShaadiInvite } from "./ShaadiInvite";
import { ThiruvizhaInvite } from "./ThiruvizhaInvite";
import { PastalInvite } from "./PastalInvite";
import { PalaceInvite } from "./PalaceInvite";
import { MoonlitInvite } from "./MoonlitInvite";
import { VillaInvite } from "./VillaInvite";
import { HansaInvite } from "./HansaInvite";
import { BloomInvite } from "./BloomInvite";
import { LaceInvite } from "./LaceInvite";
import { GoaInvite } from "./GoaInvite";
import { LotusInvite } from "./LotusInvite";
import { LotusEngageInvite } from "./LotusEngageInvite";
import { RoseInvite } from "./RoseInvite";
import { FirstDanceInvite, firstDanceThemeOf } from "./FirstDanceInvite";
import { SatinBowInvite } from "./SatinBowInvite";
import { TempleBellsInvite } from "./TempleBellsInvite";
import { JournalInvite } from "./JournalInvite";
import { PeacockInvite } from "./PeacockInvite";
import { BackwaterInvite } from "./BackwaterInvite";
import { BlockbusterInvite } from "./BlockbusterInvite";
import { JasmineInvite } from "./JasmineInvite";
import { CelestialInvite } from "./CelestialInvite";
import { RaasInvite } from "./RaasInvite";
import { MarbleInvite } from "./MarbleInvite";
import { ForeverInvite } from "./ForeverInvite";
import { EstateInvite } from "./EstateInvite";
import { BaliInvite } from "./BaliInvite";
import { SecretGardenInvite } from "./SecretGardenInvite";
import { SageInvite } from "./SageInvite";
import { PeonyInvite } from "./PeonyInvite";
import { DeepamInvite } from "./DeepamInvite";
import { RedThreadInvite } from "./RedThreadInvite";
import { BetterTogetherInvite } from "./BetterTogetherInvite";
import { ChristmasInvite } from "./ChristmasInvite";
import { GiftRoomInvite } from "./GiftRoomInvite";
import { SantaCabinInvite } from "./SantaCabinInvite";
import { WeddingRideInvite } from "./WeddingRideInvite";
import { StarryFairytaleInvite } from "./StarryFairytaleInvite";
import { PeaceInvite } from "./PeaceInvite";
import { InstagramLink } from "./InstagramLink";
import { annaThemeOf, baptism2ThemeOf, beachThemeOf, botanicaThemeOf, homeThemeOf, moonlitThemeOf, palaceThemeOf, pastalThemeOf, peaceThemeOf, pullThemeOf, shaadiThemeOf, thiruThemeOf, villaThemeOf, vivahThemeOf, weddingRideThemeOf } from "../lib/themes";
import { useFonts } from "../lib/fonts";
import { madeWithHref } from "../lib/share";
import { useRsvp, type OnReply } from "../lib/rsvp";
import { ReplyError } from "./ReplyError";

function useCountdown(date: string, time: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const target = date ? new Date(`${date}T${time || "00:00"}:00`).getTime() : now;
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

function photosOf(fields: InviteFields) {
  return (fields.photos ?? []).map(assetUrl);
}

function MapBlock({ fields }: { fields: InviteFields }) {
  if (!fields.lat || !fields.lng) return null;
  const src = `https://www.openstreetmap.org/export/embed.html?marker=${fields.lat}%2C${fields.lng}&layer=mapnik`;
  return (
    <iframe className="map-frame" title="Location" src={src} loading="lazy" />
  );
}

function AudioBlock({ src }: { src: string }) {
  src = assetUrl(src);
  if (!src) return null;
  if (src.startsWith("http")) {
    return (
      <p>
        <a href={src} target="_blank" rel="noreferrer">
          Play the song
        </a>
      </p>
    );
  }
  return <audio controls src={src} />;
}

function WishForm({ names, onReply }: { names: string; onReply?: OnReply }) {
  const [wishName, setWishName] = useState("");
  const [wish, setWish] = useState("");
  const [sent, setSent] = useState(false);
  const { deliver, delivering, failure } = useRsvp(onReply);
  async function send(event: FormEvent) {
    event.preventDefault();
    if (!wishName.trim() || !wish.trim()) return;
    if (!(await deliver({ name: wishName, note: wish, attending: false, kind: "wish" }))) return;
    setSent(true);
  }
  if (sent) return <p>Your wish is with {names}.</p>;
  return (
    <form className="wish-form" onSubmit={send}>
      <input value={wishName} placeholder="Your name" onChange={(event) => setWishName(event.target.value)} required />
      <textarea value={wish} rows={2} placeholder="A wish" onChange={(event) => setWish(event.target.value)} required />
      <ReplyError text={failure} />
      <button type="submit" disabled={delivering}>Send wish</button>
    </form>
  );
}

function Basic({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-basic">
      <p>{fields.hosts}</p>
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <p>
        {formatLongDate(fields.date)}
        {fields.time ? ` · ${formatTime(fields.time)}` : ""}
      </p>
      <p>
        {fields.venue}
        {fields.address ? ` · ${fields.address}` : ""}
      </p>
      <p>{fields.message}</p>
      {fields.dress ? <p>{fields.dress}</p> : null}
    </article>
  );
}

function Dark({ fields }: { fields: InviteFields }) {
  const count = useCountdown(fields.date, fields.time);
  return (
    <article className="layout-dark">
      <p className="eyebrow-lite">Evening</p>
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <p className="count-line">
        {count.days}d {count.hours}h {count.minutes}m {count.seconds}s
      </p>
      <p>
        {formatLongDate(fields.date)} · {formatTime(fields.time)}
      </p>
      <p>{fields.venue}</p>
      <MapBlock fields={fields} />
      <div className="film">
        {photosOf(fields).map((photo) => (
          <img key={photo.slice(-24)} src={photo} alt="" />
        ))}
      </div>
      <AudioBlock src={fields.audio} />
      <p>{fields.message}</p>
    </article>
  );
}

function Frame({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-frame">
      <div>
        <p>{fields.hosts}</p>
        <h1>{fields.names}</h1>
        <p>{fields.title}</p>
        <p>
          {formatLongDate(fields.date)} · {formatTime(fields.time)}
        </p>
        <p>{fields.venue}</p>
        <p>{fields.address}</p>
        <MapBlock fields={fields} />
        <div className="ornament-row">
          {photosOf(fields).map((photo) => (
            <img key={photo.slice(-24)} src={photo} alt="" />
          ))}
        </div>
        <AudioBlock src={fields.audio} />
        {fields.receptionVenue ? (
          <p>
            Reception {formatTime(fields.receptionTime)} · {fields.receptionVenue}
          </p>
        ) : null}
        <p>{fields.message}</p>
      </div>
    </article>
  );
}

function Poster({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-poster">
      <p className="age">{fields.detail || "•"}</p>
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <p>
        {formatLongDate(fields.date)} · {formatTime(fields.time)} · {fields.venue}
      </p>
      <div className="poster-photos">
        {photosOf(fields).map((photo) => (
          <img key={photo.slice(-24)} src={photo} alt="" />
        ))}
      </div>
      <MapBlock fields={fields} />
      <AudioBlock src={fields.audio} />
      <p>{fields.message}</p>
    </article>
  );
}

function Editorial({ fields, big }: { fields: InviteFields; big?: string }) {
  return (
    <article className="layout-editorial">
      <aside>
        <strong>{big || fields.detail}</strong>
        <span>{formatLongDate(fields.date)}</span>
      </aside>
      <div>
        <p>{fields.hosts}</p>
        <h1>{fields.names}</h1>
        <p>{fields.title}</p>
        <p>
          {formatTime(fields.time)} · {fields.venue}
        </p>
        <p>{fields.address}</p>
        <div className="editorial-photos">
          {photosOf(fields).map((photo) => (
            <img key={photo.slice(-24)} src={photo} alt="" />
          ))}
        </div>
        <MapBlock fields={fields} />
        <AudioBlock src={fields.audio} />
        <p>{fields.message}</p>
      </div>
    </article>
  );
}

function Program({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-program">
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <ol>
        <li>
          <span>{formatTime(fields.time)}</span>
          {fields.venue} — {fields.address}
        </li>
        {fields.receptionVenue ? (
          <li>
            <span>{formatTime(fields.receptionTime)}</span>
            {fields.receptionVenue}
          </li>
        ) : null}
      </ol>
      <div className="program-photos">
        {photosOf(fields).map((photo) => (
          <img key={photo.slice(-24)} src={photo} alt="" />
        ))}
      </div>
      <MapBlock fields={fields} />
      <AudioBlock src={fields.audio} />
      <p>{fields.message}</p>
    </article>
  );
}

function Story({ fields }: { fields: InviteFields }) {
  const [cover, ...rest] = photosOf(fields);
  return (
    <article className="layout-story">
      {cover ? <img className="cover" src={cover} alt="" /> : <div className="cover empty">Lantern hour</div>}
      <div className="story-copy">
        <h1>{fields.names}</h1>
        <p>{fields.title}</p>
        <p>
          {formatLongDate(fields.date)} · {formatTime(fields.time)}
        </p>
        <p>{fields.venue}</p>
        <div className="story-rest">
          {rest.map((photo) => (
            <img key={photo.slice(-24)} src={photo} alt="" />
          ))}
        </div>
        <MapBlock fields={fields} />
        <AudioBlock src={fields.audio} />
        <p>{fields.message}</p>
      </div>
    </article>
  );
}

function Letter({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-letter">
      <p>Dear friends,</p>
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <p>{fields.message}</p>
      <p>
        {formatLongDate(fields.date)} at {formatTime(fields.time)}
        <br />
        {fields.venue}
        <br />
        {fields.address}
      </p>
      <div className="letter-photos">
        {photosOf(fields).map((photo) => (
          <img key={photo.slice(-24)} src={photo} alt="" />
        ))}
      </div>
      <MapBlock fields={fields} />
    </article>
  );
}

function House({ fields }: { fields: InviteFields }) {
  return (
    <article className="layout-house">
      <div className="house-photos">
        {photosOf(fields).map((photo) => (
          <img key={photo.slice(-24)} src={photo} alt="" />
        ))}
      </div>
      <h1>{fields.names}</h1>
      <p>{fields.title}</p>
      <p>
        {formatLongDate(fields.date)} · {formatTime(fields.time)}
      </p>
      <p>{fields.address || fields.venue}</p>
      <MapBlock fields={fields} />
      <p>{fields.message}</p>
    </article>
  );
}

export function InviteSite({
  template,
  fields,
  onReply,
  wishes = [],
  swatch = "",
  demo = false,
}: {
  template: Template;
  fields: InviteFields;
  onReply?: OnReply;
  wishes?: GazalWish[];
  swatch?: string;
  demo?: boolean;
}) {
  useFonts("Pinyon Script");
  if (template.style === "gazal") {
    return <GazalInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "aurelia") {
    return <AureliaInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "anna") {
    return <AnnaInvite fields={fields} onReply={onReply} theme={annaThemeOf(swatch)} />;
  }
  if (template.style === "baptism2") {
    return <Baptism2Invite fields={fields} wishes={wishes} onReply={onReply} theme={baptism2ThemeOf(swatch)} demo={demo} />;
  }
  if (template.style === "vivah") {
    return <VivahInvite fields={fields} wishes={wishes} onReply={onReply} theme={vivahThemeOf(swatch)} demo={demo} />;
  }
  if (template.style === "beach") {
    return <BeachInvite fields={fields} wishes={wishes} onReply={onReply} theme={beachThemeOf(swatch)} />;
  }
  if (template.style === "botanica") {
    return <BotanicaInvite fields={fields} wishes={wishes} onReply={onReply} theme={botanicaThemeOf(swatch)} />;
  }
  if (template.style === "heavenly") {
    return <HeavenlyInvite fields={fields} wishes={wishes} onReply={onReply} demo={demo} />;
  }
  if (template.style === "grandoor") {
    return <GrandDoorInvite fields={fields} wishes={wishes} onReply={onReply} demo={demo} />;
  }
  if (template.style === "grandenvelope") {
    return <GrandEnvelopeInvite fields={fields} wishes={wishes} onReply={onReply} demo={demo} />;
  }
  if (template.style === "pull") {
    return <PullInvite fields={fields} wishes={wishes} onReply={onReply} theme={pullThemeOf(swatch)} demo={demo} />;
  }
  if (template.style === "inland") {
    return <InlandInvite fields={fields} wishes={wishes} onReply={onReply} demo={demo} />;
  }
  if (template.style === "home") {
    return <HomeInvite fields={fields} wishes={wishes} onReply={onReply} theme={homeThemeOf(swatch)} demo={demo} />;
  }
  if (template.style === "shaadi") {
    return <ShaadiInvite fields={fields} wishes={wishes} onReply={onReply} theme={shaadiThemeOf(swatch)} />;
  }
  if (template.style === "thiruvizha") {
    return <ThiruvizhaInvite fields={fields} wishes={wishes} onReply={onReply} theme={thiruThemeOf(swatch)} />;
  }
  if (template.style === "peace") {
    return <PeaceInvite fields={fields} wishes={wishes} onReply={onReply} theme={peaceThemeOf(swatch)} demo={demo} />;
  }
  if (template.style === "pastal") {
    return <PastalInvite fields={fields} onReply={onReply} theme={pastalThemeOf(swatch)} />;
  }
  if (template.style === "palace") {
    return <PalaceInvite fields={fields} onReply={onReply} theme={palaceThemeOf(swatch)} />;
  }
  if (template.style === "moonlit") {
    return <MoonlitInvite fields={fields} onReply={onReply} theme={moonlitThemeOf(swatch)} />;
  }
  if (template.style === "villa") {
    return <VillaInvite fields={fields} onReply={onReply} theme={villaThemeOf(swatch)} />;
  }
  if (template.style === "hansa") {
    return <HansaInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "bloom") {
    return <BloomInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "lace") {
    return <LaceInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "goa") {
    return <GoaInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "lotus") {
    return <LotusInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "lotusengage") {
    return <LotusEngageInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "rose") {
    return <RoseInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "firstdance") {
    return <FirstDanceInvite fields={fields} wishes={wishes} onReply={onReply} theme={firstDanceThemeOf(swatch)} />;
  }
  if (template.style === "satinbow") {
    return <SatinBowInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "templebells") {
    return <TempleBellsInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "journal") {
    return <JournalInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "peacock") {
    return <PeacockInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "blockbuster") {
    return <BlockbusterInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "backwater") {
    return <BackwaterInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  if (template.style === "jasmine") {
    return <JasmineInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "celestial") {
    return <CelestialInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "marble") {
    return <MarbleInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "forever") {
    return <ForeverInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "estate") {
    return <EstateInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "bali") {
    return <BaliInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "secretgarden") {
    return <SecretGardenInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "sage") {
    return <SageInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "peony") {
    return <PeonyInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "deepam") {
    return <DeepamInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "redthread") {
    return <RedThreadInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "bettertogether") {
    return <BetterTogetherInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "christmas") {
    return <ChristmasInvite fields={fields} />;
  }
  if (template.style === "giftroom") {
    return <GiftRoomInvite fields={fields} />;
  }
  if (template.style === "cabin") {
    return <SantaCabinInvite fields={fields} />;
  }
  if (template.style === "raas") {
    return <RaasInvite fields={fields} onReply={onReply} />;
  }
  if (template.style === "weddingride") {
    return <WeddingRideInvite fields={fields} wishes={wishes} onReply={onReply} theme={weddingRideThemeOf(swatch)} />;
  }
  if (template.style === "starryfairytale") {
    return <StarryFairytaleInvite fields={fields} wishes={wishes} onReply={onReply} />;
  }
  let body: ReactNode;
  switch (template.style) {
    case "garden":
      body = <Basic fields={fields} />;
      break;
    case "midnight":
      body = <Dark fields={fields} />;
      break;
    case "marigold":
      body = <Frame fields={fields} />;
      break;
    case "confetti":
    case "spark":
      body = <Poster fields={fields} />;
      break;
    case "table":
      body = <Editorial fields={fields} />;
      break;
    case "years":
      body = <Editorial fields={fields} big={fields.detail} />;
      break;
    case "banquet":
      body = <Program fields={fields} />;
      break;
    case "lantern":
      body = <Story fields={fields} />;
      break;
    case "promise":
      body = <Letter fields={fields} />;
      break;
    case "hearth":
      body = <House fields={fields} />;
      break;
    default:
      body = <Basic fields={fields} />;
  }

  return (
    <div className={`invite-root root-${template.style}`}>
      {body}
      <section className="layout-wish">
        <h2>Greetings</h2>
        <WishForm names={fields.names} onReply={onReply} />
      </section>
      <footer className="site-foot">
        <span>Made with <Link to={madeWithHref(template.id)}>invitesready</Link></span>
        <InstagramLink />
      </footer>
    </div>
  );
}
