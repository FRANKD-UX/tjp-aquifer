'use client';

import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { LineCurve3, Quaternion, Vector3, type Mesh, PerspectiveCamera } from 'three';
import type { OrbitControls as Orbit } from 'three-stdlib';
import { facilityLayout, type ZoneId } from '@/content/startup-facility';

type Layout = ReturnType<typeof facilityLayout>;
export type FacilityCamera = { action: 'nearer' | 'wider' | 'left' | 'right' | 'reset'; count: number };
type Props = { layout: Layout; selected: ZoneId; select: (id: ZoneId) => void; flow: boolean; reduced: boolean;
  gestures: boolean; cameraAction: FacilityCamera; ready: () => void; fail: () => void };
type Point = [number, number, number];
const steel = '#86a7b9';
const blue = '#246894';
const dark = '#142a3c';
const frost = '#a4d8e6';

function Block({ at, size, color = steel, metal = .28 }: { at: Point; size: Point; color?: string; metal?: number }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={color} metalness={metal} roughness={.46} /></mesh>;
}

function Cylinder({ at, radius, length, color = steel, horizontal = false, cap = radius }: {
  at: Point; radius: number; length: number; color?: string; horizontal?: boolean; cap?: number;
}) {
  return <mesh position={at} rotation-z={horizontal ? Math.PI / 2 : 0}>
    <cylinderGeometry args={[cap, radius, length, 20]} /><meshStandardMaterial color={color} metalness={.28} roughness={.34} />
  </mesh>;
}

function Tank({ x, z, treated }: { x: number; z: number; treated: boolean }) {
  const color = treated ? '#3e88a3' : '#1f567d';
  return <>
    <Cylinder at={[x, .19, z]} radius={.41} length={.14} color={dark} />
    <Cylinder at={[x, .72, z]} radius={.37} length={1.02} color={color} />
    <Cylinder at={[x, 1.30, z]} radius={.37} cap={.25} length={.16} color={color} />
    <Cylinder at={[x, 1.41, z]} radius={.14} length={.09} color={steel} />
    {[.43, .96].map((y) => <Cylinder key={y} at={[x, y, z]} radius={.378} length={.026} color={steel} />)}
    <Cylinder at={[x + .39, .40, z]} radius={.05} length={.17} horizontal />
  </>;
}

function Skid() {
  return <>
    <Block at={[0, .21, 0]} size={[1.73, .18, .72]} color={steel} />
    {[-.72, .72].map((x) => <Block key={x} at={[x, .81, -.23]} size={[.07, 1.10, .08]} color={steel} />)}
    <Block at={[0, 1.36, -.23]} size={[1.5, .09, .08]} />
    {[.73, 1.05].map((y) => <group key={y}>
      <Cylinder at={[0, y, -.12]} radius={.14} length={1.33} color={blue} horizontal />
      {[-.66, .66].map((x) => <Cylinder key={x} at={[x, y, -.12]} radius={.147} length={.085} horizontal />)}
      <Cylinder at={[.70, y - .13, -.12]} radius={.035} length={.26} />
    </group>)}
    <Cylinder at={[-.43, .43, .16]} radius={.13} length={.43} color={dark} horizontal />
    <Block at={[.52, 1.25, -.11]} size={[.34, .24, .22]} color={dark} />
    <Block at={[.52, 1.27, .011]} size={[.24, .09, .012]} color={frost} />
  </>;
}

