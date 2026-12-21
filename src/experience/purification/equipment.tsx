import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { MathUtils, Quaternion, Vector3, type Group } from 'three';
import { components, type ComponentId } from '@/content/purification';
import { pipeCurve, runs, type Point } from './layout';

const highlight = createContext(false);
const finishes = {
  blue: ['#125aad', .40, .33], ink: ['#142940', .5, .43], steel: ['#aabfcc', .86, .26],
  frame: ['#617789', .77, .39], rubber: ['#18232b', .16, .75], face: ['#dbedf0', .16, .43],
  cyan: ['#8edfe9', .40, .25], brass: ['#b98c54', .72, .32], amber: ['#e9af72', .25, .44],
} as const;
type Finish = keyof typeof finishes;

function Material({ finish }: { finish: Finish }) {
  const selected = useContext(highlight);
  const [color, metalness, roughness] = finishes[finish];
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness}
    emissive={selected ? '#227b9e' : '#000'} emissiveIntensity={selected ? .38 : 0} />;
}

function Box({ at, size, finish = 'frame' }: { at: Point; size: Point; finish?: Finish }) {
  return <mesh position={at}><boxGeometry args={size} /><Material finish={finish} /></mesh>;
}

function Cylinder({ at, radius, top = radius, length, axis = 'y', finish = 'steel', segments = 24 }: {
  at: Point; radius: number; top?: number; length: number; axis?: 'x' | 'y' | 'z'; finish?: Finish; segments?: number;
}) {
  return <mesh position={at} rotation={axis === 'x' ? [0, 0, -Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
    <cylinderGeometry args={[top, radius, length, segments]} /><Material finish={finish} />
  </mesh>;
}

function Joint({ from, to, radius = .073 }: { from: Point; to: Point; radius?: number }) {
  const start = new Vector3(...from);
  const direction = new Vector3(...to).sub(start);
  const length = direction.length();
  return <group position={start.addScaledVector(direction, .5)} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())}>
    <Cylinder at={[0, 0, 0]} radius={radius} length={length} />
    <Cylinder at={[0, -.026, 0]} radius={radius * 1.13} length={.032} segments={6} />
    <Cylinder at={[0, .025, 0]} radius={radius * 1.13} length={.032} segments={6} />
  </group>;
}

function Carbon() {
  return <group position={[-3.27, 0, .55]}>
    <Cylinder at={[0, 1.34, 0]} radius={.406} length={2.02} finish="blue" segments={40} />
    <Cylinder at={[0, 2.42, 0]} radius={.406} top={.23} length={.24} finish="blue" />
    <Cylinder at={[0, .27, 0]} radius={.425} length={.35} finish="ink" />
    <Cylinder at={[0, .105, 0]} radius={.427} length={.075} finish="rubber" />
    <Cylinder at={[0, 2.62, 0]} radius={.16} length={.26} finish="steel" />
    <Box at={[0, 2.72, .024]} size={[.42, .22, .30]} finish="ink" />
    <Box at={[0, 2.72, .181]} size={[.23, .073, .018]} finish="cyan" />
    <Cylinder at={[0, 2.69, 0]} radius={.083} length={.55} axis="x" />
    <Cylinder at={[0, 1.68, 0]} radius={.408} length={.035} finish="frame" />
  </group>;
}

function Sediment() {
  return <group position={[-1.85, 0, .98]}>
    <Cylinder at={[0, 1.39, 0]} radius={.244} length={.91} finish="blue" />
    <Cylinder at={[0, .92, 0]} radius={.205} top={.244} length={.12} finish="blue" />
    <Cylinder at={[0, 1.84, 0]} radius={.278} length={.18} finish="ink" />
    {Array.from({ length: 10 }, (_, index) => {
      const a = index * Math.PI / 5;
      return <mesh key={index} position={[Math.cos(a) * .243, 1.38, Math.sin(a) * .243]} rotation-y={-a}>
        <boxGeometry args={[.029, .71, .04]} /><Material finish="blue" />
      </mesh>;
    })}
    <Cylinder at={[0, 1.88, 0]} radius={.081} length={.66} axis="x" />
    <Box at={[0, 1.74, -.30]} size={[.47, .11, .47]} />
  </group>;
}

function Pump() {
  return <group position={[-.44, 0, .98]}>
    <Box at={[.15, .295, 0]} size={[1.23, .09, .57]} />
    <Cylinder at={[-.29, .58, 0]} radius={.18} length={.57} axis="x" />
    <Cylinder at={[0, .58, 0]} radius={.222} length={.20} axis="x" finish="steel" />
    <Cylinder at={[0, .77, 0]} radius={.073} length={.16} />
    <Cylinder at={[.43, .58, 0]} radius={.235} length={.72} axis="x" finish="ink" />
    {Array.from({ length: 9 }, (_, i) => <Cylinder key={i} at={[.13 + i * .07, .58, 0]} radius={.247} length={.028} axis="x" finish="frame" />)}
    <Cylinder at={[.80, .58, 0]} radius={.211} length={.085} axis="x" finish="rubber" />
    <Box at={[.44, .835, 0]} size={[.28, .14, .29]} finish="ink" />
  </group>;
}

