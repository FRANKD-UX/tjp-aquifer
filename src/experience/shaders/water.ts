import { Color, Matrix4 } from 'three';

const waves = /* glsl */`
  float ripples(vec2 p, float t) {
    float contact = length(p * vec2(1.0, 1.1));
    return sin(dot(p, vec2(4.7, 7.1)) + t * 0.57) * 0.010
      + sin(dot(p, vec2(-9.0, 3.8)) - t * 0.68) * 0.0045
      + sin(dot(p, vec2(6.0, -11.4)) + t * 0.49) * 0.002
      + sin(contact * 19.0 - t * 1.8) * exp(-contact * 1.65) * 0.010;
  }
`;

export const waterShader = {
  name: 'AquiferWater',
  uniforms: { color: { value: new Color() }, tDiffuse: { value: null }, textureMatrix: { value: new Matrix4() }, uTime: { value: 0 } },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    uniform float uTime;
    varying vec4 vMirror;
    varying vec3 vWorld;
    ${waves}
    void main() {
      vec3 point = position;
      point.z += ripples(point.xy * vec2(1.0, -1.0), uTime);
      vMirror = textureMatrix * vec4(point, 1.0);
      vWorld = (modelMatrix * vec4(point, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec4 vMirror;
    varying vec3 vWorld;
    ${waves}
    void main() {
      vec2 p = vWorld.xz;
      float h = ripples(p, uTime);
      vec2 slope = vec2(ripples(p+vec2(0.027,0.0), uTime)-h, ripples(p+vec2(0.0,0.027), uTime)-h) / 0.027;
      vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
      vec3 V = normalize(cameraPosition - vWorld);
      vec3 L = normalize(vec3(2.6, 1.26, -3.0) - vWorld);
      float fresnel = 0.03 + 0.76 * pow(1.0 - clamp(abs(dot(V,N)),0.0,1.0), 4.2);
      float sparkle = pow(max(dot(reflect(-L,N),V),0.0), 36.0);
      float caustic = pow(max(0.0, sin((p.x*0.7+p.y)*13.0 + slope.x*8.0) * sin(p.y*8.0 + slope.y*10.0)), 6.0);
      vec2 uv = vMirror.xy / vMirror.w + slope * 0.065;
      vec3 reflection = texture2D(tDiffuse, clamp(uv, .001, .999)).rgb;
      float edge = smoothstep(0.01,0.11,uv.x) * (1.0 - smoothstep(.89,.99,uv.x));
      vec3 color = vec3(0.012,0.064,0.115) + reflection * edge * (0.43 + fresnel)
        + vec3(0.025,0.31,0.57) * (sparkle * 0.85 + caustic * 0.09);
      float contact = 1.0 - smoothstep(0.15,1.6,length(p));
      float fade = 1.0 - smoothstep(1.5,7.6,length(p * vec2(0.52,1.0)));
      gl_FragColor = vec4(color, fade * (0.09 + fresnel * .37 + sparkle * .28 + contact * .16));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};
