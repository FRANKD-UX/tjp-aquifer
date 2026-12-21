'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils, PerspectiveCamera, type Group } from 'three';
import { Studio } from '../lighting/studio';
import { Bottle } from './bottle';

type Props = { angle: number; aim: number; zoom: number; reduced: boolean; ready: () => void; fail: () => void };

function Product({ angle, aim, zoom, reduced, ready, fail }: Props) {
  const getState = useThree((state) => state.get);
  const compact = useThree((state) => state.size.width < 600);
  const model = useRef<Group>(null);
  const motion = useRef({ story: 0, reveal: 1 });
  const pose = useRef({ angle, aim, zoom });
  const drawn = useRef(false);

  useEffect(() => {
    const { gl } = getState();
    const onLost = (event: Event) => { event.preventDefault(); fail(); };
    gl.domElement.addEventListener('webglcontextlost', onLost);
    gl.debug.onShaderError = fail;
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', onLost);
      gl.debug.onShaderError = null;
    };
  }, [fail, getState]);

  useFrame(({ camera, size, invalidate }, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !model.current || !size.width || !size.height) return;
    const current = pose.current;
    const angleError = MathUtils.euclideanModulo(angle - current.angle + Math.PI, 2 * Math.PI) - Math.PI;
    const blend = reduced || !drawn.current ? 1 : 1 - Math.exp(-9 * Math.min(delta, .04));
    current.angle = Math.abs(angleError) < .001 || blend === 1 ? angle : current.angle + angleError * blend;
    current.aim = Math.abs(aim - current.aim) < .001 ? aim : MathUtils.lerp(current.aim, aim, blend);
    current.zoom = Math.abs(zoom - current.zoom) < .001 ? zoom : MathUtils.lerp(current.zoom, zoom, blend);
    model.current.rotation.y = current.angle;
    const distance = 6.28 * Math.max(1, .64 * size.height / size.width) / current.zoom;
    camera.position.set(0, current.aim + .10, distance);
    camera.lookAt(0, current.aim, 0);
    if (!reduced && (Math.abs(angleError) >= .001 || current.aim !== aim || current.zoom !== zoom)) invalidate();
    if (!drawn.current) { drawn.current = true; queueMicrotask(ready); }
  });

  return <>
    <Studio compact={compact} />
    <directionalLight intensity={2.15} position={[3.8, 4.5, 1.8]} color="#b6e7fe" />
    <group ref={model}><Bottle compact={compact} motion={motion} onStudioSet /></group>
  </>;
}

export default function ProductScene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ fov: 36, near: .08, far: 25, position: [0, 1.78, 6.28] }}
    gl={{ alpha: true, antialias: true }} onCreated={({ gl }) => { gl.setClearColor(0x020914, 0); gl.transmissionResolutionScale = .34; }}>
    <Product {...props} />
  </Canvas>;
}
