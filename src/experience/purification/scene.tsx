'use client';

import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { PerspectiveCamera } from 'three';
import type { OrbitControls as Orbit } from 'three-stdlib';
import type { ComponentId } from '@/content/purification';
import { Equipment } from './equipment';
import { Flow } from './flow';
import type { View } from './view';

type Props = { selected: ComponentId; select: (id: ComponentId) => void; ready: () => void; fail: () => void; view: View };

function settleControls(orbit: Orbit) {
  const damping = orbit.enableDamping;
  orbit.enableDamping = false;
  orbit.update();
  orbit.enableDamping = damping;
}

function Stage({ selected, select, ready, fail, view }: Props) {
  const getState = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);
  const drawn = useRef(false);
  const controls = useRef<Orbit>(null);
  const lastCommand = useRef(-1);
  useEffect(() => {
    const { gl } = getState();
    const lost = (event: Event) => { event.preventDefault(); fail(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.debug.onShaderError = fail;
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.debug.onShaderError = null;
    };
  }, [getState, fail]);

  useEffect(() => {
    const { camera, invalidate } = getState();
    const orbit = controls.current;
    if (!orbit || !(camera instanceof PerspectiveCamera)) return;
    const aspect = width / Math.max(height, 1);
    const target = [-.25, 1.55, .3] as const;
    const fit = Math.max(1, (view.separated ? 1.36 : 1.12) / aspect) * (view.separated ? 1.10 : 1);
    settleControls(orbit);
    camera.zoom = 1;
    camera.position.set(target[0] + 3.9 * fit, target[1] + 2.6 * fit, target[2] + 11.8 * fit);
    camera.lookAt(...target);
    orbit.target.set(...target);
    camera.updateProjectionMatrix();
    orbit.update();
    orbit.saveState();
    invalidate();
  }, [getState, width, height, view.separated]);

  useEffect(() => {
    const { camera, invalidate } = getState();
    const orbit = controls.current;
    if (!orbit || !(camera instanceof PerspectiveCamera) || view.command.revision === lastCommand.current) return;
    lastCommand.current = view.command.revision;
    if (view.command.action === 'reset') {
      // OrbitControls keeps pending drag and pan damping even when its input is disabled.
      settleControls(orbit);
      orbit.reset();
    } else {
      const factor = view.command.action === 'closer' ? 1.17 : 1 / 1.17;
      camera.zoom = Math.max(.68, Math.min(2.35, camera.zoom * factor));
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [getState, view.command]);

  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    queueMicrotask(ready);
  });

  return <>
    <OrbitControls ref={controls} enabled={view.gestures} enableDamping={!view.reduced} enableZoom={false}
      minPolarAngle={.39} maxPolarAngle={1.57} />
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
    <Equipment selected={selected} onSelect={select} separated={view.separated} reduced={view.reduced} />
    {view.mode === 'flow' && <Flow step={view.step} moving={view.playing && !view.reduced} />}
  </>;
}

export default function PurificationScene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ fov: 36, near: .1, far: 75, position: [6, 4.5, 12] }}
    gl={{ alpha: true, antialias: true, powerPreference: 'default' }}>
    <Stage {...props} />
  </Canvas>;
}
