export type Motion = { story: number; reveal: number };

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function ease(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function framing(story: number, portrait: boolean) {
  const close = ease(.15, 1, story);
  const dive = ease(1.04, 1.98, story);
  return {
    close, dive,
    zoom: 1 + close * (portrait ? .06 : .115) + ease(1, 1.46, story) * .035,
    seatShift: close * (portrait ? -.40 : .004) - ease(1.57, 2, story) * .35,
    waterline: 1.10 - dive * 1.34,
  };
}
