export type Motion = { story: number; reveal: number };

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function ease(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}
