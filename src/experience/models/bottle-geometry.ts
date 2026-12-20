import { BufferGeometry, Float32BufferAttribute } from 'three';

// Height, half width, half depth, and superellipse exponent. The last rows
// return down the interior from the open mouth to the raised inner floor.
const shell = [
  [0.055, 0.002, 0.002, 4], [0.025, 0.37, 0.29, 4], [0.015, 0.47, 0.36, 5],
  [0.055, 0.51, 0.39, 5], [0.11, 0.53, 0.41, 5], [0.18, 0.54, 0.42, 5],
  [0.26, 0.535, 0.415, 5], [2.34, 0.535, 0.415, 5], [2.42, 0.525, 0.405, 5],
  [2.48, 0.49, 0.38, 5], [2.89, 0.29, 0.255, 2.8], [2.94, 0.25, 0.235, 2.2],
  [3.01, 0.235, 0.225, 2], [3.02, 0.267, 0.267, 2], [3.07, 0.267, 0.267, 2],
  [3.09, 0.23, 0.23, 2], [3.27, 0.23, 0.23, 2], [3.28, 0.193, 0.193, 2],
  [3.09, 0.192, 0.192, 2], [2.95, 0.205, 0.2, 2.2], [2.86, 0.25, 0.215, 2.8],
  [2.43, 0.475, 0.36, 5], [2.35, 0.499, 0.379, 5], [0.24, 0.499, 0.379, 5],
  [0.16, 0.464, 0.344, 5], [0.124, 0.36, 0.275, 4], [0.143, 0.002, 0.002, 4],
];

const water = [
  [0.146, 0.002, 0.002, 4], [0.132, 0.36, 0.275, 4], [0.17, 0.457, 0.337, 5],
  [0.25, 0.491, 0.371, 5], [2.33, 0.491, 0.371, 5], [2.41, 0.47, 0.351, 5],
  [2.67, 0.338, 0.271, 3.65], [2.685, 0.33, 0.263, 3.65],
  [2.667, 0.311, 0.246, 3.65], [2.667, 0.002, 0.002, 3.65],
];

export function oval(theta: number, width: number, depth: number, exponent: number) {
  const x = Math.cos(theta);
  const z = Math.sin(theta);
  const radius = (Math.abs(x) ** exponent + Math.abs(z) ** exponent) ** (-1 / exponent);
  return [width * x * radius, depth * z * radius];
}

export function bottleGeometry(layer: 'shell' | 'water', segments: number) {
  const profile = layer === 'shell' ? shell : water;
  const positions: number[] = [];
  const indices: number[] = [];
  profile.forEach(([height, width, depth, exponent], row) => {
    for (let column = 0; column < segments; column++) {
      const theta = column / segments * Math.PI * 2;
      const [x, z] = oval(theta, width, depth, exponent);
      const ripple = 1 + Math.sin(theta * 12 + height * 8) * 0.0012;
      positions.push(x * ripple, height, z * ripple);
      if (row > 0) {
        const a = (row - 1) * segments + column;
        const b = (row - 1) * segments + (column + 1) % segments;
        indices.push(a, a + segments, b, b, a + segments, b + segments);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
