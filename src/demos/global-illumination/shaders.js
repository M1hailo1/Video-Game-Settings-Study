import { BVHShaderGLSL } from 'three-mesh-bvh'
import { HOLE, LAMP } from './station.js'

export const PROBES = { count: [7, 4, 12], from: [-5.4, 0.45, -13.1], step: [1.8, 1.45, 1.85] }
export const PROBE_RAYS = 32
export const PIXEL_RAYS = 1
export const LAYERS = 4 // one light map for each number of bounces

const vec = (values) => `vec3(${values.map((value) => value.toFixed(4)).join(', ')})`
const vec2 = (...values) => `vec2(${values.map((value) => value.toFixed(4)).join(', ')})`
const [PX, PY, PZ] = PROBES.count

export const screenVertex = /* glsl */ `
  out vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// light is always stored divided by π, so colour × light is what leaves the surface
const probes = /* glsl */ `
  uniform sampler2D probe0, probe1, probe2, probe3;
  const ivec3 PROBES = ivec3(${PX}, ${PY}, ${PZ});
  const vec3 PROBE_FROM = ${vec(PROBES.from)};
  const vec3 PROBE_STEP = ${vec(PROBES.step)};

  ivec2 probeTexel(ivec3 cell) { return ivec2(cell.x + cell.y * PROBES.x, cell.z); }
  vec3 probePlace(ivec3 cell) { return PROBE_FROM + vec3(cell) * PROBE_STEP; }
  vec4 probeLight(ivec2 texel, vec3 N) {
    vec4 mean = texelFetch(probe0, texel, 0);
    vec3 x = texelFetch(probe1, texel, 0).rgb;
    vec3 y = texelFetch(probe2, texel, 0).rgb;
    vec3 z = texelFetch(probe3, texel, 0).rgb;
    // four numbers per colour can't describe one strong light, so its dark side is held above zero
    vec3 strength = 2.0 * sqrt(x * x + y * y + z * z) + 1e-5;
    vec3 facing = 2.0 * (x * N.x + y * N.y + z * N.z) * min(vec3(1.0), 0.9 * mean.rgb / strength);
    return vec4(mean.rgb + facing, mean.a);
  }
  vec3 fromProbes(vec3 P, vec3 N) {
    vec3 grid = clamp((P + N * 0.25 - PROBE_FROM) / PROBE_STEP, vec3(0.0), vec3(PROBES) - 1.001);
    ivec3 cell = ivec3(grid);
    vec3 part = grid - vec3(cell);
    vec3 sum = vec3(0.0);
    float total = 1e-4;
    for (int i = 0; i < 8; i++) {
      ivec3 corner = ivec3(i & 1, (i >> 1) & 1, i >> 2);
      vec3 near = mix(1.0 - part, part, vec3(corner));
      vec4 light = probeLight(probeTexel(cell + corner), N);
      float facing = dot(normalize(probePlace(cell + corner) - P), N) * 0.5 + 0.5;
      float weight = near.x * near.y * near.z * light.a * (facing * facing + 0.05);
      sum += light.rgb * weight;
      total += weight;
    }
    return sum / total;
  }
