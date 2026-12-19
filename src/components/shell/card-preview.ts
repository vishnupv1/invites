export const CARD_STAGE_WIDTH = 390;
export const CARD_STAGE_HEIGHT = 844;

export type CardSlide = {
  left: number;
  right: number;
};

export const CARD_SLIDES: CardSlide[] = [
  { left: 0, right: 1 },
  { left: 1, right: 2 },
  { left: 2, right: 3 },
  { left: 3, right: 4 },
];

type InviteTarget = {
  tops: number[];
  move: (top: number) => void;
};

function pageTops(scroller: HTMLElement) {
  const pages = [...scroller.children].filter(
    (node): node is HTMLElement => node instanceof HTMLElement && node.offsetHeight > scroller.clientHeight * 0.45,
  );
  if (pages.length >= 2) return pages.map((page) => page.offsetTop);
  const step = scroller.clientHeight || CARD_STAGE_HEIGHT;
  const max = Math.max(0, scroller.scrollHeight - step);
  const tops = [0];
  for (let top = step; top < max; top += step) tops.push(top);
  if (max > 0 && tops[tops.length - 1] !== max) tops.push(max);
  return tops;
}

export function inviteScroller(doc: Document) {
  const view = doc.defaultView;
  if (!view) return null;
  let best: HTMLElement | null = null;
  let bestRoom = 0;
  for (const node of doc.querySelectorAll<HTMLElement>("*")) {
    if (node === doc.documentElement || node === doc.body) continue;
    const style = view.getComputedStyle(node);
    if (!/(auto|scroll)/.test(style.overflowY)) continue;
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) continue;
    if (node.clientHeight < view.innerHeight * 0.45) continue;
    const room = node.scrollHeight - node.clientHeight;
    if (room > bestRoom) {
      best = node;
      bestRoom = room;
    }
  }
  return bestRoom > 8 ? best : null;
}

function windowTarget(doc: Document): InviteTarget | null {
  const view = doc.defaultView;
  if (!view || !doc.documentElement) return null;
  const max = Math.max(0, doc.documentElement.scrollHeight - view.innerHeight);
  if (max <= 8) return null;
  const step = view.innerHeight || CARD_STAGE_HEIGHT;
  const tops = [0];
  for (let top = step; top < max; top += step) tops.push(top);
  if (tops[tops.length - 1] !== max) tops.push(max);
  return {
    tops,
    move: (top) => view.scrollTo(0, top),
  };
}

function horizontalTrack(doc: Document) {
  const view = doc.defaultView;
  if (!view) return null;
  let best: HTMLElement | null = null;
  let bestRoom = 0;
  for (const node of doc.querySelectorAll<HTMLElement>("*")) {
    if (node === doc.documentElement || node === doc.body) continue;
    const style = view.getComputedStyle(node);
    if (!/(auto|scroll)/.test(style.overflowX)) continue;
    if (style.visibility === "hidden" || style.display === "none") continue;
    if (node.clientWidth < view.innerWidth * 0.45) continue;
    if (node.clientHeight < view.innerHeight * 0.7) continue;
    const room = node.scrollWidth - node.clientWidth;
    if (room > bestRoom) {
      best = node;
      bestRoom = room;
    }
  }
  return bestRoom > 8 ? best : null;
}

function inviteTarget(doc: Document): InviteTarget | null {
  const track = horizontalTrack(doc);
  if (track) {
    const step = track.clientWidth || CARD_STAGE_WIDTH;
    const max = Math.max(0, track.scrollWidth - step);
    const tops = [0];
    for (let left = step; left < max; left += step) tops.push(left);
    if (max > 0 && tops[tops.length - 1] !== max) tops.push(max);
    return {
      tops,
      move: (left) => {
        track.style.scrollSnapType = "none";
        track.scrollLeft = left;
      },
    };
  }
  const scroller = inviteScroller(doc);
  const inner = scroller
    ? {
        tops: pageTops(scroller),
        room: scroller.scrollHeight - scroller.clientHeight,
        move: (top: number) => {
          scroller.style.scrollSnapType = "none";
          scroller.scrollTop = top;
        },
      }
    : null;
  const page = windowTarget(doc);
  const pageRoom = page ? (page.tops[page.tops.length - 1] ?? 0) : 0;
  if (inner && inner.room >= pageRoom) return inner;
  return page;
}

export function scrollInvite(doc: Document, index: number, clamp = false) {
  const target = inviteTarget(doc);
  if (!target || target.tops.length === 0) return false;
  if (!clamp && index > 0 && target.tops.length <= index) return false;
  const stop = target.tops[Math.min(target.tops.length - 1, Math.max(0, index))] ?? 0;
  target.move(stop);
  return true;
}

function controlName(button: HTMLButtonElement) {
  return (button.getAttribute("aria-label") || button.textContent || "").replace(/\s+/g, " ").trim();
}

function isShown(node: HTMLElement) {
  const view = node.ownerDocument.defaultView;
  if (!view) return false;
  const rect = node.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  let current: HTMLElement | null = node;
  while (current) {
    const style = view.getComputedStyle(current);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
    current = current.parentElement;
  }
  return true;
}

function nextControl(doc: Document) {
  return [...doc.querySelectorAll("button")].find((node) => {
    const name = controlName(node);
    if (!isShown(node)) return false;
    if (/photo|rsvp|send/i.test(name)) return false;
    return /^(continue|next|next reel|next page)$/i.test(name) || /^next · /i.test(name) || node.className.includes("cue") || node.className.includes("is-next");
  }) ?? null;
}

function pageKey(doc: Document) {
  const on = doc.querySelector(".is-on");
  if (on) return on.className;
  const scroller = inviteScroller(doc);
  return String(Math.round(scroller?.scrollTop ?? doc.defaultView?.scrollY ?? 0));
}

function inviteDocument(iframe: HTMLIFrameElement) {
  const doc = iframe.contentDocument;
  const href = doc?.defaultView?.location?.href ?? "";
  if (!doc?.documentElement || !doc.defaultView || !doc.body) return null;
  if (!href.includes("/embed/") || doc.readyState === "loading" || doc.body.childElementCount === 0) return null;
  return doc;
}

export function watchInviteScroll(iframe: HTMLIFrameElement, index: number) {
  let waits = 0;
  let tries = 0;
  let settled = 0;
  let advanced = 0;
  let before = "";
  let timer = 0;
  const tick = () => {
    const doc = inviteDocument(iframe);
    if (!doc) {
      waits += 1;
      if (waits < 120) timer = window.setTimeout(tick, 50);
      return;
    }
    const last = tries >= 79;
    const pager = nextControl(doc);
    if (pager && index > 0) {
      const now = pageKey(doc);
      if (before && now !== before) advanced += 1;
      before = now;
      if (advanced < index) {
        pager.click();
        tries += 1;
        timer = window.setTimeout(tick, 40);
        return;
      }
      return;
    }
    if (scrollInvite(doc, index, last)) {
      if (settled < 8) {
        settled += 1;
        timer = window.setTimeout(tick, 80);
      }
      return;
    }
    tries += 1;
    if (tries < 80) timer = window.setTimeout(tick, 50);
  };
  tick();
  return () => window.clearTimeout(timer);
}
