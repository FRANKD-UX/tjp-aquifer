import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Matrix4, Vector3, type InstancedMesh } from 'three';
import { streams } from '@/content/purification';
import { flowRuns, pipeCurve } from './layout';

function Stream({ route, stream, moving }: (typeof flowRuns)[number] & { moving: boolean }) {
  const path = useMemo(() => pipeCurve(route), [route]);
  const dots = useRef<InstancedMesh>(null);
  const elapsed = useRef(0);
  const position = useRef(new Vector3());
  const matrix = useRef(new Matrix4());
  const count = Math.min(12, Math.max(2, Math.ceil(path.getLength() / .39)));
  const color = streams[stream].color;

  useFrame(({ invalidate }, delta) => {
    if (!dots.current) return;
    if (moving) elapsed.current += Math.min(delta, .05) * .72 / path.getLength();
    for (let i = 0; i < count; i++) {
      path.getPointAt((elapsed.current + (i + .5) / count) % 1, position.current);
      const { x, y, z } = position.current;
      dots.current.setMatrixAt(i, matrix.current.makeTranslation(x, y, z));
    }
    dots.current.instanceMatrix.needsUpdate = true;
    if (moving) invalidate();
  });

  return <group renderOrder={5}>
    <mesh renderOrder={5}><tubeGeometry args={[path, route.length * 12, .022, 7, false]} />
      <meshBasicMaterial color={color} transparent opacity={.55} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
    <instancedMesh ref={dots} args={[undefined, undefined, count]} frustumCulled={false} renderOrder={6}>
      <sphereGeometry args={[.043, 9, 6]} />
      <meshBasicMaterial color={color} depthTest={false} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  </group>;
}

export function Flow({ step, moving }: { step: number; moving: boolean }) {
  return <>{flowRuns.filter((run) => run.stage === step).map((run) => <Stream key={run.id} {...run} moving={moving} />)}</>;
}
