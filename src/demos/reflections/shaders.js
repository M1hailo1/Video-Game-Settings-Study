import { BVHShaderGLSL } from 'three-mesh-bvh'

export const FAR = 220
export const NEAR = 0.1

export const skyGlsl = /* glsl */ `
  uniform vec3 sunDirection;
  vec3 skyColor(vec3 direction) {
    float up = max(direction.y, 0.0);
    vec3 sky = mix(vec3(1.0, 0.72, 0.5), vec3(0.3, 0.5, 0.82), smoothstep(0.0, 0.5, up));
    // long clouds left over from the rain
    vec2 p = direction.xz / (up + 0.18) * vec2(0.7, 1.7);
    float cloud = sin(p.x * 1.7 + sin(p.y * 1.3) * 1.4) * sin(p.y * 1.9 + sin(p.x * 0.9) * 1.6);
    cloud += 0.5 * sin(p.x * 4.1 + p.y * 2.3) * sin(p.y * 4.7 - p.x * 1.1);
    return mix(sky, vec3(1.0, 0.88, 0.8), smoothstep(0.1, 1.1, cloud) * 0.65);
  }
`

export const skyShader = {
  vertexShader: /* glsl */ `
    varying vec3 vDirection;
    void main() {
      vDirection = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    ${skyGlsl}
    varying vec3 vDirection;
    void main() {
      gl_FragColor = vec4(skyColor(normalize(vDirection)), 1.0);
    }
  `,
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// the road is flat, so the ray that bounces off it can be calculated without reading anything
const mirror = /* glsl */ `
  uniform vec3 eye;
  uniform mat4 fromClip;
  uniform samplerCube probe;
  varying vec2 vUv;

  void mirrorRay(out vec3 P, out vec3 R) {
    vec4 far = fromClip * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
    vec3 direction = normalize(far.xyz / far.w - eye);
    direction.y = min(direction.y, -0.012);
    P = eye - direction * (eye.y / direction.y);
    R = normalize(vec3(direction.x, -direction.y, direction.z));
  }
  vec4 fromProbe(vec3 R) {
    return vec4(textureLod(probe, R, 0.0).rgb, 25.0);
  }
`

export const cubemapShader = {
  vertexShader,
  fragmentShader: /* glsl */ `
    ${mirror}
    void main() {
      vec3 P, R;
      mirrorRay(P, R);
      gl_FragColor = fromProbe(R);
    }
  `,
}

export const ssrShader = {
  vertexShader,
  fragmentShader: /* glsl */ `
    ${mirror}
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform mat4 toClip;
    uniform int steps;
    uniform bool showMissing;

    const float LONGEST = 90.0;
    const float THICKNESS = 0.45;

    float sceneDistance(vec2 uv) {
      float ndc = textureLod(tDepth, uv, 0.0).x * 2.0 - 1.0;
      return 2.0 * ${NEAR} * ${FAR}.0 / (${FAR}.0 + ${NEAR} - ndc * (${FAR}.0 - ${NEAR}));
    }

    void main() {
      vec3 P, R;
      mirrorRay(P, R);
      vec4 a = toClip * vec4(P, 1.0);
      vec4 b = toClip * vec4(P + R * LONGEST, 1.0);
      if (b.w < ${NEAR}) b = mix(a, b, (a.w - ${NEAR}) / (a.w - b.w));

      vec2 start = a.xy / a.w * 0.5 + 0.5;
      vec2 path = b.xy / b.w * 0.5 + 0.5 - start;
      vec2 k = 1.0 / vec2(a.w, b.w);
      // where the ray leaves the picture
      vec2 border = (step(0.0, path) - start) / (path + vec2(equal(path, vec2(0.0))) * 1e-6);
      float end = clamp(min(border.x, border.y), 0.0, 1.0);

      bool found = false;
      bool passedBehind = false;
      float before = 0.0;
      float previous = a.w;
      float spot = 0.0;
      for (int i = 1; i <= steps; i++) {
        float here = end * float(i) / float(steps);
        float ray = 1.0 / mix(k.x, k.y, here);
        float gap = ray - sceneDistance(start + path * here);
        if (gap > 0.02) {
          if (gap < max(THICKNESS, abs(ray - previous) * 1.2)) {
            // stepped over the surface, so halve the last step until it's found
            float after = here;
            for (int j = 0; j < 5; j++) {
              float middle = (before + after) * 0.5;
              bool behind = 1.0 / mix(k.x, k.y, middle) > sceneDistance(start + path * middle) + 0.02;
              if (behind) after = middle;
              else before = middle;
            }
            spot = after;
            found = true;
            break;
          }
          passedBehind = true;
        }
        before = here;
        previous = ray;
      }

      bool insidePicture = end > 0.999;
      if (!found && insidePicture && sceneDistance(start + path) > LONGEST) {
        spot = 1.0;
        found = true;
      }
      vec2 uv = start + path * spot;
      float travelled = 0.0;
      if (found) {
        float ray = 1.0 / mix(k.x, k.y, spot);
        travelled = LONGEST * clamp((ray - a.w) / (b.w - a.w + 1e-5), 0.0, 1.0);
      }

      if (showMissing) {
        vec3 color = passedBehind ? vec3(0.1, 0.3, 1.0) : vec3(1.0, 0.25, 0.02);
        if (found) color = vec3(dot(textureLod(tColor, uv, 0.0).rgb, vec3(0.3, 0.5, 0.2)) * 0.6);
        gl_FragColor = vec4(color, 0.0);
        return;
      }
      vec4 fallback = fromProbe(R);
      if (!found) {
        gl_FragColor = fallback;
        return;
      }
      vec2 margin = smoothstep(vec2(0.0), vec2(0.05), min(uv, 1.0 - uv));
      vec4 seen = vec4(textureLod(tColor, uv, 0.0).rgb, travelled);
      gl_FragColor = mix(fallback, seen, insidePicture && spot == 1.0 ? 1.0 : margin.x * margin.y);
    }
  `,
}

// same light as in the scene, so what a ray finds has the same colour as the real thing
export const rayShader = {
  vertexShader,
  fragmentShader: /* glsl */ `
    precision highp isampler2D;
    precision highp usampler2D;
    ${BVHShaderGLSL.common_functions}
    ${BVHShaderGLSL.bvh_struct_definitions}
    ${BVHShaderGLSL.bvh_ray_functions}
    ${mirror}
    ${skyGlsl}
    uniform BVH cityBvh;
    uniform BVH heroBvh;
    uniform sampler2D citySurface;
    uniform sampler2D cityPaint;
    uniform sampler2D heroSurface;
    uniform sampler2D heroPaint;
    uniform sampler2D atlas;
    uniform mat4 heroMatrix;
    uniform mat4 toHero;
    uniform vec3 sunColor;
    uniform vec3 skyLight;
    uniform vec3 groundLight;

    vec3 unfold(vec2 p) {
      vec3 n = vec3(p, 1.0 - abs(p.x) - abs(p.y));
      if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x < 0.0 ? -1.0 : 1.0, n.y < 0.0 ? -1.0 : 1.0);
      return normalize(n);
    }

    bool trace(vec3 origin, vec3 direction, out float travelled, out vec3 N, out vec4 paint, out vec2 uv) {
      uvec4 face = uvec4(0u);
      vec3 flatNormal = vec3(0.0), spot = vec3(0.0);
      float side = 1.0, near = 1e6;
      bool city = bvhIntersectFirstHit(cityBvh, origin, direction, face, flatNormal, spot, side, near);
      travelled = city ? near : 1e6;
      if (city) {
        vec4 surface = textureSampleBarycoord(citySurface, spot, face.xyz);
        // folded normals can't be averaged, unfold each corner first
        N = normalize(
          unfold(texelFetch1D(citySurface, face.x).xy) * spot.x +
          unfold(texelFetch1D(citySurface, face.y).xy) * spot.y +
          unfold(texelFetch1D(citySurface, face.z).xy) * spot.z
        );
        uv = surface.zw;
        paint = textureSampleBarycoord(cityPaint, spot, face.xyz);
      }
      vec3 localOrigin = (toHero * vec4(origin, 1.0)).xyz;
      vec3 localDirection = mat3(toHero) * direction;
      bool hero = bvhIntersectFirstHit(
        heroBvh, localOrigin, localDirection, face, flatNormal, spot, side, near
      );
      if (hero && near < travelled) {
        travelled = near;
        N = normalize(mat3(heroMatrix) * (
          unfold(texelFetch1D(heroSurface, face.x).xy) * spot.x +
          unfold(texelFetch1D(heroSurface, face.y).xy) * spot.y +
          unfold(texelFetch1D(heroSurface, face.z).xy) * spot.z
        ));
        uv = textureSampleBarycoord(heroSurface, spot, face.xyz).zw;
        paint = textureSampleBarycoord(heroPaint, spot, face.xyz);
      }
      return city || hero;
    }

    void main() {
      vec3 P, R, N;
      vec4 paint;
      vec2 uv;
      float travelled;
      mirrorRay(P, R);
      if (!trace(P + vec3(0.0, 1e-3, 0.0), R, travelled, N, paint, uv)) {
        gl_FragColor = vec4(skyColor(R), 90.0);
        return;
      }
      float detail = log2(max(1.0, (travelled + distance(P, eye)) * 0.25));
      vec3 color = paint.rgb * textureLod(atlas, uv, detail).rgb;
      vec3 light = mix(groundLight, skyLight, N.y * 0.5 + 0.5);
      float facing = dot(N, sunDirection);
      if (facing > 0.0) {
        // a second ray towards the sun: is this spot in a shadow?
        vec3 spot = P + R * travelled + N * 0.01;
        vec3 otherNormal;
        vec4 otherPaint;
        vec2 otherUv;
        float otherDistance;
        if (!trace(spot, sunDirection, otherDistance, otherNormal, otherPaint, otherUv)) {
          light += sunColor * facing;
        }
      }
      gl_FragColor = vec4(color * (light * 0.31831 + paint.a), min(travelled, 90.0));
    }
  `,
}

// the road: dry asphalt, damp asphalt around the puddles and the puddles themselves
export const groundVertex = /* glsl */ `
  #include <common>
  varying vec3 vGround;
`

export const groundFragment = /* glsl */ `
  #include <common>
  uniform sampler2D tReflection;
  uniform vec2 screen;
  uniform float reflecting;
  uniform float wetness;
  uniform float roughness;
  uniform float zoom;
  uniform bool showMissing;
  varying vec3 vGround;
  float puddleAmount;
  float dampAmount;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  void findWater(vec2 p) {
    float height = noise(p * vec2(0.62, 0.45) + 3.7) * 0.6 + noise(p * 1.1) * 0.27 + noise(p * 3.1) * 0.09;
    // always the deepest right in front of the hero
    vec2 middle = (p - vec2(0.1, 3.0)) / vec2(1.7, 2.1);
    height += 0.42 * exp(-dot(middle, middle));
    float level = mix(1.25, 0.1, wetness);
    puddleAmount = smoothstep(level, level + 0.035, height);
    dampAmount = smoothstep(level - 0.28, level, height) * smoothstep(0.0, 0.1, wetness);
  }
  vec3 reflection(float away) {
    vec2 uv = gl_FragCoord.xy / screen;
    float spread = mix(max(roughness, 0.45), roughness, puddleAmount);
    // things further from the surface get blurrier, just like on a real rough floor
    float travelled = textureLod(tReflection, uv, 5.0).a;
    float reach = spread * spread * 0.28 * zoom * travelled / (travelled + away);
    if (showMissing) reach = 0.0;
    float pixels = float(textureSize(tReflection, 0).y);
    float detail = max(0.0, log2(reach * pixels * 0.45));
    vec3 sum = vec3(0.0);
    float total = 0.0;
    for (int i = 0; i < 20; i++) {
      float r = sqrt((float(i) + 0.5) / 20.0);
      float angle = float(i) * 2.39996323;
      vec2 offset = vec2(cos(angle) * 0.45 * screen.y / screen.x, sin(angle)) * r * reach;
      float weight = exp(-2.0 * r * r);
      sum += textureLod(tReflection, clamp(uv + offset, 0.0, 1.0), detail).rgb * weight;
      total += weight;
    }
    return sum / total;
  }
`
