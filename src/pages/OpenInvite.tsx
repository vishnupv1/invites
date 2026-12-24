import { Link, Navigate, useParams } from "react-router-dom";
import { useEffect } from "react";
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
  ChristmasInvite,
  DeepamInvite,
  EstateInvite,
  FirstDanceInvite,
  ForeverInvite,
  GazalInvite,
  GiftRoomInvite,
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
  SantaCabinInvite,
  SatinBowInvite,
  SecretGardenInvite,
  StarryFairytaleInvite,
  TempleBellsInvite,
  ThiruvizhaInvite,
  VillaInvite,
  VivahInvite,
  WeddingRideInvite,
} from "../components/designs";
import { getTemplate, sampleFor } from "../data/templates";
import { trackTemplatePreview } from "../lib/analytics";
import "./open-invite.css";

export function OpenInvite() {
  const { id } = useParams();
  const template = getTemplate(id);
  useEffect(() => {
    if (template) trackTemplatePreview(template);
  }, [template]);
  if (!template) return <Navigate to="/" replace />;
  const fields = sampleFor(template, template.events[0]);

  return (
    <div className="open-invite">
      <Link className="open-home" to="/">
        Back to home
      </Link>
      {template.style === "gazal" ? <GazalInvite fields={fields} /> : null}
      {template.style === "aurelia" ? <AureliaInvite fields={fields} /> : null}
      {template.style === "anna" ? <AnnaInvite fields={fields} /> : null}
      {template.style === "baptism2" ? <Baptism2Invite fields={fields} demo /> : null}
      {template.style === "vivah" ? <VivahInvite fields={fields} demo /> : null}
      {template.style === "beach" ? <BeachInvite fields={fields} /> : null}
      {template.style === "botanica" ? <BotanicaInvite fields={fields} /> : null}
      {template.style === "heavenly" ? <HeavenlyInvite fields={fields} demo /> : null}
      {template.style === "grandoor" ? <GrandDoorInvite fields={fields} demo /> : null}
      {template.style === "grandenvelope" ? <GrandEnvelopeInvite fields={fields} demo autoPlay /> : null}
      {template.style === "pull" ? <PullInvite fields={fields} demo /> : null}
      {template.style === "inland" ? <InlandInvite fields={fields} demo autoOpen /> : null}
      {template.style === "home" ? <HomeInvite fields={fields} demo /> : null}
      {template.style === "thiruvizha" ? <ThiruvizhaInvite fields={fields} /> : null}
      {template.style === "peace" ? <PeaceInvite fields={fields} demo /> : null}
      {template.style === "pastal" ? <PastalInvite fields={fields} /> : null}
      {template.style === "palace" ? <PalaceInvite fields={fields} /> : null}
      {template.style === "moonlit" ? <MoonlitInvite fields={fields} /> : null}
      {template.style === "villa" ? <VillaInvite fields={fields} /> : null}
      {template.style === "hansa" ? <HansaInvite fields={fields} /> : null}
      {template.style === "bloom" ? <BloomInvite fields={fields} /> : null}
      {template.style === "lace" ? <LaceInvite fields={fields} /> : null}
      {template.style === "goa" ? <GoaInvite fields={fields} /> : null}
      {template.style === "lotus" ? <LotusInvite fields={fields} demo /> : null}
      {template.style === "lotusengage" ? <LotusEngageInvite fields={fields} /> : null}
      {template.style === "rose" ? <RoseInvite fields={fields} /> : null}
      {template.style === "firstdance" ? <FirstDanceInvite fields={fields} /> : null}
      {template.style === "satinbow" ? <SatinBowInvite fields={fields} /> : null}
      {template.style === "templebells" ? <TempleBellsInvite fields={fields} /> : null}
      {template.style === "journal" ? <JournalInvite fields={fields} /> : null}
      {template.style === "peacock" ? <PeacockInvite fields={fields} /> : null}
      {template.style === "blockbuster" ? <BlockbusterInvite fields={fields} /> : null}
      {template.style === "backwater" ? <BackwaterInvite fields={fields} /> : null}
      {template.style === "weddingride" ? <WeddingRideInvite fields={fields} /> : null}
      {template.style === "jasmine" ? <JasmineInvite fields={fields} /> : null}
      {template.style === "celestial" ? <CelestialInvite fields={fields} /> : null}
      {template.style === "marble" ? <MarbleInvite fields={fields} /> : null}
      {template.style === "forever" ? <ForeverInvite fields={fields} /> : null}
      {template.style === "estate" ? <EstateInvite fields={fields} /> : null}
      {template.style === "bali" ? <BaliInvite fields={fields} /> : null}
      {template.style === "secretgarden" ? <SecretGardenInvite fields={fields} /> : null}
      {template.style === "sage" ? <SageInvite fields={fields} /> : null}
      {template.style === "peony" ? <PeonyInvite fields={fields} /> : null}
      {template.style === "deepam" ? <DeepamInvite fields={fields} /> : null}
      {template.style === "redthread" ? <RedThreadInvite fields={fields} /> : null}
      {template.style === "bettertogether" ? <BetterTogetherInvite fields={fields} /> : null}
      {template.style === "christmas" ? <ChristmasInvite fields={fields} /> : null}
      {template.style === "giftroom" ? <GiftRoomInvite fields={fields} /> : null}
      {template.style === "cabin" ? <SantaCabinInvite fields={fields} /> : null}
      {template.style === "raas" ? <RaasInvite fields={fields} /> : null}
      {template.style === "starryfairytale" ? <StarryFairytaleInvite fields={fields} /> : null}
    </div>
  );
}
