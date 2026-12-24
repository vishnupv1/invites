import { lazy, Suspense, type ComponentType } from "react";
import { loadChunk } from "../lib/load-chunk";
import { DesignWait } from "./DesignWait";
import { LoadBoundary } from "./LoadBoundary";

/*
 * Every design is its own download, styles included. Import designs from here and never from their own
 * file, or a guest downloads all of them again. Types and theme helpers are safe to import directly.
 */
function design<P extends object>(load: () => Promise<ComponentType<P>>) {
  const Loaded = lazy(() => loadChunk(load).then((component) => ({ default: component as ComponentType<object> })));
  return function Design(props: P) {
    return (
      <LoadBoundary>
        <Suspense fallback={<DesignWait />}>
          <Loaded {...props} />
        </Suspense>
      </LoadBoundary>
    );
  };
}

export const AnnaInvite = design(() => import("./AnnaInvite").then((module) => module.AnnaInvite));
export const AureliaInvite = design(() => import("./AureliaInvite").then((module) => module.AureliaInvite));
export const BackwaterInvite = design(() => import("./BackwaterInvite").then((module) => module.BackwaterInvite));
export const BaliInvite = design(() => import("./BaliInvite").then((module) => module.BaliInvite));
export const Baptism2Invite = design(() => import("./Baptism2Invite").then((module) => module.Baptism2Invite));
export const BeachInvite = design(() => import("./BeachInvite").then((module) => module.BeachInvite));
export const BetterTogetherInvite = design(() => import("./BetterTogetherInvite").then((module) => module.BetterTogetherInvite));
export const BlockbusterInvite = design(() => import("./BlockbusterInvite").then((module) => module.BlockbusterInvite));
export const BloomInvite = design(() => import("./BloomInvite").then((module) => module.BloomInvite));
export const BotanicaInvite = design(() => import("./BotanicaInvite").then((module) => module.BotanicaInvite));
export const CelestialInvite = design(() => import("./CelestialInvite").then((module) => module.CelestialInvite));
export const ChristmasInvite = design(() => import("./ChristmasInvite").then((module) => module.ChristmasInvite));
export const DeepamInvite = design(() => import("./DeepamInvite").then((module) => module.DeepamInvite));
export const EstateInvite = design(() => import("./EstateInvite").then((module) => module.EstateInvite));
export const FirstDanceInvite = design(() => import("./FirstDanceInvite").then((module) => module.FirstDanceInvite));
export const ForeverInvite = design(() => import("./ForeverInvite").then((module) => module.ForeverInvite));
export const GazalInvite = design(() => import("./GazalInvite").then((module) => module.GazalInvite));
export const GiftRoomInvite = design(() => import("./GiftRoomInvite").then((module) => module.GiftRoomInvite));
export const GoaInvite = design(() => import("./GoaInvite").then((module) => module.GoaInvite));
export const GrandDoorInvite = design(() => import("./GrandDoorInvite").then((module) => module.GrandDoorInvite));
export const GrandEnvelopeInvite = design(() => import("./GrandEnvelopeInvite").then((module) => module.GrandEnvelopeInvite));
export const HansaInvite = design(() => import("./HansaInvite").then((module) => module.HansaInvite));
export const HeavenlyInvite = design(() => import("./HeavenlyInvite").then((module) => module.HeavenlyInvite));
export const HomeInvite = design(() => import("./HomeInvite").then((module) => module.HomeInvite));
export const InlandInvite = design(() => import("./InlandInvite").then((module) => module.InlandInvite));
export const JasmineInvite = design(() => import("./JasmineInvite").then((module) => module.JasmineInvite));
export const JournalInvite = design(() => import("./JournalInvite").then((module) => module.JournalInvite));
export const LaceInvite = design(() => import("./LaceInvite").then((module) => module.LaceInvite));
export const LotusEngageInvite = design(() => import("./LotusEngageInvite").then((module) => module.LotusEngageInvite));
export const LotusInvite = design(() => import("./LotusInvite").then((module) => module.LotusInvite));
export const MarbleInvite = design(() => import("./MarbleInvite").then((module) => module.MarbleInvite));
export const MoonlitInvite = design(() => import("./MoonlitInvite").then((module) => module.MoonlitInvite));
export const PalaceInvite = design(() => import("./PalaceInvite").then((module) => module.PalaceInvite));
export const PastalInvite = design(() => import("./PastalInvite").then((module) => module.PastalInvite));
export const PeaceInvite = design(() => import("./PeaceInvite").then((module) => module.PeaceInvite));
export const PeacockInvite = design(() => import("./PeacockInvite").then((module) => module.PeacockInvite));
export const PeonyInvite = design(() => import("./PeonyInvite").then((module) => module.PeonyInvite));
export const PullInvite = design(() => import("./PullInvite").then((module) => module.PullInvite));
export const RaasInvite = design(() => import("./RaasInvite").then((module) => module.RaasInvite));
export const RedThreadInvite = design(() => import("./RedThreadInvite").then((module) => module.RedThreadInvite));
export const RoseInvite = design(() => import("./RoseInvite").then((module) => module.RoseInvite));
export const SageInvite = design(() => import("./SageInvite").then((module) => module.SageInvite));
export const SantaCabinInvite = design(() => import("./SantaCabinInvite").then((module) => module.SantaCabinInvite));
export const SatinBowInvite = design(() => import("./SatinBowInvite").then((module) => module.SatinBowInvite));
export const SecretGardenInvite = design(() => import("./SecretGardenInvite").then((module) => module.SecretGardenInvite));
export const ShaadiInvite = design(() => import("./ShaadiInvite").then((module) => module.ShaadiInvite));
export const StarryFairytaleInvite = design(() => import("./StarryFairytaleInvite").then((module) => module.StarryFairytaleInvite));
export const TempleBellsInvite = design(() => import("./TempleBellsInvite").then((module) => module.TempleBellsInvite));
export const ThiruvizhaInvite = design(() => import("./ThiruvizhaInvite").then((module) => module.ThiruvizhaInvite));
export const VillaInvite = design(() => import("./VillaInvite").then((module) => module.VillaInvite));
export const VivahInvite = design(() => import("./VivahInvite").then((module) => module.VivahInvite));
export const WeddingRideInvite = design(() => import("./WeddingRideInvite").then((module) => module.WeddingRideInvite));
