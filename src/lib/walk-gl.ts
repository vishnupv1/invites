import * as THREE from "three";

function webglAvailable() {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") || probe.getContext("webgl");
  if (!gl) return false;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

export function createWalkRenderer(canvas: HTMLCanvasElement) {
  if (!webglAvailable()) return null;
  const attempts: THREE.WebGLRendererParameters[] = [
    { canvas, antialias: true, alpha: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false },
    { canvas, antialias: false, alpha: false, powerPreference: "default", failIfMajorPerformanceCaveat: false },
  ];
  for (const options of attempts) {
    try {
      const renderer = new THREE.WebGLRenderer(options);
      if (renderer.getContext()) return renderer;
      renderer.dispose();
    } catch {
      /* Try a lighter context. */
    }
  }
  return null;
}

export function releaseWalkRenderer(renderer: THREE.WebGLRenderer) {
  renderer.dispose();
}

export function showWalkStill(
  els: { scroller: HTMLElement; canvas: HTMLCanvasElement; cap: HTMLElement; walk: HTMLElement },
  title: string,
  body: string,
) {
  els.scroller.classList.add("is-still");
  els.canvas.classList.remove("on");
  els.cap.replaceChildren();
  const heading = document.createElement("h1");
  heading.textContent = title;
  const copy = document.createElement("p");
  copy.textContent = body;
  els.cap.append(heading, copy);
  els.walk.style.height = "100%";
}