`

const rays = /* glsl */ `
  precision highp float;
  precision highp isampler2D;
  precision highp usampler2D;
  ${BVHShaderGLSL.common_functions}
  ${BVHShaderGLSL.bvh_struct_definitions}
  ${BVHShaderGLSL.bvh_ray_functions}
  uniform BVH bvh;
  uniform sampler2D lightUvs;
  uniform vec3 hatchPlace;
  uniform vec3 hatchHalf;
  uniform vec3 sunDirection;
  uniform vec3 sunLight;
  uniform vec3 lampLight;
  const vec2 HOLE_FROM = ${vec2(HOLE.x[0], HOLE.z[0])};
  const vec2 HOLE_TO = ${vec2(HOLE.x[1], HOLE.z[1])};
  const float HOLE_TOP = ${HOLE.top.toFixed(3)};
  const vec3 LAMP = ${vec(LAMP)};

  // the hatch is a box that moves, so it's tested on its own instead of rebuilding the tree
  float hitHatch(vec3 origin, vec3 direction) {
    vec3 inverse = 1.0 / direction;
    vec3 a = (hatchPlace - hatchHalf - origin) * inverse;
    vec3 b = (hatchPlace + hatchHalf - origin) * inverse;
    vec3 low = min(a, b), high = max(a, b);
    float enter = max(low.x, max(low.y, low.z));
    float leave = min(high.x, min(high.y, high.z));
    return leave > max(enter, 0.0) ? max(enter, 0.0) : 1e6;
  }
  bool trace(vec3 origin, vec3 direction, out float travelled, out float side, out vec2 uv) {
    uvec4 face = uvec4(0u);
    vec3 flatNormal = vec3(0.0), spot = vec3(0.0);
    side = 1.0;
    travelled = 1e6;
    float near = 1e6;
    bool hit = bvhIntersectFirstHit(bvh, origin, direction, face, flatNormal, spot, side, near);
    if (hit) {
      travelled = near;
      uv = textureSampleBarycoord(lightUvs, spot, face.xyz).xy;
    }
    float hatch = hitHatch(origin, direction);
    if (hatch < travelled) {
      travelled = hatch;
      uv = vec2(-1.0);
      return true;
    }
    return hit;
  }
  // the only way out is the hole in the ceiling
  bool throughHole(vec3 origin, vec3 direction) {
    if (direction.y <= 0.0) return false;
    vec2 way = origin.xz + direction.xz * max(0.0, (HOLE_TOP - origin.y) / direction.y);
    return origin.y < HOLE_TOP + 0.05 && all(greaterThan(way, HOLE_FROM)) && all(lessThan(way, HOLE_TO));
  }
  vec3 direct(vec3 P, vec3 N) {
    vec3 light = vec3(0.0);
    float travelled, side;
    vec2 uv;
    vec3 from = P + N * 0.012;
    float facing = dot(N, sunDirection);
    if (facing > 0.0 && throughHole(from, sunDirection) && !trace(from, sunDirection, travelled, side, uv)) {
      light += sunLight * facing;
    }
    vec3 toLamp = LAMP - from;
    float away = length(toLamp);
    toLamp /= away;
    facing = dot(N, toLamp);
    if (facing > 0.0) {
      bool hit = trace(from, toLamp, travelled, side, uv);
      if (!hit || travelled > away) light += lampLight * facing / (away * away + 0.05);
    }
    return light;
  }
`

const random = /* glsl */ `
  uniform float frame;
  vec2 scramble(uvec2 p) {
    uint h = p.x * 1597334677u ^ p.y * 3812015801u;
    h = (h ^ (h >> 16u)) * 2246822519u;
    uint k = (h ^ (h >> 13u)) * 3266489917u;
    return vec2(h >> 8u, k >> 8u) / 16777216.0;
  }
  vec2 spread(vec2 start, float i) {
    return fract(start + fract(i * vec2(0.7548776662, 0.5698402910)));
  }
  // more rays go straight up than sideways, just as light counts more from there
  vec3 aroundNormal(vec3 N, vec2 r) {
    float z = 1.0 - 2.0 * r.x;
    float a = 6.2831853 * r.y;
    vec3 d = N + vec3(sqrt(max(0.0, 1.0 - z * z)) * vec2(cos(a), sin(a)), z);
    float size = length(d);
    return size > 1e-3 ? d / size : N;
  }
  vec3 skyColor(vec3 direction) {
    return mix(vec3(0.75, 0.85, 1.0), vec3(0.35, 0.6, 1.1), max(direction.y, 0.0)) * 2.2;
  }
  vec3 skyLight(vec3 origin, vec3 direction) {
    return throughHole(origin, direction) ? skyColor(direction) : vec3(0.0);
  }
`

const surfaceColor = /* glsl */ `
  uniform sampler2D colors;
  uniform vec3 wallColor;
  // the back of a wall is black, but posters are thin and count from both sides
  bool litSide(vec2 uv, float side) { return side > 0.0 || textureLod(colors, uv, 0.0).a > 1.5; }
  vec3 texelColor(vec4 paint) { return paint.rgb * (paint.a == 1.0 ? wallColor : vec3(1.0)); }