function Conveyor({ filling }: { filling: boolean }) {
  return <>
    {[-.61, .61].map((x) => <Block key={x} at={[x, .43, 0]} size={[.09, .68, .65]} />)}
    <Block at={[0, .74, 0]} size={[1.56, .13, .54]} />
    <Block at={[0, .82, 0]} size={[1.43, .035, .39]} color={dark} />
    {[-.53, -.21, .11, .43].map((x) => <group key={x}>
      {filling ? <><Cylinder at={[x, .98, 0]} radius={.084} length={.24} color={frost} />
        <Cylinder at={[x, 1.13, 0]} radius={.088} cap={.042} length={.065} color={frost} />
        <Cylinder at={[x, 1.18, 0]} radius={.045} length={.048} color={blue} /></>
        : <Block at={[x, .96, 0]} size={[.24, .24, .33]} color="#b38f64" />}
    </group>)}
    {filling && <><Block at={[0, 1.48, -.18]} size={[1.3, .16, .34]} color={steel} />
      {[-.53, .53].map((x) => <Block key={x} at={[x, 1.13, -.27]} size={[.06, .72, .06]} />)}
      {[-.25, 0, .25].map((x) => <Cylinder key={x} at={[x, 1.32, -.04]} radius={.028} length={.19} />)}
    </>}
  </>;
}

function Stock({ rack }: { rack: boolean }) {
  return <>
    <Block at={[0, .19, 0]} size={[1.57, .12, .9]} color={dark} />
    {rack && [-.73, .73].map((x) => [-.38, .38].map((z) => <Block key={`${x}/${z}`} at={[x, .78, z]} size={[.055, 1.31, .055]} />))}
    {(rack ? [.32, .67, 1.02] : [.32, .53]).map((y) => <group key={y}>
      {rack && <Block at={[0, y - .13, 0]} size={[1.51, .055, .83]} />}
      {[-.47, 0, .47].map((x) => <group key={x}>
        <Block at={[x, y, 0]} size={[.39, .20, .57]} color="#a88a68" />
        <Block at={[x + .04, y, .29]} size={[.14, .063, .010]} color={frost} />
      </group>)}
    </group>)}
  </>;
}

const equipment: Record<ZoneId, ReactNode> = {
  source: <Tank x={0} z={0} treated={false} />,
  treatment: <Skid />,
  tanks: <><Tank x={-.46} z={0} treated /><Tank x={.46} z={0} treated /></>,
  dispense: <><Block at={[0, .56, -.04]} size={[1.60, .88, .67]} color={steel} />
    <Block at={[0, .99, -.04]} size={[1.65, .07, .74]} color={dark} />
    <Block at={[0, 1.20, -.26]} size={[1.58, .37, .17]} color={blue} />
    {[-.51, 0, .51].map((x) => <Cylinder key={x} at={[x, 1.14, -.11]} radius={.048} length={.23} />)}</>,
  fill: <Conveyor filling />,
  pack: <Conveyor filling={false} />,
  receive: <Stock rack={false} />,
  storage: <Stock rack />,
  dispatch: <><Stock rack={false} /><Block at={[.9, .12, .25]} size={[.28, .055, 1.23]} color="#b59d63" /></>,
};

function Flow({ layout, reduced }: { layout: Layout; reduced: boolean }) {
  const dots = useRef<Mesh[]>([]);
  const t = useRef(0);
  const lines = useMemo(() => layout.slice(1).map(({ x, z }, i) => {
    const start = new Vector3(layout[i].x, .142, layout[i].z + .84);
    const end = new Vector3(x, .142, z + .84);
    const clearance = start.distanceTo(end) > 0 ? .36 / start.distanceTo(end) : 0;
    return new LineCurve3(start.clone().lerp(end, clearance), end.clone().lerp(start, clearance));
  }), [layout]);
  useFrame(({ invalidate }, delta) => {
    if (!reduced) t.current += Math.min(delta, .05) * .52;
    lines.forEach((line, i) => {
      const dot = dots.current[i];
      if (dot) line.getPoint((t.current + i * .16 + .28) % 1, dot.position);
    });
    if (!reduced) invalidate();
  });
  return <>{lines.map((line, i) => <group key={i}>
    <mesh><tubeGeometry args={[line, 1, .021, 6, false]} /><meshBasicMaterial color="#48bddf" /></mesh>
    <mesh ref={(node) => { if (node) dots.current[i] = node; }} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), line.getTangent(0))}>
      <coneGeometry args={[.10, .24, 4]} /><meshBasicMaterial color="#d4faff" />
    </mesh>
  </group>)}</>;
}