function Vessels() {
  return <>{[2.55, 1.78].map((y) => <group key={y} position={[0, y, .23]}>
    <Cylinder at={[.55, 0, 0]} radius={.239} length={3.52} axis="x" finish="blue" segments={40} />
    {[-1.24, 2.34].map((x) => <group key={x}>
      <Cylinder at={[x, 0, 0]} radius={.258} length={.139} axis="x" finish="ink" />
      <Cylinder at={[x, 0, 0]} radius={.227} length={.218} axis="x" />
      {Array.from({ length: 6 }, (_, i) => <Cylinder key={i} at={[x + (x < 0 ? -.115 : .115), Math.cos(i * Math.PI / 3) * .177, Math.sin(i * Math.PI / 3) * .177]} radius={.027} length={.022} axis="x" segments={6} />)}
      <Cylinder at={[x + (x < 0 ? -.12 : .12), -.11, -.17]} radius={.066} length={.12} axis="x" />
    </group>)}
    <Cylinder at={[2.48, 0, 0]} radius={.064} length={.12} axis="x" />
    {[-.65, 1.53].map((x) => <group key={x}>
      <Cylinder at={[x, 0, 0]} radius={.249} length={.095} axis="x" finish="steel" />
      <Box at={[x, -.26, -.06]} size={[.19, .12, .54]} />
    </group>)}
    <Box at={[.25, .025, .24]} size={[.64, .095, .009]} finish="ink" />
    <Box at={[.04, .025, .246]} size={[.16, .012, .008]} finish="cyan" />
  </group>)}</>;
}

function Gauges() {
  return <>{([[-2.35, 1.88, .98], [-1.27, 1.88, .98], [-.66, 1.09, .98]] satisfies Point[]).map(([x, y, z], i) => <group key={x} position={[x, y, z]}>
    <Cylinder at={[0, .09, 0]} radius={.031} length={.19} finish="brass" />
    <Cylinder at={[0, .23, .055]} radius={.12} length={.085} axis="z" />
    <Cylinder at={[0, .23, .104]} radius={.104} length={.013} axis="z" finish="face" />
    {Array.from({ length: 7 }, (_, j) => {
      const angle = (j - 3) * .66;
      return <mesh key={j} position={[Math.sin(angle) * .079, .23 + Math.cos(angle) * .079, .114]} rotation-z={-angle}>
        <boxGeometry args={[.008, .019, .003]} /><Material finish="ink" />
      </mesh>;
    })}
    <mesh position={[.018, .251, .119]} rotation-z={-.68 + i * .12}><boxGeometry args={[.009, .06, .005]} /><Material finish="ink" /></mesh>
  </group>)}</>;
}

function Meters() {
  return <>{[1.95, 2.66].map((x, i) => <group key={x} position={[x, 0, .98]}>
    <Box at={[0, 1.03, -.10]} size={[.24, .68, .124]} finish="ink" />
    <Cylinder at={[0, 1.03, 0]} radius={.067} top={.082} length={.46} finish="face" />
    <Cylinder at={[0, 1.06, .058]} radius={.027} length={.19} finish={i ? 'amber' : 'cyan'} />
    {[.75, 1.31].map((y) => <Cylinder key={y} at={[0, y, 0]} radius={.092} length={.10} segments={8} />)}
    {Array.from({ length: 6 }, (_, j) => <Box key={j} at={[.067, .85 + j * .066, .054]} size={[.043, .007, .012]} finish="ink" />)}
  </group>)}</>;
}

function Frame() {
  return <>
    {[-.65, .73, 1.20].map((z) => <Box key={z} at={[.36, .20, z]} size={[5.86, .16, .13]} />)}
    {[-2.48, -.68, 1.53, 3.22].map((x) => <group key={x}>
      <Box at={[x, .20, .27]} size={[.14, .16, 2.0]} />
      <Box at={[x, 1.75, -.61]} size={[.14, 3.08, .14]} />
      <Box at={[x, 1.75, -.532]} size={[.037, 2.89, .022]} finish="ink" />
      <Box at={[x, .08, -.61]} size={[.27, .088, .29]} finish="rubber" />
      <Box at={[x, .08, 1.19]} size={[.27, .088, .29]} finish="rubber" />
    </group>)}
    {[1.44, 2.22, 3.29].map((y) => <Box key={y} at={[.37, y, -.61]} size={[5.85, .13, .14]} />)}
    {[-.65, 1.53].map((x) => [1.46, 2.23].map((y) => <Box key={`${x}-${y}`} at={[x, y, -.28]} size={[.15, .10, .68]} />))}
    <Box at={[2.32, 1.04, .76]} size={[1.28, .72, .10]} finish="ink" />
  </>;
}

