import { Instances, Instance, useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { InstancedMesh, Object3D, SRGBColorSpace, Vector2, Vector3, type Texture } from 'three';
import { asset } from '@/lib/assets';
import { framing, type Motion } from '../animation/motion';
import { bottleGeometry, bottleSurface } from './bottle-geometry';
import { refractPlate } from './optical-material';

function setPlateColorSpace(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
}

type BottleProps = { compact: boolean; motion: RefObject<Motion>; onStudioSet?: boolean };

const shellProgram = () => 'aquifer-shell';
const liquidProgram = () => 'aquifer-liquid';

function BottleOptics({ compact, motion, onStudioSet = false }: BottleProps) {
  const [shell, water] = useMemo(() => {
    const segments = compact ? 56 : 88;
    return [bottleGeometry('shell', segments), bottleGeometry('water', segments)];
  }, [compact]);

  const { width, height } = useThree((state) => state.size);
  const plate = useTexture(asset('hero/hero-background-small.webp'), setPlateColorSpace);
  useEffect(() => () => plate.dispose(), [plate]);
  useEffect(() => () => { shell.dispose(); water.dispose(); }, [shell, water]);
  const zoom = useRef({ value: 1 });
  const aspect = width / Math.max(1, height);
  const portrait = width <= 700;
  useFrame(() => { zoom.current.value = 1 + .32 * (framing(motion.current.story, portrait).zoom - 1); });

  // Resize changes the UV crop; remount only the materials so their uniform values are refreshed.
  const crop = `${width}-${height}`;

  return <>
    <mesh geometry={water} renderOrder={1}>
      <meshPhysicalMaterial key={`water-${crop}`} color="#fbfdff" transmission={1} roughness={0.051} ior={1.333}
        thickness={0.59} attenuationColor="#a3dce9" attenuationDistance={4.1} envMapIntensity={0.73}
        transparent depthWrite={false} customProgramCacheKey={onStudioSet ? () => 'aquifer-liquid-studio' : liquidProgram}
        onBeforeCompile={(shader) => refractPlate(plate, aspect, portrait, zoom.current, true, onStudioSet)(shader)} />
    </mesh>
    <mesh geometry={shell} renderOrder={2}>
      <meshPhysicalMaterial key={`shell-${crop}`} color="#fcfdff" transmission={1} roughness={0.103} ior={1.49}
        thickness={0.105} attenuationDistance={7} attenuationColor="#d4eff5"
        clearcoat={0.34} clearcoatRoughness={0.113} envMapIntensity={0.98}
        transparent customProgramCacheKey={onStudioSet ? () => 'aquifer-shell-studio' : shellProgram}
        onBeforeCompile={(shader) => refractPlate(plate, aspect, portrait, zoom.current, false, onStudioSet)(shader)} />
    </mesh>
  </>;
}

const capProfile = [
  [0, -.168], [.235, -.168], [.248, -.158], [.250, -.145], [.248, -.13], [.239, -.123],
  [.242, -.108], [.252, -.102], [.255, -.088], [.256, .111], [.252, .133], [.242, .146],
  [.223, .152], [.186, .153], [0, .153],
].map(([radius, y]) => new Vector2(radius, y));

function BottleCap() {
  return <group position-y={3.22}>
    <mesh>
      <latheGeometry args={[capProfile, 64]} />
      <meshPhysicalMaterial color="#101e36" roughness={0.31} metalness={0.07} clearcoat={0.47} />
    </mesh>
    <Instances limit={68} frames={1}>
      <boxGeometry args={[0.007, 0.198, 0.010]} />
      <meshStandardMaterial color="#132139" roughness={0.38} metalness={0.08} />
      {Array.from({ length: 68 }, (_, i) => {
        const angle = i / 68 * Math.PI * 2;
        return <Instance key={i} position={[Math.sin(angle) * 0.256, 0.009, Math.cos(angle) * 0.256]} rotation-y={angle} />;
      })}
    </Instances>
  </group>;
}

function noise(seed: number) {
  const hash = Math.imul(seed ^ 0x62c107, 0x45d9f3b);
  return (Math.imul(hash ^ (hash >>> 16), 0x45d9f3b) >>> 0) / 4294967296;
}

function Condensation({ compact }: { compact: boolean }) {
  const instance = useRef<InstancedMesh>(null);
  const count = compact ? 104 : 212;
  useLayoutEffect(() => {
    const mesh = instance.current;
    if (!mesh) return;
    const drop = new Object3D();
    const normal = new Vector3();
    const front = new Vector3(0, 0, 1);
    for (let i = 0; i < count; i++) {
      const seed = i * 7;
      const theta = noise(seed) * Math.PI * 2;
      const density = noise(seed + 1);
      const height = .19 + 2.58 * (i % 5 === 0 ? density : Math.pow(density, .72));
      const { x, z, nx, ny, nz } = bottleSurface(theta, height);
      const radius = .0035 + .021 * Math.pow(noise(seed + 2), 3.7);
      const stretch = 1.02 + .38 * noise(seed + 3);
      normal.set(nx, ny, nz).normalize();
      drop.position.set(x, height, z).addScaledVector(normal, .0025);
      drop.quaternion.setFromUnitVectors(front, normal);
      drop.rotateZ((noise(seed + 4) - .5) * .34);
      drop.scale.set(radius, radius * stretch, radius * .51);
      drop.updateMatrix();
      mesh.setMatrixAt(i, drop.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count]);

  return <instancedMesh ref={instance} args={[undefined, undefined, count]} renderOrder={3}>
    <sphereGeometry args={[1, 8, 5]} />
    <meshPhysicalMaterial color="#6b94a3" transparent opacity={0.46} depthWrite={false} roughness={0.13}
      ior={1.333} specularIntensity={1.2} clearcoat={0.82} clearcoatRoughness={0.095} envMapIntensity={1.55} />
  </instancedMesh>;
}

export function Bottle({ compact, motion, onStudioSet }: BottleProps) {
  return <group rotation-y={-0.22}>
    <BottleOptics compact={compact} motion={motion} onStudioSet={onStudioSet} />
    <BottleCap />
    <Condensation compact={compact} />
  </group>;
}
