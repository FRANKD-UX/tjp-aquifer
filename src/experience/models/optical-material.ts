import { ShaderChunk, type MeshPhysicalMaterial, type Texture } from 'three';

/** Replace the renderer's half-alpha white clear with the photographed set behind the canvas. */
export function refractPlate(texture: Texture, aspect: number, portrait: boolean, zoom: { value: number }, liquid: boolean) {
  return (shader: Parameters<MeshPhysicalMaterial['onBeforeCompile']>[0]) => {
    const plateAspect = 900 / 507;
    shader.uniforms.aquiferPlate = { value: texture };
    shader.uniforms.aquiferCrop = { value: [Math.min(1, aspect / plateAspect), Math.min(1, plateAspect / aspect)] };
    shader.uniforms.aquiferPosition = { value: [portrait ? .67 : .68, portrait ? 0 : .5] };
    shader.uniforms.aquiferAnchor = { value: [portrait ? .5 : .73, 1] };
    shader.uniforms.aquiferZoom = zoom;
    shader.fragmentShader = `uniform sampler2D aquiferPlate;
      uniform vec2 aquiferCrop;
      uniform vec2 aquiferPosition;
      uniform vec2 aquiferAnchor;
      uniform float aquiferZoom;
      ${shader.fragmentShader}`.replace('#include <transmission_pars_fragment>',
      ShaderChunk.transmission_pars_fragment.replace(
        'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );',
        `vec4 captured = textureLod(transmissionSamplerMap, fragCoord, lod);
         vec2 setCoord = aquiferAnchor + (fragCoord - aquiferAnchor) / aquiferZoom;
         vec2 coords = setCoord * aquiferCrop + (1.0 - aquiferCrop) * aquiferPosition;
         vec3 backdrop = texture2D(aquiferPlate, coords).rgb;
         float coverage = smoothstep(0.63, 0.99, captured.a);
         return mix(vec4(backdrop * ${liquid ? 'vec3(.89,.96,1.0), .79' : '0.96, .25'}), captured, coverage);`,
      )).replace('#include <opaque_fragment>', ShaderChunk.opaque_fragment.replace(
        'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
        `vec3 viewDirection = normalize(vViewPosition);
         float grazing = pow(1.0 - clamp(dot(viewDirection, normal), 0.0, 1.0), 4.1);
         ${liquid ? `
           float band = 1.0 - smoothstep(.007, .024, abs(vWorldPosition.y - 2.584));
           float meniscus = band * smoothstep(.32, .94, normal.y);
           outgoingLight += vec3(.085, .19, .27) * meniscus;
           gl_FragColor = vec4(outgoingLight, diffuseColor.a);` : `
           vec3 reflected = reflect(-viewDirection, normal);
           float keyStrip = 1.0 - smoothstep(.025, .14, abs(reflected.x - .62));
           keyStrip *= smoothstep(.20, .60, reflected.z) * (1.0 - smoothstep(.58, .92, abs(reflected.y)));
           float fillStrip = 1.0 - smoothstep(.018, .085, abs(reflected.x + .69));
           fillStrip *= smoothstep(.28, .68, reflected.z) * (1.0 - smoothstep(.42, .85, abs(reflected.y)));
           outgoingLight += vec3(.17, .38, .52) * keyStrip + vec3(.13, .19, .25) * fillStrip;
           outgoingLight += vec3(.05, .19, .27) * grazing;
           float opacity = max(diffuseColor.a, .25 + .38 * grazing + .19 * max(keyStrip, fillStrip));
           gl_FragColor = vec4(outgoingLight, opacity);`}`,
      ));
  };
}
