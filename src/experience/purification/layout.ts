import { CatmullRomCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from 'three';
import type { ComponentId, streams } from '@/content/purification';

export type Point = [number, number, number];
type PipeRun = { id: string; component: ComponentId; stream: keyof typeof streams; stage: number; route: Point[] };

export const runs: PipeRun[] = [
  { id: 'feed', component: 'inlet', stream: 'feed', stage: 0, route: [[-4.23, 2.69, .55], [-3.53, 2.69, .55]] },
  { id: 'carbon-filter', component: 'pipes', stream: 'treated', stage: 1, route: [[-3.02, 2.69, .55], [-2.64, 2.69, .55], [-2.64, 2.69, .98], [-2.64, 1.88, .98], [-2.17, 1.88, .98]] },
  { id: 'filter-pump', component: 'pipes', stream: 'treated', stage: 2, route: [[-1.53, 1.88, .98], [-1.21, 1.88, .98], [-1.21, .58, .98], [-.99, .58, .98]] },
  { id: 'pump-ro', component: 'pipes', stream: 'treated', stage: 3, route: [[-.44, .81, .98], [-.44, 1.09, .98], [-1.72, 1.09, .98], [-1.72, 1.09, .50], [-1.94, 1.09, .50], [-1.94, 2.44, .50], [-1.94, 2.44, .06], [-1.41, 2.44, .06]] },
  { id: 'between-vessels', component: 'pipes', stream: 'reject', stage: 4, route: [[2.52, 2.44, .06], [2.80, 2.44, .06], [2.80, 2.44, -.51], [-1.62, 2.44, -.51], [-1.62, 1.67, -.51], [-1.62, 1.67, .06], [-1.41, 1.67, .06]] },
  { id: 'upper-permeate', component: 'product', stream: 'product', stage: 4, route: [[2.53, 2.55, .23], [2.71, 2.55, .23], [2.71, 2.55, .58], [1.95, 2.55, .58], [1.95, 1.78, .58]] },
  { id: 'lower-permeate', component: 'product', stream: 'product', stage: 4, route: [[2.53, 1.78, .23], [2.71, 1.78, .23], [2.71, 1.78, .58], [1.95, 1.78, .58]] },
  { id: 'permeate-header', component: 'product', stream: 'product', stage: 4, route: [[1.95, 1.78, .58], [1.95, 1.52, .58], [1.95, 1.52, .98], [1.95, 1.33, .98]] },
  { id: 'reject-meter', component: 'concentrate', stream: 'reject', stage: 5, route: [[2.52, 1.67, .06], [3.00, 1.67, .06], [3.00, 1.67, .98], [2.66, 1.67, .98], [2.66, 1.33, .98]] },
  { id: 'product-out', component: 'product', stream: 'product', stage: 5, route: [[1.95, .74, .98], [1.95, .47, .98], [3.76, .47, .98]] },
  { id: 'reject-out', component: 'concentrate', stream: 'reject', stage: 5, route: [[2.66, .74, .98], [2.66, .84, 1.53], [3.76, .84, 1.53]] },
];

// These paths are shown on the visible side of equipment; they explain direction, not velocity.
export const flowRuns = [...runs, ...([
  { id: 'through-carbon', component: 'carbon', stream: 'feed', stage: 1, route: [[-3.53, 2.69, .55], [-3.27, 2.69, .98], [-3.27, .52, .98]] },
  { id: 'through-filter', component: 'sediment', stream: 'treated', stage: 2, route: [[-2.17, 1.88, .98], [-1.97, 1.81, 1.24], [-1.97, 1.09, 1.24], [-1.74, 1.09, 1.24], [-1.74, 1.81, 1.24], [-1.53, 1.88, .98]] },
  { id: 'first-vessel', component: 'membrane', stream: 'treated', stage: 4, route: [[-1.41, 2.44, .06], [-1.02, 2.55, .475], [2.25, 2.55, .475], [2.52, 2.44, .06]] },
  { id: 'second-vessel', component: 'membrane', stream: 'reject', stage: 4, route: [[-1.41, 1.67, .06], [-1.02, 1.78, .475], [2.25, 1.78, .475], [2.52, 1.67, .06]] },
  { id: 'through-product-meter', component: 'meters', stream: 'product', stage: 5, route: [[1.95, 1.33, .98], [1.95, 1.21, 1.09], [1.95, .83, 1.09], [1.95, .74, .98]] },
  { id: 'through-reject-meter', component: 'meters', stream: 'reject', stage: 5, route: [[2.66, 1.33, .98], [2.66, 1.21, 1.09], [2.66, .83, 1.09], [2.66, .74, .98]] },
] satisfies PipeRun[])];

export function pipeCurve(route: Point[]) {
  const points = route.map((point) => new Vector3(...point));
  const curve = new CurvePath<Vector3>();
  let previous = points[0];
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i];
    const radius = Math.min(.11, corner.distanceTo(points[i - 1]) * .43, corner.distanceTo(points[i + 1]) * .43);
    const before = corner.clone().add(points[i - 1].clone().sub(corner).setLength(radius));
    const after = corner.clone().add(points[i + 1].clone().sub(corner).setLength(radius));
    curve.add(new LineCurve3(previous, before));
    curve.add(new QuadraticBezierCurve3(before, corner, after));
    previous = after;
  }
  curve.add(new LineCurve3(previous, points.at(-1)!));
  // Parameterise a single smooth tube through the radiused elbows and straight runs.
  return new CatmullRomCurve3(curve.getPoints(5));
}