function Control() {
  return <group position={[-.8, 2.96, -.53]}>
    <Box at={[0, 0, .05]} size={[1.21, .58, .33]} finish="frame" />
    <Box at={[0, 0, .229]} size={[1.15, .53, .046]} finish="ink" />
    <Box at={[-.19, .033, .259]} size={[.58, .265, .019]} finish="rubber" />
    <Box at={[-.19, .033, .273]} size={[.47, .195, .012]} finish="cyan" />
    {[-.10, -.023, .053].map((y) => <Box key={y} at={[-.22, y + .045, .282]} size={[.30, .009, .006]} finish="ink" />)}
    <Cylinder at={[.338, .085, .266]} radius={.052} length={.034} axis="z" finish="cyan" />
    <Cylinder at={[.338, -.098, .266]} radius={.057} length={.037} axis="z" finish="amber" />
    <Box at={[.47, 0, .269]} size={[.04, .163, .028]} />
  </group>;
}

const assembly: Record<ComponentId, { displacement: Point; label?: Point }> = {
  inlet: { displacement: [-.62, 0, .14] }, carbon: { displacement: [-.62, 0, .14], label: [-3.27, 2.92, .55] },
  sediment: { displacement: [-.17, 0, .88], label: [-1.9, 1.68, 1.15] }, pump: { displacement: [0, 0, 1.25], label: [-.42, .93, 1.24] },
  membrane: { displacement: [.13, .56, .27], label: [1.05, 2.85, .23] }, frame: { displacement: [0, 0, -.32] },
  gauges: { displacement: [0, 0, .54] }, meters: { displacement: [.29, 0, .77], label: [2.33, 1.40, 1.06] },
  pipes: { displacement: [0, 0, -.12] }, product: { displacement: [.34, 0, .14] }, concentrate: { displacement: [.58, 0, .34] },
  control: { displacement: [-.34, .56, -.09], label: [-.82, 3.28, -.28] },
};

function AssemblyPart({ id, selected, onSelect, separated, reduced, children }: {
  id: ComponentId; selected: ComponentId; onSelect: (id: ComponentId) => void; separated: boolean; reduced: boolean; children: ReactNode;
}) {
  const part = useRef<Group>(null);
  const { displacement, label } = assembly[id];
  const target = useMemo(() => new Vector3(...displacement).multiplyScalar(separated ? 1 : 0), [displacement, separated]);
  useFrame(({ invalidate }, delta) => {
    const position = part.current?.position;
    if (!position || position.equals(target)) return;
    if (reduced || position.distanceToSquared(target) < .00004) position.copy(target);
    else { position.lerp(target, 1 - Math.exp(-Math.min(delta, .05) * 6)); invalidate(); }
  });
  return <highlight.Provider value={selected === id}>
    <group name={id} ref={part} onClick={(event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      if (event.delta < 5) onSelect(id);
    }}>
      {children}
      {separated && label && <Html position={label} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <span className="ro-assembly-label">{components[id].name}</span>
      </Html>}
    </group>
  </highlight.Provider>;
}

export function Equipment({ selected, onSelect, separated, reduced }: {
  selected: ComponentId; onSelect: (id: ComponentId) => void; separated: boolean; reduced: boolean;
}) {
  const part = (id: ComponentId, children: ReactNode) => <AssemblyPart id={id} selected={selected} onSelect={onSelect}
    separated={separated} reduced={reduced}>{children}</AssemblyPart>;

  return <>
    {part('frame', <Frame />)}{part('carbon', <Carbon />)}{part('sediment', <Sediment />)}
    {part('pump', <Pump />)}{part('membrane', <Vessels />)}{part('gauges', <Gauges />)}
    {part('meters', <Meters />)}{part('control', <Control />)}
    {(['inlet', 'pipes', 'product', 'concentrate'] as const).map((id) => <group key={id}>{part(id, <>
      {runs.filter((run) => run.component === id).map(({ id, route }) => <group key={id}>
        <mesh><tubeGeometry args={[pipeCurve(route), route.length * 10, .046, 10, false]} /><Material finish="steel" /></mesh>
        {[route, [...route].reverse()].map(([end, next], index) => {
          const direction = new Vector3(...next).sub(new Vector3(...end)).setLength(.12);
          const inside = new Vector3(...end).add(direction).toArray() as Point;
          return <Joint key={index} from={end} to={inside} />;
        })}
      </group>)}
      {id === 'inlet' && <><Cylinder at={[-3.9, 2.69, .55]} radius={.112} length={.16} axis="x" finish="brass" segments={8} />
        <Cylinder at={[-3.9, 2.81, .55]} radius={.026} length={.17} /><Box at={[-3.81, 2.90, .55]} size={[.25, .033, .075]} finish="blue" /></>}
    </>)}</group>)}
  </>;
}
