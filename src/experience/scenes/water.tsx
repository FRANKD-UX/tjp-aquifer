import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { PlaneGeometry, ShaderMaterial } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { waterShader } from '../shaders/water';

export function Water({ compact, moving }: { compact: boolean; moving: boolean }) {
  const instance = useRef<Reflector>(null);
  const reflector = useMemo(() => {
    const segments = compact ? 40 : 72;
    const plane = new Reflector(new PlaneGeometry(18, 14, segments, segments), {
      textureWidth: compact ? 192 : 384, textureHeight: compact ? 128 : 256,
      multisample: 0, clipBias: 0.005, shader: waterShader,
    });
    if (plane.material instanceof ShaderMaterial) {
      plane.material.transparent = true;
      plane.material.depthWrite = false;
    }
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.16;
    plane.renderOrder = 0;
    return plane;
  }, [compact]);

  useEffect(() => () => { reflector.geometry.dispose(); reflector.dispose(); }, [reflector]);
  useFrame((_, delta) => {
    const material = instance.current?.material;
    if (moving && material instanceof ShaderMaterial) material.uniforms.uTime.value += Math.min(delta, 0.05);
  });

  return <primitive ref={instance} object={reflector} />;
}
