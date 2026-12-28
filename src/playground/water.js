import { Color, Matrix4, PlaneGeometry, Vector3 } from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { skyColor } from './sky.js'

// levels of the reflections setting
export const REFLECTIONS = { none: 0, cubemap: 1, screen: 2, mirror: 3 }

const shader = {
  name: 'Lake',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    time: { value: 0 },
    mode: { value: 0 },
    cubemap: { value: null },
    tHistory: { value: null },
    tDepth: { value: null },
    project: { value: null },
    unproject: { value: null },
    previousViewProjection: { value: null },
    sunDirection: { value: null },
    sunColor: { value: null },
    sunStrength: { value: 1 },
    skyTop: { value: null },
    skyMiddle: { value: null },
    skyLow: { value: null },
    waterColor: { value: null },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec3 vWorld;
    varying vec3 vView;
    void main() {
      vMirror = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      vView = view.xyz;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */ `
    ${skyColor}
    uniform sampler2D tDiffuse;
    uniform sampler2D tHistory;
    uniform sampler2D tDepth;
    uniform samplerCube cubemap;
    uniform mat4 project;
    uniform mat4 unproject;
    uniform mat4 previousViewProjection;
    uniform float time;
    uniform int mode;
    uniform vec3 sunDirection;
    uniform vec3 sunColor;
    uniform float sunStrength;
    uniform vec3 waterColor;
    varying vec4 vMirror;
    varying vec3 vWorld;
    varying vec3 vView;

    vec2 wave(vec2 p, vec2 direction, float size, float speed, float height) {
      float phase = dot(p, direction) * size + time * speed;
      return direction * size * height * cos(phase + sin(dot(p, direction.yx) * size * 0.37) * 1.4);
    }

    // where a ray meets the picture that is already drawn, or nothing when it leaves the screen
    vec4 screenReflection(vec3 start, vec3 ray) {
      float stride = 0.25;
      float travelled = 0.0;
      float before = 0.0;
      for (int i = 0; i < 56; i++) {
        before = travelled;
        travelled += stride;
        stride *= 1.085;
        vec3 point = start + ray * travelled;
        vec4 clip = project * vec4(point, 1.0);
        if (clip.w <= 0.0) return vec4(0.0);
        vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
        if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return vec4(0.0);
        vec4 surface = unproject * vec4(uv * 2.0 - 1.0, textureLod(tDepth, uv, 0.0).x * 2.0 - 1.0, 1.0);
        float behind = surface.z / surface.w - point.z;
        if (behind < 0.0 || behind > stride * 2.0 + 0.6) continue;

        for (int j = 0; j < 5; j++) {
          float middle = (before + travelled) * 0.5;
          clip = project * vec4(start + ray * middle, 1.0);
          uv = clip.xy / clip.w * 0.5 + 0.5;
          surface = unproject * vec4(uv * 2.0 - 1.0, textureLod(tDepth, uv, 0.0).x * 2.0 - 1.0, 1.0);
          if (surface.z / surface.w > (start + ray * middle).z) travelled = middle;
          else before = middle;
        }
        // the picture is from the previous frame, so look where this point was then
        vec4 world = inverse(viewMatrix) * vec4(start + ray * travelled, 1.0);
        vec4 old = previousViewProjection * world;
        vec2 spot = old.xy / old.w * 0.5 + 0.5;
        vec2 edge = smoothstep(vec2(0.0), vec2(0.08), spot) * smoothstep(vec2(1.0), vec2(0.92), spot);
        return vec4(textureLod(tHistory, spot, 0.0).rgb, edge.x * edge.y);
      }
      return vec4(0.0);
    }

    void main() {
      float far = length(vView);
      vec2 p = vWorld.xz;
      vec2 tilt = wave(p, vec2(0.8, 0.6), 0.9, 0.9, 0.012)
        + wave(p, vec2(-0.5, 0.87), 1.7, 1.3, 0.008)
        + wave(p, vec2(0.98, -0.2), 3.1, 1.9, 0.005)
        + wave(p, vec2(0.3, 0.95), 5.3, 2.6, 0.0035);
      tilt /= 1.0 + far * 0.025;
      vec3 normal = normalize(vec3(-tilt.x, 1.0, -tilt.y));
      vec3 eye = normalize(cameraPosition - vWorld);
      vec3 ray = reflect(-eye, normal);
      ray.y = abs(ray.y);

      vec3 seen = plainSky(ray.y);
      if (mode == 1 || mode == 2) seen = textureLod(cubemap, ray, 0.0).rgb;
      if (mode == 2) {
        vec4 hit = screenReflection(vView, normalize((viewMatrix * vec4(ray, 0.0)).xyz));
        seen = mix(seen, hit.rgb, hit.a);
      }
      if (mode == 3) {
        vec2 uv = vMirror.xy / vMirror.w + tilt * vec2(0.9, 1.6);
        seen = textureLod(tDiffuse, uv, 0.0).rgb;
      }
      seen = min(seen, vec3(12.0));

      float facing = clamp(dot(eye, normal), 0.0, 1.0);
      float fresnel = 0.03 + 0.97 * pow(1.0 - facing, 4.0);
      vec3 color = mix(waterColor, seen, clamp(fresnel * 1.25, 0.0, 0.94));
      float glint = pow(max(dot(ray, sunDirection), 0.0), 900.0);
      color += sunColor * sunStrength * glint * 1.6;
      gl_FragColor = vec4(color, 1.0);
    }`,
}

export function createWater() {
  const water = new Reflector(new PlaneGeometry(130, 90), {
    shader,
    textureWidth: 16,
    textureHeight: 16,
    multisample: 4,
  })
  water.rotation.x = -Math.PI / 2
  water.position.set(0, 0, -32)
  const { uniforms } = water.material
  Object.assign(uniforms.sunDirection, { value: new Vector3() })
  for (const name of ['sunColor', 'skyTop', 'skyMiddle', 'skyLow', 'waterColor']) {
    uniforms[name].value = new Color()
  }
  uniforms.project.value = new Matrix4()
  uniforms.unproject.value = new Matrix4()
  uniforms.previousViewProjection.value = new Matrix4()

  // Reflector draws its mirror in the middle of the main render. Here the pipeline decides when
  const drawMirror = water.onBeforeRender.bind(water)
  water.onBeforeRender = () => {}
  return {
    water,
    drawMirror,
    resizeMirror: (width, height) => water.getRenderTarget().setSize(width, height),
  }
}
