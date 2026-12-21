'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { ComponentId } from '@/content/purification';
import { Equipment } from './equipment';

type Props = { selected: ComponentId; select: (id: ComponentId) => void; ready: () => void; fail: () => void };

function Stage({ selected, select, ready, fail }: Props) {
  const { gl, size, camera } = useThree();
  const drawn = useRef(false);
  useEffect(() => {
    const lost = (event: Event) => { event.preventDefault(); fail(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.debug.onShaderError = fail;
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.debug.onShaderError = null;
    };
  }, [gl, fail]);

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const target = [-.25, 1.55, .3] as const;
    const fit = Math.max(1, 1.12 / aspect);
    camera.position.set(target[0] + 3.9 * fit, target[1] + 2.6 * fit, target[2] + 11.8 * fit);
    camera.lookAt(...target);
  }, [camera, size.width, size.height]);

  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    queueMicrotask(ready);
  });

  return <>
    <ambientLight intensity={.65} color="#b5d4f2" />
    <directionalLight position={[-3, 7, 6]} color="#e3f3ff" intensity={2.25} />
    <directionalLight position={[4, 2, -4]} color="#66cbff" intensity={2.5} />
    <Environment frames={1} resolution={64}>
      <Lightformer color="#d9eeff" intensity={3.1} position={[-2, 5, 4]} target={[0, 1.4, 0]} scale={[7, 2, 1]} />
      <Lightformer color="#9ad1ff" intensity={3.4} position={[2, 3, -4]} target={[0, 1, 0]} scale={[8, 2, 1]} />
      <Lightformer color="#ceeaff" intensity={1.6} position={[-5, 2, 2]} target={[0, 1, 0]} scale={[1, 4, 1]} />
    </Environment>
    <mesh rotation-x={-Math.PI / 2} position={[-.24, .015, .25]}>
      <planeGeometry args={[13, 7]} />
      <shaderMaterial transparent depthWrite={false} vertexShader={`varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 vUv;
        void main(){float r=length((vUv-.5)*vec2(1.15,1.8)); gl_FragColor=vec4(.005,.013,.024,.75*(1.-smoothstep(.15,.56,r)));}`} />
    </mesh>
    <Equipment selected={selected} onSelect={select} />
  </>;
}

export default function PurificationScene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ fov: 36, near: .1, far: 75, position: [6, 4.5, 12] }}
    gl={{ alpha: true, antialias: true, powerPreference: 'default' }}>
    <Stage {...props} />
  </Canvas>;
}
