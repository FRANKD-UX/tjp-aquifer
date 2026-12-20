import { Environment, Lightformer } from '@react-three/drei';

export function Studio({ compact }: { compact: boolean }) {
  return <>
    <ambientLight intensity={0.26} color="#9abfdf" />
    <directionalLight position={[-3, 5, 4]} intensity={0.78} color="#c1e1ff" />
    <directionalLight position={[3, 4, -2]} intensity={1.9} color="#66c9ef" />
    <Environment frames={1} resolution={compact ? 64 : 128}>
      <Lightformer color="#e1f4ff" intensity={2.2} position={[-3.7, 3.3, 2.6]} target={[0, 1.4, 0]} scale={[0.68, 4.8, 1]} />
      <Lightformer color="#71d5ff" intensity={4.6} position={[3.4, 3.4, -1.35]} target={[0, 1.4, 0]} scale={[0.74, 5, 1]} />
      <Lightformer color="#8cbbec" intensity={0.55} position={[0, 2, 5]} target={[0, 1.8, 0]} scale={[2.5, 4, 1]} />
      <Lightformer color="#c4edff" intensity={3.6} position={[2.65, 2.7, 3.6]} target={[0, 1.4, 0]} scale={[0.38, 5.1, 1]} />
      <Lightformer color="#94b4d4" intensity={1.15} position={[1, 5, .6]} target={[0, 1.5, 0]} scale={[3.8, 1.15, 1]} />
    </Environment>
  </>;
}
