type Stop = () => void;

let current: Stop | null = null;

/** Only one card plays at a time. Starting one stops the one before it. */
export function claimLive(stop: Stop) {
  if (current && current !== stop) current();
  current = stop;
}

export function releaseLive(stop: Stop) {
  if (current === stop) current = null;
}
