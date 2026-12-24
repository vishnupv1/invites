import type { InviteFields } from "../types";

export type WishLang = "en" | "ml";

export const WISH_EN = {
  greeting: "Merry Christmas",
  wish: "May your heart be light, your home be happy, and your new year sparkle with beautiful possibilities.",
  sending: "sending you",
  scroll: "Scroll",
  love: "With love",
  cabinHint: "Tap Santa or a gift.",
  roomHint: "Tap a gift.",
  santaHo: "Ho ho ho!",
  santaWish: "Merry Christmas! Go on, open one.",
  cabinFail: "Santa’s cabin",
  roomFail: "The gift room",
  fail: "This walk could not start. Check that 3D graphics (hardware acceleration) are on in this browser, then reload.",
  cabinAria: "A 3D walk through the snow into a cabin, ending at a Christmas tree with Santa and gifts",
  roomAria: "A 3D walk from the street, through a house, to a corner full of gifts",
};

export const WISH_ML = {
  greeting: "ക്രിസ്മസ് ആശംസകൾ",
  wish: "നിങ്ങളുടെ ഹൃദയം ലഘുവായിരിക്കട്ടെ, വീട് സന്തോഷപൂർണ്ണമായിരിക്കട്ടെ, പുതുവർഷം മനോഹരമായ സാധ്യതകളാൽ തിളങ്ങട്ടെ.",
  sending: "നിങ്ങൾക്കായി അയയ്ക്കുന്നു",
  scroll: "താഴേക്ക്",
  love: "സ്നേഹത്തോടെ",
  cabinHint: "സാന്തായെയോ ഒരു സമ്മാനമോ തൊടുക.",
  roomHint: "ഒരു സമ്മാനം തൊടുക.",
  santaHo: "ഹോ ഹോ ഹോ!",
  santaWish: "ക്രിസ്മസ് ആശംസകൾ! ഒന്ന് തുറന്നോളൂ.",
  cabinFail: "സാന്തായുടെ കുടിൽ",
  roomFail: "സമ്മാന മുറി",
  fail: "ഈ നടത്തം തുടങ്ങാനായില്ല. ഈ ബ്രൗസറിൽ 3D ഗ്രാഫിക്സ് ഓണാണെന്ന് ഉറപ്പാക്കി വീണ്ടും ലോഡ് ചെയ്യുക.",
  cabinAria: "മഞ്ഞിലൂടെ സാന്തായുടെ കുടിലിലേക്കുള്ള നടത്തം, ഒടുവിൽ ക്രിസ്മസ് മരവും സാന്തായും സമ്മാനങ്ങളും",
  roomAria: "തെരുവിൽ നിന്ന് വീട്ടിലൂടെ സമ്മാനങ്ങൾ നിറഞ്ഞ മൂലയിലേക്കുള്ള നടത്തം",
};

const GREETINGS = new Set([WISH_EN.greeting, WISH_ML.greeting]);
const WISHES = new Set([WISH_EN.wish, WISH_ML.wish]);

export function wishLangOf(fields: Pick<InviteFields, "lines"> | string | undefined): WishLang {
  const value = (typeof fields === "string" ? fields : fields?.lines ?? "").trim();
  return value === "ml" ? "ml" : "en";
}

export function wishCopy(lang: WishLang) {
  return lang === "ml" ? WISH_ML : WISH_EN;
}

export function sendingLine(sender: string, lang: WishLang) {
  return `${sender} ${wishCopy(lang).sending}`;
}

export function hasMalayalam(text: string) {
  return /[\u0D00-\u0D7F]/.test(text);
}

export function wishUsesMalayalam(lang: WishLang, ...parts: string[]) {
  return lang !== "en" || parts.some(hasMalayalam);
}

export function defaultsForWishLang(lang: WishLang, title: string, message: string) {
  const copy = wishCopy(lang);
  return {
    title: GREETINGS.has(title.trim()) || !title.trim() ? copy.greeting : title,
    message: WISHES.has(message.trim()) || !message.trim() ? copy.wish : message,
  };
}
