'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { MathUtils, PerspectiveCamera, type DirectionalLight, type Group } from 'three';
import { ease, type Motion } from '../animation/motion';
import { Studio } from '../lighting/studio';
import { Bottle } from '../models/bottle';
import { Atmosphere } from './atmosphere';
import { Water } from './water';

function Set({ motion, moving, compact, onReady, onFailure }: SceneProps) {
  const model = useRef<Group>(null);
  const key = useRef<DirectionalLight>(null);
  const elapsed = useRef(0);
  const getState = useThree((state) => state.get);

  useEffect(() => {
    const { gl } = getState();
    const canvas = gl.domElement;
    const loseContext = (event: Event) => { event.preventDefault(); onFailure(); };
    const shaderError = () => onFailure();
    canvas.addEventListener('webglcontextlost', loseContext);
    gl.debug.onShaderError = shaderError;
    return () => {
      canvas.removeEventListener('webglcontextlost', loseContext);
      gl.debug.onShaderError = null;
    };
  }, [getState, onFailure]);

  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (compact || !moving) return;
    const move = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - .5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - .5) * 2;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [compact, moving]);

  const framed = useRef(false);
  useFrame(({ camera, size, scene }, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !size.width || !size.height) return;
    const { story, reveal } = motion.current;

    if (moving) elapsed.current += Math.min(delta, .05);
    const portrait = size.width <= 700;
    const close = ease(.15, 1, story);
    const dive = ease(1.05, 2, story);
    const fittedHeight = portrait
      ? Math.min(530, Math.max(340, window.innerHeight * .53)) / size.height
      : Math.min(880, Math.max(420, size.height * .67)) / size.height;
    const baseDistance = 3.39 / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * fittedHeight * .94);
    const targetX = portrait ? 0 : pointer.current.x * .09 + Math.sin(elapsed.current * .36) * .045;
    const desiredY = 1.99 + (compact ? 0 : pointer.current.y * .04) + close * .19 - dive * 4.45;
    const desiredZ = baseDistance * (1 - close * .39 + dive * .28);
    const blend = framed.current && moving ? 1 - Math.exp(-delta * 5.5) : 1;
    camera.position.lerp({ x: targetX, y: desiredY, z: desiredZ }, blend);
    camera.lookAt(0, 1.69 + close * .26 - dive * 3.05, 0);
    // A shifted lens keeps the model to the right without turning the product.
    const offsetX = portrait ? 0 : size.width * -.23;
    const offsetY = portrait ? size.height * -.19 + close * size.height * .12 : close * size.height * .055;
    if (camera.view?.fullWidth !== size.width || camera.view.fullHeight !== size.height || camera.view.offsetX !== offsetX || camera.view.offsetY !== offsetY) {
      camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);
    }

    if (model.current) model.current.visible = dive < .78;
    if (key.current) key.current.intensity = .65 + reveal * 2.4 + close * .95;
    scene.environmentIntensity = (.55 + reveal * .45) * (1 + close * .23);
    if (!framed.current) {
      framed.current = true;
      // Defer the handoff until the first draw and any synchronous shader diagnostics finish.
      queueMicrotask(onReady);
    }
  });

  return <>
    <Studio compact={compact} />
    <directionalLight ref={key} position={[3, 3, 2]} color="#bbecff" />
    <group ref={model}><Bottle compact={compact} /></group>
    <Water compact={compact} moving={moving} />
    <Atmosphere compact={compact} moving={moving} motion={motion} />
  </>;
}

type SceneProps = { compact: boolean; moving: boolean; motion: RefObject<Motion>; onReady: () => void; onFailure: () => void };

export default function Scene(props: SceneProps) {
  const raw = typeof window === 'undefined' ? 1 : window.devicePixelRatio;
  const pixelLimit = 3_100_000;
  const adaptive = typeof window === 'undefined' ? 1 : Math.sqrt(pixelLimit / (window.innerWidth * window.innerHeight));
  const dpr = Math.min(raw || 1, props.compact ? 1.25 : 1.5, adaptive);
  return <Canvas dpr={dpr} frameloop={props.moving ? 'always' : 'demand'} performance={{ min: .5 }}
    camera={{ near: .08, far: 45, fov: 36, position: [0, 2, 8] }}
    gl={{ alpha: true, antialias: !props.compact, powerPreference: props.compact ? 'low-power' : 'high-performance' }}
    onCreated={({ gl }) => { gl.setClearColor(0x020914, 0); gl.transmissionResolutionScale = props.compact ? .34 : .46; }}>
    <Set {...props} />
  </Canvas>;
}
