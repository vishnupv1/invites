import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { InviteView } from "../components/InviteView";
import { getTemplate, sampleFor } from "../data/templates";

const OPENER = /^(break the seal|open invitation|open the invitation|join our journey|tear open|untie the ribbon|light the lantern|pull the rope|pull to open|open the doors|enter the invitation|lift the veil|open the door|open your gift|reveal the date|tap the bottle|tap the seal)/i;
const GUARD = Symbol.for("ir.embedScrollGuard");

function controlName(button: HTMLButtonElement) {
  return (button.getAttribute("aria-label") || button.textContent || "").replace(/\s+/g, " ").trim();
}

function press(button: HTMLButtonElement) {
  button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
}

// These previews are scaled iframes on the landing and browse pages. The browser
// follows scrollIntoView and focus out of the frame and moves the page.
function containPreviewScroll() {
  const marked = Element.prototype as typeof Element.prototype & { [GUARD]?: boolean };
  if (window.parent === window || marked[GUARD]) return;
  marked[GUARD] = true;
  const focus = HTMLElement.prototype.focus;
  Element.prototype.scrollIntoView = function (this: Element, arg?: boolean | ScrollIntoViewOptions) {
    const options = typeof arg === "object" && arg ? arg : undefined;
    const block = typeof arg === "boolean" ? (arg ? "start" : "end") : (options?.block ?? "start");
    const behavior = options?.behavior === "smooth" ? "smooth" : "auto";
    let scroller: HTMLElement | null = this.parentElement;
    while (scroller) {
      const style = getComputedStyle(scroller);
      const scrolls = /(auto|scroll)/.test(style.overflowY) && scroller.scrollHeight > scroller.clientHeight + 1;
      if (scrolls) break;
      scroller = scroller.parentElement;
    }
    if (!scroller) return;
    const box = this.getBoundingClientRect();
    const origin = scroller.getBoundingClientRect();
    const top = box.top - origin.top + scroller.scrollTop;
    let aligned = top;
    if (block === "center") aligned = top - (scroller.clientHeight - box.height) / 2;
    else if (block === "end") aligned = top - scroller.clientHeight + box.height;
    else if (block === "nearest") {
      const above = top < scroller.scrollTop;
      const below = top + box.height > scroller.scrollTop + scroller.clientHeight;
      if (!above && !below) return;
      aligned = above ? top : top - scroller.clientHeight + box.height;
    }
    scroller.scrollTo({ top: Math.max(0, aligned), behavior });
  };
  HTMLElement.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
    focus.call(this, { ...options, preventScroll: true });
  };
}

containPreviewScroll();

/** A phone-sized document. Viewport units inside match a 390×844 phone, same as the editor’s mobile preview. */
export function EmbedInvite() {
  const { id } = useParams();
  const template = getTemplate(id);
  const root = useRef<HTMLDivElement>(null);
  const [take, setTake] = useState(0);
  const hold = new URLSearchParams(window.location.search).has("hold");

  useEffect(() => {
    document.documentElement.classList.add("ir-embed");
    return () => document.documentElement.classList.remove("ir-embed");
  }, []);

  useEffect(() => {
    const node = root.current;
    if (hold || !node || !template) return;
    let play = 0;
    let again = 0;
    let tries = 0;
    const attempt = () => {
      const opener = [...node.querySelectorAll("button")].find((button) => OPENER.test(controlName(button)));
      if (!opener && tries < 40) {
        tries += 1;
        play = window.setTimeout(attempt, 50);
        return;
      }
      if (!opener) return;
      press(opener);
      again = window.setTimeout(() => setTake((value) => value + 1), 7000);
    };
    play = window.setTimeout(attempt, 400);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(again);
    };
  }, [take, template, hold]);

  if (!template) return null;
  return (
    <div ref={root}>
      <InviteView key={take} template={template} fields={sampleFor(template, template.events[0])} live />
    </div>
  );
}