`

export const directFragment = /* glsl */ `
  ${rays}
  uniform sampler2D places;
  uniform sampler2D normals;
  out vec4 light;
  void main() {
    ivec2 texel = ivec2(gl_FragCoord.xy);
    vec4 place = texelFetch(places, texel, 0);
    if (place.w < 0.5) discard;
    light = vec4(direct(place.xyz, texelFetch(normals, texel, 0).xyz), 1.0);
  }
`

// one ray finds light for all the light maps: the map of n bounces reads the one of n - 1
export const bounceFragment = (count) => /* glsl */ `
  ${rays}
  ${random}
  ${surfaceColor}
  uniform sampler2D places, normals, directMap;
  uniform sampler2D bounce0, bounce1, bounce2, bounce3;
  uniform float weight;
  layout(location = 0) out vec4 out0;
  layout(location = 1) out vec4 out1;
  layout(location = 2) out vec4 out2;
  layout(location = 3) out vec4 out3;
  void main() {
    ivec2 texel = ivec2(gl_FragCoord.xy);
    vec4 place = texelFetch(places, texel, 0);
    if (place.w < 0.5) discard;
    vec3 N = texelFetch(normals, texel, 0).xyz;
    vec2 start = scramble(uvec2(texel));
    vec3 a = vec3(0.0), b = vec3(0.0), c = vec3(0.0), d = vec3(0.0);
    for (int i = 0; i < ${count}; i++) {
      vec3 R = aroundNormal(N, spread(start, frame * ${count}.0 + float(i)));
      float travelled, side;
      vec2 uv;
      if (!trace(place.xyz + N * 0.012, R, travelled, side, uv)) {
        vec3 sky = skyLight(place.xyz, R);
        a += sky; b += sky; c += sky; d += sky;
      } else if (uv.x >= 0.0 && litSide(uv, side)) {
        vec3 color = texelColor(textureLod(colors, uv, 0.0));
        vec3 sun = textureLod(directMap, uv, 0.0).rgb;
        a += color * sun;
        b += color * (sun + textureLod(bounce0, uv, 0.0).rgb);
        c += color * (sun + textureLod(bounce1, uv, 0.0).rgb);
        d += color * (sun + textureLod(bounce2, uv, 0.0).rgb);
      }
    }
    float share = 1.0 / ${count}.0;
    out0 = mix(texelFetch(bounce0, texel, 0), vec4(a * share, 1.0), weight);
    out1 = mix(texelFetch(bounce1, texel, 0), vec4(b * share, 1.0), weight);
    out2 = mix(texelFetch(bounce2, texel, 0), vec4(c * share, 1.0), weight);
    out3 = mix(texelFetch(bounce3, texel, 0), vec4(d * share, 1.0), weight);
  }
`

const litSurface = /* glsl */ `
  ${surfaceColor}
  uniform sampler2D directMap, bounceMap;
  uniform float bounced;
  vec3 leaving(vec2 uv) {
    vec3 light = textureLod(directMap, uv, 0.0).rgb + textureLod(bounceMap, uv, 0.0).rgb * bounced;
    return texelColor(textureLod(colors, uv, 0.0)) * light;
  }
`

// one pixel per probe: the average light around it and which side it comes from
export const probeFragment = /* glsl */ `
  ${rays}
  ${random}
  ${litSurface}
  ${probes}
  uniform float weight;
  layout(location = 0) out vec4 out0;
  layout(location = 1) out vec4 out1;
  layout(location = 2) out vec4 out2;
  layout(location = 3) out vec4 out3;
  void main() {
    ivec2 texel = ivec2(gl_FragCoord.xy);
    vec3 P = probePlace(ivec3(texel.x % PROBES.x, texel.x / PROBES.x, texel.y));
    vec2 start = scramble(uvec2(texel));
    vec3 mean = vec3(0.0), x = vec3(0.0), y = vec3(0.0), z = vec3(0.0);
    float inside = 0.0;
    for (int i = 0; i < ${PROBE_RAYS}; i++) {
      vec2 r = spread(start, frame * ${PROBE_RAYS}.0 + float(i));
      float up = 1.0 - 2.0 * r.x;
      vec3 R = vec3(sqrt(max(0.0, 1.0 - up * up)) * vec2(cos(6.2831853 * r.y), sin(6.2831853 * r.y)), up);
      float travelled, side;
      vec2 uv;
      vec3 light = vec3(0.0);
      if (!trace(P, R, travelled, side, uv)) light = skyLight(P, R);
      else if (uv.x >= 0.0 && !litSide(uv, side)) inside += 1.0;
      else if (uv.x >= 0.0) light = leaving(uv);
      mean += light;
      x += light * R.x;
      y += light * R.y;
      z += light * R.z;
    }
    // a probe stuck inside a wall sees its back, and is left out
    float useful = inside / ${PROBE_RAYS}.0 > 0.2 ? 0.0 : 1.0;
    float share = 1.0 / ${PROBE_RAYS}.0;
    out0 = mix(texelFetch(probe0, texel, 0), vec4(mean * share, useful), weight);
    out1 = mix(texelFetch(probe1, texel, 0), vec4(x * share, 0.0), weight);
    out2 = mix(texelFetch(probe2, texel, 0), vec4(y * share, 0.0), weight);
    out3 = mix(texelFetch(probe3, texel, 0), vec4(z * share, 0.0), weight);
  }
