import { ShaderChunk, type MeshPhysicalMaterial, type Texture } from 'three';

/** The native transmission pass clears to half-alpha white when the canvas is transparent. */
export function refractPlate(texture: Texture, aspect: number, portrait: boolean) {
  return (shader: Parameters<MeshPhysicalMaterial['onBeforeCompile']>[0]) => {
    const plateAspect = 900 / 507;
    shader.uniforms.aquiferPlate = { value: texture };
    shader.uniforms.aquiferCrop = { value: [Math.min(1, aspect / plateAspect), Math.min(1, plateAspect / aspect)] };
    shader.uniforms.aquiferPosition = { value: [portrait ? .67 : .68, portrait ? 0 : .5] };
    shader.fragmentShader = `uniform sampler2D aquiferPlate;
      uniform vec2 aquiferCrop;
      uniform vec2 aquiferPosition;
      ${shader.fragmentShader}`.replace('#include <transmission_pars_fragment>',
      ShaderChunk.transmission_pars_fragment.replace(
        'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );',
        `vec4 captured = textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
         vec2 coords = fragCoord * aquiferCrop + (1.0 - aquiferCrop) * aquiferPosition;
         vec3 backdrop = texture2D(aquiferPlate, coords).rgb;
         float coverage = smoothstep(0.52, 0.99, captured.a);
         return mix(vec4(backdrop * 0.91, 0.32), captured, coverage);`,
      )).replace('#include <opaque_fragment>', ShaderChunk.opaque_fragment.replace(
        'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
        `float grazing = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.7);
         float rim = grazing * (0.45 + 0.45 * smoothstep(-0.5, 0.6, normal.x));
         outgoingLight += vec3(0.12, 0.62, 1.05) * rim;
         gl_FragColor = vec4(outgoingLight, max(diffuseColor.a, rim * 0.86));`,
      ));
  };
}
