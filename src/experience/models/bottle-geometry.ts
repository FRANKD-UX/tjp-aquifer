import { BufferAttribute, BufferGeometry } from 'three';

type Ring = readonly [height: number, width: number, depth: number, exponent: number];

// The outer mould is also the surface sampled by the condensation instancer.
const body: Ring[] = [
  [.092, .002, .002, 4], [.085, .27, .21, 4], [.045, .39, .303, 4.2],
  [.019, .445, .344, 4.3], [.018, .48, .371, 4.45], [.037, .504, .392, 4.5],
  [.068, .521, .405, 4.5], [.117, .529, .413, 4.5], [.18, .531, .415, 4.55],
  [.28, .528, .412, 4.6], [.54, .526, .410, 4.6], [1.18, .530, .414, 4.6],
  [1.86, .532, .415, 4.55], [2.23, .53, .413, 4.55], [2.34, .526, .408, 4.5],
  [2.40, .514, .398, 4.4], [2.459, .478, .372, 4.25], [2.515, .44, .344, 4.05],
  [2.64, .365, .294, 3.55], [2.765, .295, .246, 2.85], [2.833, .261, .224, 2.4],
  [2.883, .241, .217, 2.15], [2.934, .233, .217, 2], [2.984, .233, .220, 2],
];

// Return along the cavity from the rolled lip to the thicker base.
const shell: Ring[] = [...body,
  [3.000, .249, .244, 2], [3.013, .259, .257, 2], [3.041, .258, .257, 2],
  [3.061, .239, .236, 2], [3.090, .230, .228, 2], [3.243, .231, .231, 2],
  [3.268, .225, .225, 2], [3.276, .204, .204, 2], [3.259, .195, .195, 2],
  [3.065, .194, .194, 2], [2.915, .205, .195, 2.1], [2.837, .227, .196, 2.4],
  [2.757, .269, .22, 2.85], [2.626, .346, .264, 3.55], [2.49, .429, .32, 4.1],
  [2.388, .49, .376, 4.4], [2.29, .503, .389, 4.5], [1.22, .505, .391, 4.55],
  [.28, .503, .389, 4.55], [.174, .487, .376, 4.5], [.133, .44, .334, 4.3],
  [.121, .341, .257, 4.2], [.151, .002, .002, 4],
];

const water: Ring[] = [
  [.154, .002, .002, 4], [.129, .337, .253, 4.2], [.145, .431, .327, 4.3],
  [.179, .481, .368, 4.5], [.285, .497, .383, 4.55], [1.22, .500, .385, 4.55],
  [2.29, .499, .383, 4.5], [2.385, .485, .369, 4.4], [2.484, .424, .313, 4.1],
  [2.563, .375, .283, 3.78],
  // The liquid pulls up at the wall and settles towards a level centre.
  [2.593, .362, .275, 3.67], [2.596, .356, .269, 3.67], [2.585, .345, .261, 3.67],
  [2.574, .324, .245, 3.67], [2.571, .297, .224, 3.67], [2.571, .002, .002, 3.67],
];

function oval(theta: number, width: number, depth: number, exponent: number) {
  const x = Math.cos(theta);
  const z = Math.sin(theta);
  const radius = (Math.abs(x) ** exponent + Math.abs(z) ** exponent) ** (-1 / exponent);
  return [width * x * radius, depth * z * radius];
}

export function bottleSurface(theta: number, height: number) {
  const upper = body.findIndex((ring) => ring[0] >= height);
  const a = body[upper - 1];
  const b = body[upper];
  const t = (height - a[0]) / (b[0] - a[0]);
  // Interpolate the same two cross-sections that form the triangulated wall.
  const start = oval(theta, a[1], a[2], a[3]);
  const end = oval(theta, b[1], b[2], b[3]);
  const x = start[0] + (end[0] - start[0]) * t;
  const z = start[1] + (end[1] - start[1]) * t;
  const width = a[1] + (b[1] - a[1]) * t;
  const depth = a[2] + (b[2] - a[2]) * t;
  const exponent = a[3] + (b[3] - a[3]) * t;
  const nx = Math.sign(x) * (Math.abs(x / width) ** (exponent - 1)) / width;
  const nz = Math.sign(z) * (Math.abs(z / depth) ** (exponent - 1)) / depth;
  const ny = -(nx * (end[0] - start[0]) + nz * (end[1] - start[1])) / (b[0] - a[0]);
  return { x, z, nx, ny, nz };
}

export function bottleGeometry(layer: 'shell' | 'water', segments: number) {
  const profile = layer === 'shell' ? shell : water;
  const positions = new Float32Array(profile.length * segments * 3);
  const indices = new Uint16Array((profile.length - 1) * segments * 6);
  profile.forEach(([height, width, depth, exponent], row) => {
    for (let column = 0; column < segments; column++) {
      const theta = column / segments * Math.PI * 2;
      const [x, z] = oval(theta, width, depth, exponent);
      const vertex = row * segments + column;
      positions.set([x, height, z], vertex * 3);
      if (row > 0) {
        const a = (row - 1) * segments + column;
        const b = (row - 1) * segments + (column + 1) % segments;
        indices.set([a, a + segments, b, b, a + segments, b + segments], ((row - 1) * segments + column) * 6);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}
