'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { MathUtils, PerspectiveCamera, Vector3, type DirectionalLight, type Group } from 'three';
import { ease, framing, type Motion } from '../animation/motion';
import { Studio } from '../lighting/studio';
import { Bottle } from '../models/bottle';
import { Atmosphere } from './atmosphere';
import { Water } from './water';

function Set({ motion, stage, moving, compact, onReady, onFailure }: SceneProps) {
  const model = useRef<Group>(null);
  const key = useRef<DirectionalLight>(null);
  const elapsed = useRef(0);
  const getState = useThree((state) => state.get);
  const size = useThree((state) => state.size);
  const sampling = useRef({ total: 0, count: 0, started: 0, scale: 1 });
  const layout = useRef({ height: 0, x: 0, y: 0 });
  const seat = useRef(new Vector3());

  useLayoutEffect(() => {
    const marker = stage.current?.querySelector<HTMLElement>('.stage-framing');
    if (marker) layout.current = { height: marker.offsetHeight, x: marker.offsetLeft, y: marker.offsetTop };
  }, [stage, size.width, size.height]);

  useEffect(() => {
    const { setDpr } = getState();
    const cap = Math.sqrt(3_100_000 / Math.max(1, size.width * size.height));
    const nativeDpr = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5, cap);
    setDpr(nativeDpr * sampling.current.scale);
  }, [compact, getState, size.width, size.height]);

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

    if (moving) {
      const sample = sampling.current;
      elapsed.current += Math.min(delta, .05);
      if (elapsed.current > 2 && delta < .25 && sample.scale > .65) {
        sample.total += delta;
        sample.count++;
        if (sample.total >= 2 && elapsed.current - sample.started >= 2) {
          if (sample.total / sample.count > .033) {
            const { viewport, setDpr } = getState();
            sample.scale *= .8;
            setDpr(viewport.dpr * .8);
          }
          sample.total = 0;
          sample.count = 0;
          sample.started = elapsed.current;
        }
      }
    }
    const portrait = size.width <= 700;
    const shot = framing(story, portrait);
    const { height, x, y } = layout.current;
    if (!height) return;
    const focal = size.height / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)));
    // Match the photographed contact point. Scroll owns the dolly; only pointer motion is damped.
    const crossing = ease(.38, .99, shot.dive);
    const drift = portrait ? 0 : pointer.current.x * .13 + Math.sin(elapsed.current * .36) * .036;
    camera.position.x = MathUtils.damp(camera.position.x, drift, 4, delta);
    camera.position.y = 1.91 + (compact ? 0 : pointer.current.y * .035) - crossing * 2.70;
    camera.position.z = focal * 3.355 / (height * .94 * shot.zoom) + .16;
    camera.lookAt(0, 1.69 - crossing * 2.12, 0);
    camera.updateMatrixWorld();
    const contact = seat.current.set(0, .018, .29).applyMatrix4(camera.matrixWorldInverse);
    const offsetX = size.width * .5 + focal * contact.x / -contact.z - x;
    const offsetY = size.height * .5 - focal * contact.y / -contact.z - y - shot.seatShift * size.height;
    camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);

    // Once the foreground volume fills the view, there is no need to draw the set behind it.
    if (model.current) model.current.visible = shot.waterline > -.08;
    if (key.current) key.current.intensity = 2.05 + reveal * .16 + shot.close * .16;
    scene.environmentIntensity = .98 + reveal * .05;
    if (!framed.current) {
      framed.current = true;
      // Defer the handoff until the first draw and any synchronous shader diagnostics finish.
      queueMicrotask(onReady);
    }
  });

  return <>
    <Studio compact={compact} />
    <directionalLight ref={key} position={[3.8, 4.5, 1.8]} color="#b6e7fe" />
    <group ref={model}><Bottle compact={compact} motion={motion} /></group>
    <Water compact={compact} moving={moving} motion={motion} />
    <Atmosphere compact={compact} moving={moving} motion={motion} />
  </>;
}

type SceneProps = { compact: boolean; moving: boolean; motion: RefObject<Motion>; stage: RefObject<HTMLDivElement | null>; onReady: () => void; onFailure: () => void };

export default function Scene(props: SceneProps) {
  return <Canvas dpr={1} frameloop={props.moving ? 'always' : 'demand'}
    camera={{ near: .08, far: 45, fov: 36, position: [0, 2, 8] }}
    gl={{ alpha: true, antialias: false, powerPreference: props.compact ? 'low-power' : 'high-performance' }}
    onCreated={({ gl }) => { gl.setClearColor(0x020914, 0); gl.transmissionResolutionScale = props.compact ? .30 : .36; }}>
    <Set {...props} />
  </Canvas>;
}