`

export const surfaceVertex = /* glsl */ `
  in vec2 lightUv;
  in vec4 paint;
  in float kind;
  out vec3 vPlace;
  out vec3 vNormal;
  out vec2 vUv;
  out vec2 vLightUv;
  out vec4 vPaint;
  flat out float vKind;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    vPlace = place.xyz;
    vNormal = mat3(modelMatrix) * normal;
    vUv = uv;
    vLightUv = lightUv;
    vPaint = paint;
    vKind = kind;
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`

// what every pixel shows: place, normal, colour + glow, light map spot. The first number says
// what it is: 1 the station, 2 the hatch, 3 and up a probe
const surfaceOutputs = /* glsl */ `
  layout(location = 0) out vec4 outPlace;
  layout(location = 1) out vec4 outNormal;
  layout(location = 2) out vec4 outColor;
  layout(location = 3) out vec4 outLightUv;
`

export const surfaceFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D pictures;
  uniform vec3 wallColor;
  uniform float object;
  in vec3 vPlace;
  in vec3 vNormal;
  in vec2 vUv;
  in vec2 vLightUv;
  in vec4 vPaint;
  flat in float vKind;
  ${surfaceOutputs}

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  // 1 on the tile, 0 in the gap, and the average when the tiles get too small to see
  float gaps(vec2 p, vec2 size, float width) {
    vec2 toEdge = (0.5 - abs(fract(p / size) - 0.5)) * size;
    vec2 blur = fwidth(p) + 1e-4;
    vec2 line = smoothstep(width * 0.5 - blur, width * 0.5 + blur, toEdge);
    vec2 fade = clamp(blur * 2.5 / size, 0.0, 1.0);
    line = mix(line, 1.0 - width / size, fade);
    return line.x * line.y;
  }
  void main() {
    vec3 color = vPaint.rgb * (vPaint.a < 0.0 ? wallColor : vec3(1.0));
    float dirt = noise(vUv * 1.3 + 7.0) * 0.6 + noise(vUv * 5.1) * 0.3 + noise(vUv * 23.0) * 0.1;
    float shade = mix(0.74, 1.1, dirt);
    if (vKind > 3.5) {
      vec2 board = vec2(6.0, 0.14);
      shade *= mix(0.4, 1.0, gaps(vUv, board, 0.012)) * (0.8 + 0.3 * hash(floor(vUv / board)));
      shade *= 0.85 + 0.25 * noise(vUv * vec2(6.0, 90.0));
    } else if (vKind > 2.5) {
      color *= texture(pictures, vUv).rgb;
      shade = 1.0;
    } else if (vKind > 1.5) {
      vec2 slab = floor(vUv / 0.8);
      float dark = mod(slab.x + slab.y, 2.0);
      shade *= mix(1.0, 0.72, dark) * mix(0.5, 1.0, gaps(vUv, vec2(0.8), 0.012));
    } else if (vKind > 0.5) {
      vec2 size = vec2(0.24, 0.12);
      vec2 p = vUv + vec2(mod(floor(vUv.y / size.y), 2.0) * size.x * 0.5, 0.0);
      float tone = mix(hash(floor(p / size)), 0.5, clamp(fwidth(p.y) * 12.0, 0.0, 1.0));
      shade = mix(shade, 1.0, 0.5) * mix(0.62, 1.0, gaps(p, size, 0.01)) * (0.9 + 0.14 * tone);
    }
    outPlace = vec4(vPlace, object);
    outNormal = vec4(normalize(vNormal), 0.0);
    outColor = vec4(color * shade, max(vPaint.a, 0.0));
    outLightUv = vec4(vLightUv, 0.0, 0.0);
  }
`

