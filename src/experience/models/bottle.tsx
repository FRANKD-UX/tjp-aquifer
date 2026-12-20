import { Instances, Instance } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { bottleGeometry, oval } from './bottle-geometry';

function BottleOptics({ compact }: { compact: boolean }) {
  const [shell, water] = useMemo(() => {
    const segments = compact ? 68 : 108;
    return [bottleGeometry('shell', segments), bottleGeometry('water', segments)];
  }, [compact]);

  useEffect(() => () => { shell.dispose(); water.dispose(); }, [shell, water]);

  return <>
    <mesh geometry={water} renderOrder={1}>
      <meshPhysicalMaterial color="#e6f8ff" transmission={0.98} roughness={0.055} ior={1.333}
        thickness={0.62} attenuationColor="#a7dcf1" attenuationDistance={4.6} envMapIntensity={0.85} />
    </mesh>
    <mesh geometry={shell} renderOrder={2}>
      <meshPhysicalMaterial color="#f5fcff" transmission={1} roughness={0.077} ior={1.47}
        thickness={0.094} attenuationDistance={6} attenuationColor="#c9eeff"
        clearcoat={0.85} clearcoatRoughness={0.07} envMapIntensity={1.4} />
    </mesh>
  </>;
}

function BottleCap() {
  return <group position-y={3.22}>
    <mesh position-y={0.012}>
      <cylinderGeometry args={[0.269, 0.26, 0.285, 64]} />
      <meshPhysicalMaterial color="#081226" roughness={0.34} metalness={0.18} clearcoat={0.42} />
    </mesh>
    <mesh position-y={0.144}>
      <cylinderGeometry args={[0.253, 0.27, 0.037, 64]} />
      <meshPhysicalMaterial color="#101e36" roughness={0.29} clearcoat={0.38} />
    </mesh>
    <mesh position-y={-0.153}>
      <cylinderGeometry args={[0.254, 0.249, 0.035, 64]} />
      <meshStandardMaterial color="#0b1729" roughness={0.35} metalness={0.2} />
    </mesh>
    <Instances limit={72} range={72}>
      <boxGeometry args={[0.009, 0.214, 0.012]} />
      <meshStandardMaterial color="#15253f" roughness={0.31} metalness={0.24} />
      {Array.from({ length: 72 }, (_, i) => {
        const angle = i / 72 * Math.PI * 2;
        return <Instance key={i} position={[Math.sin(angle) * 0.264, 0.006, Math.cos(angle) * 0.264]} rotation-y={angle} />;
      })}
    </Instances>
  </group>;
}

function Condensation({ compact }: { compact: boolean }) {
  const count = compact ? 85 : 186;
  const drops = useMemo(() => Array.from({ length: count }, (_, i) => {
    const theta = i * 2.39996;
    const y = 0.24 + ((i * 613 % 487) / 487) * 2.12;
    const [x, z] = oval(theta, 0.539, 0.419, 5);
    const size = 0.004 + ((i * 13 % 31) / 31) ** 3 * 0.024;
    return { x, y, z, size, theta };
  }), [count]);

  return <Instances limit={186} range={count} renderOrder={3}>
    <sphereGeometry args={[1, 8, 6]} />
    <meshPhysicalMaterial color="#b4e8fb" transparent opacity={0.64} depthWrite={false}
      roughness={0.11} clearcoat={1} envMapIntensity={1.55} />
    {drops.map(({ x, y, z, size, theta }, i) => <Instance key={i} position={[x, y, z]}
      rotation-y={Math.PI / 2 - theta} scale={[size, size * 1.28, size * 0.52]} />)}
  </Instances>;
}

export function Bottle({ compact }: { compact: boolean }) {
  return <group rotation-y={-0.25}>
    <BottleOptics compact={compact} />
    <BottleCap />
    <Condensation compact={compact} />
  </group>;
}
