import type { AnnaTheme } from "../components/AnnaInvite";
import type { Baptism2Theme } from "../components/Baptism2Invite";
import type { BeachTheme } from "../components/BeachInvite";
import type { BotanicaTheme } from "../components/BotanicaInvite";
import type { FirstDanceTheme } from "../components/FirstDanceInvite";
import type { HomeTheme } from "../components/HomeInvite";
import type { PeaceTheme } from "../components/PeaceInvite";
import type { ShaadiTheme } from "../components/ShaadiInvite";
import type { ThiruvizhaTheme } from "../components/ThiruvizhaInvite";
import type { PastalTheme } from "../components/PastalInvite";
import type { PalaceTheme } from "../components/PalaceInvite";
import type { MoonlitTheme } from "../components/MoonlitInvite";
import type { VillaTheme } from "../components/VillaInvite";
import type { PullTheme } from "../components/PullInvite";
import type { VivahTheme } from "../components/VivahInvite";
import type { WeddingRideTheme } from "../components/WeddingRideInvite";

export function annaThemeOf(swatch: string): AnnaTheme {
  if (swatch === "emerald") return "sage";
  if (swatch === "midnight") return "dusk";
  return "terracotta";
}

export function homeThemeOf(swatch: string): HomeTheme {
  if (swatch === "rose") return "sunset";
  if (swatch === "midnight") return "night";
  return "day";
}

export function botanicaThemeOf(swatch: string): BotanicaTheme {
  if (swatch === "sage") return "sage";
  if (swatch === "midnight") return "midnight";
  return "blush";
}

export function beachThemeOf(swatch: string): BeachTheme {
  if (swatch === "sky") return "tropical";
  if (swatch === "plum") return "dusk";
  return "sunset";
}

export function vivahThemeOf(swatch: string): VivahTheme {
  if (swatch === "emerald") return "emerald";
  if (swatch === "plum") return "royal";
  return "midnight";
}

export function shaadiThemeOf(swatch: string): ShaadiTheme {
  if (swatch === "emerald") return "emerald";
  if (swatch === "ivory") return "ivory";
  return "rani";
}

export function peaceThemeOf(swatch: string): PeaceTheme {
  if (swatch === "noir") return "noir";
  if (swatch === "sage") return "sage";
  return "blush";
}

export function thiruThemeOf(swatch: string): ThiruvizhaTheme {
  if (swatch === "ivory") return "ivory";
  if (swatch === "emerald") return "emerald";
  return "rani";
}

export function pastalThemeOf(swatch: string): PastalTheme {
  if (swatch === "blush") return "blush";
  if (swatch === "sage") return "sage";
  return "ivory";
}

export function palaceThemeOf(_swatch: string): PalaceTheme {
  return "blush";
}

export function moonlitThemeOf(_swatch: string): MoonlitTheme {
  return "night";
}

export function villaThemeOf(_swatch: string): VillaTheme {
  return "olive";
}

export function pullThemeOf(swatch: string): PullTheme {
  if (swatch === "midnight") return "navy";
  if (swatch === "emerald") return "emerald";
  if (swatch === "plum") return "plum";
  return "burgundy";
}

export function baptism2ThemeOf(swatch: string): Baptism2Theme {
  if (swatch === "rose") return "blush";
  if (swatch === "emerald") return "sage";
  return "sky";
}

export function weddingRideThemeOf(swatch: string): WeddingRideTheme {
  if (swatch === "rose" || swatch === "dusk") return swatch;
  return "sunlit";
}

export function firstDanceThemeOf(swatch: string): FirstDanceTheme {
  if (swatch === "rose" || swatch === "twilight") return swatch;
  return "ivory";
}
