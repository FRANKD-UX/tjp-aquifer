import { ShaderChunk, type MeshPhysicalMaterial, type Texture } from 'three';

/** Replace the renderer's half-alpha white clear with the photographed set behind the canvas. */
export function refractPlate(texture: Texture, aspect: number, portrait: boolean, zoom: { value: number }, liquid: boolean, studio: boolean) {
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
         vec3 backdrop = ${studio
           ? 'mix(vec3(.008,.019,.033), vec3(.049,.108,.165), 1.0 - smoothstep(.05,.62,length(fragCoord - vec2(.60,.56))))'
           : 'texture2D(aquiferPlate, coords).rgb'};
         float coverage = smoothstep(0.63, 0.99, captured.a);
         ${liquid ? `
           // A broad transmitted source behind the bottle complements the dark set plate.
           // Retain the refracted plate's detail instead of grading the liquid to a flat colour.
           vec3 softenedPlate = backdrop / (1.0 + max(backdrop.r, max(backdrop.g, backdrop.b)) * .48);
           vec3 throughSet = mix(softenedPlate * vec3(.94,1.0,1.02), vec3(.27,.37,.46), .62);
           return mix(vec4(throughSet, .92), captured, coverage);` : `
           return mix(vec4(backdrop * .96, .34), captured, coverage);`}`,
      )).replace('#include <opaque_fragment>', ShaderChunk.opaque_fragment.replace(
        'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
        `vec3 viewDirection = normalize(vViewPosition);
         float facing = clamp(dot(viewDirection, normal), 0.0, 1.0);
         ${liquid ? `
           float band = 1.0 - smoothstep(.007, .024, abs(vWorldPosition.y - 2.584));
           float meniscus = band * smoothstep(.32, .94, normal.y);
           outgoingLight += vec3(.10, .20, .27) * meniscus;
           gl_FragColor = vec4(outgoingLight, diffuseColor.a);` : `
           float grazing = pow(1.0 - facing, 4.1);
           vec3 reflected = reflect(-viewDirection, normal);
           // A large frontal softbox stays on the face as the narrow strips move across it.
           float frontalFill = smoothstep(-.22, .93, reflected.z) * (.82 - .18 * reflected.x);
           float keyStrip = 1.0 - smoothstep(.025, .14, abs(reflected.x - .62));
           keyStrip *= smoothstep(.20, .60, reflected.z) * (1.0 - smoothstep(.58, .92, abs(reflected.y)));
           float fillStrip = 1.0 - smoothstep(.018, .085, abs(reflected.x + .69));
           fillStrip *= smoothstep(.28, .68, reflected.z) * (1.0 - smoothstep(.42, .85, abs(reflected.y)));
           outgoingLight += vec3(.20, .39, .50) * keyStrip + vec3(.15, .23, .30) * fillStrip;
           outgoingLight += vec3(.16, .23, .29) * frontalFill + vec3(.075, .17, .23) * grazing;
           float opacity = max(diffuseColor.a, .45 + .24 * grazing + .16 * max(keyStrip, fillStrip));
           gl_FragColor = vec4(outgoingLight, opacity);`}`,
      ));
  };
}
