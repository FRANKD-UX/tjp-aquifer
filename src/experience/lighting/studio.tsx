import { Environment, Lightformer } from '@react-three/drei';

export function Studio({ compact }: { compact: boolean }) {
  return <>
    <ambientLight intensity={0.42} color="#9abfdf" />
    <directionalLight position={[-3, 5, 4]} intensity={1.5} color="#c1e1ff" />
    <directionalLight position={[3, 3, -2]} intensity={2.2} color="#45cfff" />
    <Environment frames={1} resolution={compact ? 64 : 128}>
      <Lightformer color="#e1f4ff" intensity={3.4} position={[-3, 4, 3]} target={[0, 1.4, 0]} scale={[1.5, 6, 1]} />
      <Lightformer color="#61d6ff" intensity={4} position={[3.4, 2, -1.8]} target={[0, 1.4, 0]} scale={[0.65, 6, 1]} />
      <Lightformer color="#8cbbec" intensity={1.2} position={[0, 2, 5]} target={[0, 1.8, 0]} scale={[2.5, 4, 1]} />
      <Lightformer color="#c4edff" intensity={2.4} position={[2.1, 2.6, 4]} target={[0, 1.4, 0]} scale={[0.35, 5.5, 1]} />
      <Lightformer color="#274d82" intensity={1} position={[0, 6, 0]} target={[0, 0, 0]} scale={[5, 3, 1]} />
    </Environment>
  </>;
}