export const probeBallVertex = /* glsl */ `
  ${probes}
  out vec3 vPlace;
  out vec3 vNormal;
  flat out float vProbe;
  void main() {
    int id = gl_InstanceID;
    ivec3 cell = ivec3(id % PROBES.x, (id / PROBES.x) % PROBES.y, id / (PROBES.x * PROBES.y));
    float size = texelFetch(probe0, probeTexel(cell), 0).a > 0.5 ? 0.08 : 0.0;
    vPlace = probePlace(cell) + position * size;
    vNormal = normal;
    vProbe = float(id) + 3.0;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPlace, 1.0);
  }
`

export const probeBallFragment = /* glsl */ `
  precision highp float;
  in vec3 vPlace;
  in vec3 vNormal;
  flat in float vProbe;
  ${surfaceOutputs}
  void main() {
    outPlace = vec4(vPlace, vProbe);
    outNormal = vec4(normalize(vNormal), 0.0);
    outColor = vec4(1.0, 1.0, 1.0, 0.0);
    outLightUv = vec4(0.0);
  }
`

// ray tracing: a few rays for every pixel, straight from the surface it shows
export const pixelFragment = /* glsl */ `
  ${rays}
  ${random}
  ${litSurface}
  uniform sampler2D tPlace, tNormal;
  out vec4 outLight;
  void main() {
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    vec4 place = texelFetch(tPlace, pixel, 0);
    outLight = vec4(0.0);
    if (place.w < 0.5) return;
    vec3 N = texelFetch(tNormal, pixel, 0).xyz;
    vec2 start = scramble(uvec2(pixel));
    for (int i = 0; i < ${PIXEL_RAYS}; i++) {
      vec3 R = aroundNormal(N, spread(start, frame * ${PIXEL_RAYS}.0 + float(i)));
      float travelled, side;
      vec2 uv;
      if (!trace(place.xyz + N * 0.012, R, travelled, side, uv)) outLight.rgb += skyLight(place.xyz, R);
      else if (uv.x >= 0.0 && litSide(uv, side)) outLight.rgb += leaving(uv);
    }
    outLight = vec4(outLight.rgb / ${PIXEL_RAYS}.0, 1.0);
  }
`

// keeps what earlier frames found, as long as they really saw the same surface
export const temporalFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D tLight, tPlace, tNormal, lastLight, lastPlace;
  uniform mat4 lastToClip;
  uniform float longest;
  layout(location = 0) out vec4 outLight;
  layout(location = 1) out vec4 outPlace;
  void main() {
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    vec4 place = texelFetch(tPlace, pixel, 0);
    vec3 light = texelFetch(tLight, pixel, 0).rgb;
    outPlace = place;
    outLight = vec4(light, 1.0);
    if (place.w < 0.5) return;
    vec3 N = texelFetch(tNormal, pixel, 0).xyz;
    vec4 clip = lastToClip * vec4(place.xyz, 1.0);
    ivec2 size = textureSize(lastLight, 0);
    vec2 spot = (clip.xy / clip.w * 0.5 + 0.5) * vec2(size) - 0.5;
    ivec2 corner = ivec2(floor(spot + 1e-3));
    vec2 part = clamp(spot - vec2(corner), 0.0, 1.0);
    vec4 sum = vec4(0.0);
    float total = 0.0;
    for (int i = 0; i < 4; i++) {
      ivec2 offset = ivec2(i & 1, i >> 1);
      ivec2 at = corner + offset;
      if (any(lessThan(at, ivec2(0))) || any(greaterThanEqual(at, size))) continue;
      vec4 old = texelFetch(lastPlace, at, 0);
      if (old.w != place.w || abs(dot(N, old.xyz - place.xyz)) > 0.004 * clip.w) continue;
      vec2 near = mix(1.0 - part, part, vec2(offset));
      sum += texelFetch(lastLight, at, 0) * near.x * near.y;
      total += near.x * near.y;
    }
    if (total < 0.01) return;
    vec4 history = sum / total;
    float frames = min(history.a, longest) + 1.0;
    outLight = vec4(mix(history.rgb, light, 1.0 / frames), frames);
  }
