import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { ShaderMaterial } from 'three';
import { ease, type Motion } from '../animation/motion';

const vertex = /* glsl */`
  uniform float uTime;
  uniform float uDive;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + 6.0 + uTime * mix(.025,.16,uDive), 10.0) - 6.0;
    p.x += sin(p.y * 1.65 + p.z * 2.0 + uTime * .24) * .17;
    vec4 view = modelViewMatrix * vec4(p,1.0);
    vFade = smoothstep(.8,3.0,-view.z) * (1.0 - smoothstep(8.0,16.0,-view.z));
    gl_PointSize = clamp(mix(11.0,36.0,uDive) / -view.z, 1.0, 11.0);
    gl_Position = projectionMatrix * view;
  }
`;

const fragment = /* glsl */`
  uniform float uDive;
  varying float vFade;
  void main() {
    float edge = length(gl_PointCoord - .5);
    float dust = 1.0 - smoothstep(.1,.5,edge);
    float bubble = smoothstep(.24,.42,edge)*(1.0-smoothstep(.43,.5,edge));
    gl_FragColor = vec4(.53,.84,1.0, vFade * mix(dust*.34, bubble*.52 + dust*.09,uDive));
  }
`;

export function Atmosphere({ compact, moving, motion }: { compact: boolean; moving: boolean; motion: RefObject<Motion> }) {
  const material = useRef<ShaderMaterial>(null);
  const count = compact ? 48 : 132;
  const positions = useMemo(() => new Float32Array(Array.from({ length: count * 3 }, (_, i) =>
    ((Math.sin(i * 998.274 + 45.54) * 4328.82) % 1 + 1) % 1 * 10 - 5)), [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uDive: { value: 0 } }), []);
  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.uniforms.uDive.value = ease(1.1, 1.95, motion.current.story);
    if (moving) material.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });
  return <points frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
  </points>;
}
