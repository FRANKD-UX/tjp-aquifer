import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { PlaneGeometry, ShaderMaterial } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { waterShader } from '../shaders/water';
import { framing, type Motion } from '../animation/motion';

export function Water({ compact, moving, motion }: { compact: boolean; moving: boolean; motion: RefObject<Motion> }) {
  const instance = useRef<Reflector>(null);
  const reflector = useMemo(() => {
    const segments = compact ? 32 : 56;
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
  useFrame(({ size, camera }, delta) => {
    const mesh = instance.current;
    if (!mesh || !(mesh.material instanceof ShaderMaterial)) return;
    const dive = framing(motion.current.story, size.width <= 700).dive;
    mesh.visible = dive < .89 && camera.position.y > mesh.position.y;
    mesh.material.uniforms.uDive.value = dive;
    if (moving) mesh.material.uniforms.uTime.value += Math.min(delta, .05);
  });

  return <primitive ref={instance} object={reflector} />;
}