function Facility({ layout, selected, select, flow, gestures, reduced, cameraAction, ready, fail }: Props) {
  const getState = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);
  const orbit = useRef<Orbit>(null);
  const lastCommand = useRef(-1);
  const drawn = useRef(false);
  useEffect(() => {
    const { gl } = getState();
    const lost = (event: Event) => { event.preventDefault(); fail(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.debug.onShaderError = fail;
    return () => { gl.domElement.removeEventListener('webglcontextlost', lost); gl.debug.onShaderError = null; };
  }, [fail, getState]);

  useEffect(() => {
    const { camera, invalidate } = getState();
    const control = orbit.current;
    if (!control || !(camera instanceof PerspectiveCamera)) return;
    const scale = Math.max(1, 1.28 * height / Math.max(width, 1));
    control.target.set(0, .44, 0);
    camera.position.set(6.2 * scale, .44 + 9.3 * scale, 13.1 * scale);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    control.update();
    control.saveState();
    invalidate();
  }, [getState, height, width]);

  useEffect(() => {
    const { camera, invalidate } = getState();
    const control = orbit.current;
    if (!control || !(camera instanceof PerspectiveCamera) || lastCommand.current === cameraAction.count) return;
    lastCommand.current = cameraAction.count;
    if (cameraAction.action === 'reset') control.reset();
    else if (cameraAction.action === 'left' || cameraAction.action === 'right') {
      camera.position.sub(control.target).applyAxisAngle(new Vector3(0, 1, 0), (cameraAction.action === 'left' ? -1 : 1) * Math.PI / 7).add(control.target);
      control.update();
    }
    else {
      camera.zoom = Math.min(2.15, Math.max(.75, camera.zoom * (cameraAction.action === 'nearer' ? 1.17 : 1 / 1.17)));
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [cameraAction, getState]);
  useFrame(() => { if (!drawn.current) { drawn.current = true; queueMicrotask(ready); } });

  return <>
    <ambientLight color="#a9ccea" intensity={1.15} />
    <directionalLight color="#e5f5ff" position={[-3, 8, 5]} intensity={2.26} />
    <directionalLight color="#6acbff" position={[4, 5, -5]} intensity={2.1} />
    <OrbitControls ref={orbit} enabled={gestures} enablePan={false} enableZoom={false} enableDamping={false} minPolarAngle={.22} maxPolarAngle={1.31} />
    <Block at={[0, -.09, 0]} size={[10.86, .24, 6.18]} color="#192f43" />
    <Block at={[0, .095, -3.00]} size={[10.82, .17, .08]} color={steel} />
    <Block at={[0, .095, 3.00]} size={[10.82, .17, .08]} color={steel} />
    {[-5.34, 5.34].map((x) => <Block key={x} at={[x, .095, 0]} size={[.08, .17, 6.10]} color={steel} />)}
    {[-4.9, 0, 4.9].map((x) => <Block key={x} at={[x, .36, -2.98]} size={[.09, .60, .10]} color={dark} />)}
    {layout.map(({ id, x, z }, index) => <group key={id} position={[x, 0, z]} onClick={(event) => {
      event.stopPropagation();
      if (event.delta < 5) select(id);
    }}>
      <Block at={[0, .065, 0]} size={[2.20, .10, 1.97]} color={id === selected ? '#307a99' : '#24506a'} />
      <Block at={[0, .12, -.92]} size={[2.17, .021, .053]} color={id === selected ? '#87def1' : '#56899e'} />
      {equipment[id]}
      <Html position={[-.80, .15, .72]} center style={{ pointerEvents: 'none' }}><span className="studio-zone-marker" data-selected={id === selected}>{index + 1}</span></Html>
    </group>)}
    {flow && <Flow layout={layout} reduced={reduced} />}
  </>;
}

export default function FacilityScene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1, 1.35]} camera={{ fov: 40, near: .1, far: 100, position: [6, 9, 13] }} gl={{ antialias: true }}>
    <Facility {...props} />
  </Canvas>;
}
