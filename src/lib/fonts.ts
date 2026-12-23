import { useEffect } from "react";
import { CALLIGRAPHY_FONTS } from "../data/calligraphy-fonts";

const FAMILIES = {
  "Alex Brush": "Alex+Brush",
  Allura: "Allura",
  Amiri: "Amiri:wght@400;700",
  "Bodoni Moda": "Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,600;1,6..96,500",
  Caprasimo: "Caprasimo",
  Caveat: "Caveat:wght@500;600;700",
  Cinzel: "Cinzel:wght@500;600;700",
  "Cinzel Decorative": "Cinzel+Decorative:wght@400;700",
  "Cormorant Garamond": "Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600",
  "DM Sans": "DM+Sans:wght@400;500;700",
  "EB Garamond": "EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600",
  Figtree: "Figtree:wght@400;600",
  Fredoka: "Fredoka:wght@400;500;600;700",
  Geist: "Geist:wght@400;500;600;700",
  "Geist Mono": "Geist+Mono:wght@400;500",
  Gloock: "Gloock",
  "Great Vibes": "Great+Vibes",
  "IM Fell English": "IM+Fell+English:ital@0;1",
  "Instrument Sans": "Instrument+Sans:wght@400;500;600;700",
  Jost: "Jost:wght@400;500;600",
  Karla: "Karla:wght@400;500;700",
  Lora: "Lora:ital,wght@0,500;0,600;1,500",
  "Marcellus SC": "Marcellus+SC",
  "Monsieur La Doulaise": "Monsieur+La+Doulaise",
  "Mrs Saint Delafield": "Mrs+Saint+Delafield",
  "Noto Sans Malayalam": "Noto+Sans+Malayalam:wght@400;600",
  "Noto Sans Tamil": "Noto+Sans+Tamil:wght@400;600;700",
  "Noto Serif Tamil": "Noto+Serif+Tamil:wght@600;700",
  Nunito: "Nunito:wght@400;600;700;800",
  "Nunito Sans": "Nunito+Sans:wght@400;600;700;800",
  Parisienne: "Parisienne",
  "Pinyon Script": "Pinyon+Script",
  "Playfair Display": "Playfair+Display:ital,wght@0,500;0,600;0,700;1,500",
  "Rozha One": "Rozha+One",
  Yesteryear: "Yesteryear",
  Sacramento: "Sacramento",
  "Special Elite": "Special+Elite",
  "Tiro Devanagari Hindi": "Tiro+Devanagari+Hindi",
} as const;

const QUERIES: Record<string, string> = { ...FAMILIES };
for (const name of CALLIGRAPHY_FONTS) QUERIES[name] ??= name.replaceAll(" ", "+");

export type FontFamily = keyof typeof FAMILIES | (typeof CALLIGRAPHY_FONTS)[number];

function load(family: FontFamily) {
  const key = `font-${family.replaceAll(" ", "-").toLowerCase()}`;
  if (document.getElementById(key)) return;
  const link = document.createElement("link");
  link.id = key;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${QUERIES[family]}&display=swap`;
  document.head.appendChild(link);
}

export function useFonts(...families: FontFamily[]) {
  const key = families.join("|");
  useEffect(() => {
    for (const family of key.split("|") as FontFamily[]) load(family);
  }, [key]);
}