`

// averages neighbours that lie on the same surface, wider while there is little to go on
export const blurFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D tLight, tPlace, tNormal;
  uniform vec3 eye;
  uniform float stride;
  out vec4 outLight;
  void main() {
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    vec4 middle = texelFetch(tLight, pixel, 0);
    vec4 place = texelFetch(tPlace, pixel, 0);
    outLight = middle;
    if (place.w < 0.5) return;
    vec3 N = texelFetch(tNormal, pixel, 0).xyz;
    float away = distance(place.xyz, eye);
    float reach = stride * mix(1.0, 0.2, smoothstep(12.0, 220.0, middle.a));
    ivec2 last = textureSize(tLight, 0) - 1;
    vec3 sum = middle.rgb;
    float total = 1.0;
    for (int y = -2; y <= 2; y++) {
      for (int x = -2; x <= 2; x++) {
        ivec2 offset = ivec2(round(vec2(x, y) * reach));
        if (offset == ivec2(0)) continue;
        ivec2 at = clamp(pixel + offset, ivec2(0), last);
        vec4 other = texelFetch(tPlace, at, 0);
        if (other.w != place.w) continue;
        float weight = exp(-0.35 * float(x * x + y * y));
        weight *= pow(max(dot(N, texelFetch(tNormal, at, 0).xyz), 0.0), 24.0);
        weight *= exp(-abs(dot(N, other.xyz - place.xyz)) * 160.0 / away);
        sum += texelFetch(tLight, at, 0).rgb * weight;
        total += weight;
      }
    }
    outLight = vec4(sum / total, middle.a);
  }
`

export const finishFragment = /* glsl */ `
  ${rays}
  ${random}
  ${probes}
  uniform sampler2D tPlace, tNormal, tColor, tLightUv, tLight, bounceMap;
  uniform mat4 fromClip;
  uniform vec3 eye;
  uniform int method;
  uniform bool onlyBounced;
  in vec2 vUv;
  out vec4 outColor;
  const vec3 AMBIENT = vec3(0.095, 0.095, 0.1);
  void main() {
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    vec4 place = texelFetch(tPlace, pixel, 0);
    vec3 color;
    if (place.w < 0.5) {
      vec4 far = fromClip * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
      vec3 view = normalize(far.xyz / far.w - eye);
      color = view.y > 0.0 ? skyColor(view) : vec3(0.012, 0.013, 0.016);
    } else {
      vec3 N = texelFetch(tNormal, pixel, 0).xyz;
      vec4 paint = texelFetch(tColor, pixel, 0);
      vec3 bounced = AMBIENT;
      if (place.w > 2.5) {
        int id = int(place.w - 2.5);
        ivec3 cell = ivec3(id % PROBES.x, (id / PROBES.x) % PROBES.y, id / (PROBES.x * PROBES.y));
        bounced = probeLight(probeTexel(cell), N).rgb;
      } else if (method == 1) {
        bounced = textureLod(bounceMap, texelFetch(tLightUv, pixel, 0).xy, 0.0).rgb;
      } else if (method == 2) {
        bounced = fromProbes(place.xyz, N);
      } else if (method == 3) {
        bounced = texelFetch(tLight, pixel, 0).rgb;
      }
      if (onlyBounced || place.w > 2.5) color = bounced;
      else color = paint.rgb * (direct(place.xyz, N) + bounced + paint.a);
    }
    color *= 1.5;
    color = clamp(color * (2.51 * color + 0.03) / (color * (2.43 * color + 0.59) + 0.14), 0.0, 1.0);
    color = mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, color));
    outColor = vec4(color + (scramble(uvec2(pixel)).x - 0.5) / 255.0, 1.0);
  }
`
