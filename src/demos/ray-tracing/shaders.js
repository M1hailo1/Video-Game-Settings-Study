import { OBJECTS, ROOM, WALLS } from './world.js'

const common = `
precision highp float;
precision highp int;
precision highp samplerCube;
#define PI 3.14159265
const vec3 ROOM = vec3(${ROOM.x.toFixed(1)}, ${ROOM.y.toFixed(1)}, ${ROOM.z.toFixed(1)});
const float LIGHT_Y = ROOM.y - 0.01;
uniform vec2 lightHalf;
uniform float lightPower;
uniform float ambient;
uniform samplerCube probe;

vec3 paint(vec3 color, int pattern, vec3 p) {
  if (pattern == 1) {
    float odd = mod(floor(p.x) + floor(p.z), 2.0);
    return color * mix(1.0, 0.35, odd);
  }
  if (pattern == 2 && abs(p.x) < 2.4 && abs(p.y - 2.0) < 1.2) {
    float stripe = mod(floor((p.x + p.y) * 1.6), 3.0);
    if (stripe < 0.5) return vec3(0.75, 0.12, 0.35);
    return stripe < 1.5 ? vec3(0.9, 0.6, 0.08) : vec3(0.08, 0.2, 0.55);
  }
  return color;
}

float fresnel(float shine, float facing) {
  return shine + (1.0 - shine) * pow(1.0 - clamp(facing, 0.0, 1.0), 5.0);
}

float lampGlow() {
  return lightPower / (4.0 * lightHalf.x * lightHalf.y);
}

// light arriving from one point of the lamp, before any shadow
float received(vec3 p, vec3 n, vec3 lamp) {
  vec3 d = lamp - p;
  float r2 = dot(d, d);
  d /= sqrt(r2);
  return lightPower * max(dot(n, d), 0.0) * max(d.y, 0.0) / (PI * r2);
}

vec3 readProbe(vec3 dir, float roughness) {
  return textureLod(probe, dir, roughness * 8.0).rgb;
}`

export const meshVertex = `
out vec3 vWorld;
out vec3 vNormalWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalWorld = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

export const distanceFragment = `
precision highp float;
in vec3 vWorld;
uniform vec3 lamp;
out vec4 outColor;
void main() { outColor = vec4(distance(vWorld, lamp)); }`

// the classic way: a shadow map, a fixed reflection image and constant ambient light
export const rasterFragment = `
${common}
in vec3 vWorld;
in vec3 vNormalWorld;
uniform vec3 color;
uniform float metal;
uniform float roughness;
uniform float shine;
uniform int pattern;
uniform bool lampSurface;
uniform bool useProbe;
uniform samplerCube shadowMap;
out vec4 outColor;

float shadow(vec3 p, vec3 n) {
  vec3 d = p + n * 0.03 - vec3(0.0, LIGHT_Y, 0.0);
  float far = length(d);
  vec3 side = normalize(cross(d, vec3(0.31, 0.2, 0.93)));
  vec3 up = cross(d / far, side);
  float lit = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * 0.004 * far;
    lit += step(far - 0.04, textureLod(shadowMap, d + side * o.x + up * o.y, 0.0).r);
  }
  return lit / 9.0;
}

void main() {
  if (lampSurface && abs(vWorld.x) < lightHalf.x && abs(vWorld.z) < lightHalf.y) {
    outColor = vec4(vec3(lampGlow()), 1.0);
    return;
  }
  vec3 n = normalize(vNormalWorld);
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 reflected = useProbe ? readProbe(reflect(view, n), roughness) : vec3(0.0);
  if (metal > 0.5) {
    outColor = vec4(color * reflected, 1.0);
    return;
  }
  float direct = received(vWorld, n, vec3(0.0, LIGHT_Y, 0.0)) * shadow(vWorld, n);
  vec3 light = paint(color, pattern, vWorld) * (direct + ambient);
  if (shine > 0.0) light += reflected * fresnel(shine, -dot(view, n));
  outColor = vec4(light, 1.0);
}`

export const screenVertex = `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

export const traceFragment = `
${common}
const int OBJECTS = ${OBJECTS.length};
in vec2 vUv;
uniform mat4 inverseViewProjection;
uniform vec3 eye;
uniform vec3 outside;
uniform int level; // 1 shadows, 2 + reflections, 3 + bounced light
uniform int samples;
uniform uint frame;
uniform vec4 places[OBJECTS]; // center, radius (0 for boxes)
uniform vec4 halves[OBJECTS]; // half size, turn
uniform vec4 colors[${OBJECTS.length + WALLS.length}]; // color, metal
uniform vec4 finishes[${OBJECTS.length + WALLS.length}]; // roughness, shine, pattern
layout(location = 0) out vec4 outDiffuse; // light, rays used
layout(location = 1) out vec4 outSpecular; // light, what the reflection hit
layout(location = 2) out vec4 outNormal; // normal, distance
layout(location = 3) out vec4 outAlbedo; // color, surface

struct Hit {
  float t;
  vec3 normal;
  int id;
  int face;
};

uint seed;
float rays;

float random() {
  seed = seed * 747796405u + 2891336453u;
  uint word = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u;
  return float((word >> 22u) ^ word) / 4294967296.0;
}

vec3 randomDirection() {
  float z = random() * 2.0 - 1.0;
  float a = random() * 2.0 * PI;
  return vec3(sqrt(max(0.0, 1.0 - z * z)) * vec2(cos(a), sin(a)), z);
}

vec3 turnY(vec3 v, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z);
}

float hitSphere(vec3 from, vec3 dir, vec4 ball) {
  vec3 o = from - ball.xyz;
  float b = dot(o, dir);
  vec3 off = o - b * dir;
  float h = ball.w * ball.w - dot(off, off);
  if (h < 0.0) return -1.0;
  h = sqrt(h);
  return -b - h > 0.0 ? -b - h : -1.0;
}

float hitBox(vec3 from, vec3 dir, vec3 halfSize, out vec3 normal) {
  vec3 inv = 1.0 / (dir + vec3(equal(dir, vec3(0.0))) * 1e-6);
  vec3 k = abs(inv) * halfSize;
  vec3 near = -inv * from - k;
  vec3 far = -inv * from + k;
  float t = max(max(near.x, near.y), near.z);
  if (t < 0.0 || t > min(min(far.x, far.y), far.z)) return -1.0;
  normal = -sign(dir) * step(near.yzx, near.xyz) * step(near.zxy, near.xyz);
  return t;
}

bool blocked(vec3 from, vec3 dir, float far) {
  rays += 1.0;
  vec3 n;
  for (int i = 0; i < OBJECTS; i++) {
    float turn = halves[i].w;
    float t = places[i].w > 0.0
      ? hitSphere(from, dir, places[i])
      : hitBox(turnY(from - places[i].xyz, turn), turnY(dir, turn), halves[i].xyz, n);
    if (t > 0.0 && t < far) return true;
  }
  return false;
}

Hit trace(vec3 from, vec3 dir) {
  rays += 1.0;
  Hit hit = Hit(1e9, vec3(0.0), -1, 0);
  for (int i = 0; i < OBJECTS; i++) {
    if (places[i].w > 0.0) {
      float t = hitSphere(from, dir, places[i]);
      if (t > 0.0 && t < hit.t) hit = Hit(t, normalize(from + dir * t - places[i].xyz), i, 0);
      continue;
    }
    vec3 n;
    float turn = halves[i].w;
    float t = hitBox(turnY(from - places[i].xyz, turn), turnY(dir, turn), halves[i].xyz, n);
    if (t > 0.0 && t < hit.t) {
      int face = int(dot(abs(n), vec3(0.0, 2.0, 4.0)) + step(0.0, n.x + n.y + n.z));
      hit = Hit(t, turnY(n, -turn), i, face);
    }
  }
  vec3 low = vec3(-ROOM.x, 0.0, -ROOM.z);
  for (int axis = 0; axis < 3; axis++) {
    if (abs(dir[axis]) < 1e-6) continue;
    bool positive = dir[axis] > 0.0;
    float t = ((positive ? ROOM[axis] : low[axis]) - from[axis]) / dir[axis];
    if (t <= 0.0 || t >= hit.t) continue;
    vec3 p = from + dir * t;
    p[axis] = clamp(p[axis], low[axis], ROOM[axis]);
    if (any(lessThan(p, low - 1e-3)) || any(greaterThan(p, ROOM + 1e-3))) continue;
    vec3 n = vec3(0.0);
    n[axis] = positive ? -1.0 : 1.0;
    hit = Hit(t, n, OBJECTS + axis * 2 + int(positive), 0);
  }
  return hit;
}

bool isLamp(int id, vec3 p) {
  return id == OBJECTS + 3 && abs(p.x) < lightHalf.x && abs(p.z) < lightHalf.y;
}

// one shadow ray towards a random point on the lamp
float direct(vec3 p, vec3 n) {
  vec2 o = (vec2(random(), random()) * 2.0 - 1.0) * lightHalf;
  vec3 lamp = vec3(o.x, LIGHT_Y, o.y);
  float light = received(p, n, lamp);
  if (light <= 0.0) return 0.0;
  vec3 d = lamp - p;
  float far = length(d);
  return blocked(p, d / far, far) ? 0.0 : light;
}

vec3 bounceDirection(vec3 n) {
  return normalize(n + randomDirection() * 0.999);
}

vec3 mirrorDirection(vec3 dir, vec3 n, float roughness) {
  vec3 r = reflect(dir, n);
  if (roughness == 0.0) return r;
  r = normalize(r + randomDirection() * roughness * roughness);
  return dot(r, n) > 0.0 ? r : reflect(r, n);
}

// follows one ray until it reaches the lamp or runs out of bounces
vec3 follow(vec3 from, vec3 dir, bool seesLamp, out float key) {
  vec3 through = vec3(1.0);
  vec3 light = vec3(0.0);
  int bounces = 0;
  key = -1.0;
  for (int i = 0; i < 5; i++) {
    Hit hit = trace(from, dir);
    if (hit.id < 0) break;
    vec3 p = from + dir * hit.t;
    vec4 color = colors[hit.id];
    vec4 finish = finishes[hit.id];
    if (i == 0) {
      key = float(hit.id * 16 + hit.face);
      // pattern colors count as separate surfaces, so the denoiser keeps their edges sharp
      if (finish.z == 1.0) key += mod(floor(p.x) + floor(p.z), 2.0);
      if (finish.z == 2.0) key += mod(floor((p.x + p.y) * 1.6), 3.0);
    }
    if (isLamp(hit.id, p)) {
      if (seesLamp) light += through * lampGlow();
      break;
    }
    from = p + hit.normal * 1e-3;
    if (color.a > 0.5) {
      through *= color.rgb;
      dir = mirrorDirection(dir, hit.normal, finish.x);
      seesLamp = true;
      continue;
    }
    through *= paint(color.rgb, int(finish.z), p);
    light += through * direct(from, hit.normal);
    if (level < 3 || bounces == 2) {
      light += through * ambient;
      break;
    }
    bounces++;
    dir = bounceDirection(hit.normal);
    seesLamp = false;
  }
  return light;
}

void main() {
  uvec2 pixel = uvec2(gl_FragCoord.xy);
  seed = (pixel.x * 1973u + pixel.y * 9277u + frame * 26699u) | 1u;
  random();
  rays = 0.0;
  outSpecular = vec4(0.0, 0.0, 0.0, -1.0);
  outNormal = vec4(0.0, 0.0, 0.0, 1e4);
  outAlbedo = vec4(outside, -1.0);

  vec4 far = inverseViewProjection * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 dir = normalize(far.xyz / far.w - eye);
  Hit hit = trace(eye, dir);
  outDiffuse = vec4(vec3(1.0), rays);
  if (hit.id < 0) return;

  vec3 p = eye + dir * hit.t;
  vec4 color = colors[hit.id];
  vec4 finish = finishes[hit.id];
  outNormal = vec4(hit.normal, hit.t);
  if (isLamp(hit.id, p)) {
    outAlbedo = vec4(vec3(lampGlow()), 1000.0);
    return;
  }

  bool metal = color.a > 0.5;
  vec3 start = p + hit.normal * 1e-3;
  vec3 mirror = vec3(0.0);
  if (metal) mirror = color.rgb;
  else if (finish.y > 0.0) mirror = vec3(fresnel(finish.y, -dot(dir, hit.normal)));
  vec3 diffuse = vec3(0.0);
  vec3 specular = vec3(0.0);
  float key = -1.0;
  for (int i = 0; i < samples; i++) {
    float ignored;
    if (!metal) {
      diffuse += direct(start, hit.normal);
      // rare very bright paths would show up as single white dots
      if (level == 3) diffuse += min(follow(start, bounceDirection(hit.normal), false, ignored), 2.0);
      else diffuse += ambient;
    }
    if (mirror.r > 0.0 && level > 1) {
      vec3 r = mirrorDirection(dir, hit.normal, finish.x);
      specular += min(follow(start, r, true, key), 12.0);
    }
  }
  diffuse /= float(samples);
  specular /= float(samples);
  if (finish.x > 0.0) key = -1.0;
  if (level == 1) {
    if (mirror.r > 0.0) specular = readProbe(reflect(dir, hit.normal), finish.x);
    key = -2.0 - random(); // the probe has no noise, so no two pixels should be blended
  }
  outDiffuse = vec4(diffuse, rays);
  outSpecular = vec4(specular * mirror, key);
  outAlbedo = vec4(
    metal ? vec3(0.0) : paint(color.rgb, int(finish.z), p),
    float(hit.id * 16 + hit.face)
  );
}`

// blends the new noisy frame into the previous ones
export const temporalFragment = `
precision highp float;
in vec2 vUv;
uniform sampler2D diffuseMap;
uniform sampler2D specularMap;
uniform sampler2D normalMap;
uniform sampler2D albedoMap;
uniform sampler2D lastDiffuse;
uniform sampler2D lastSpecular;
uniform sampler2D lastNormal;
uniform sampler2D lastAlbedo;
uniform mat4 inverseViewProjection;
uniform mat4 lastViewProjection;
uniform vec3 eye;
uniform vec3 lastEye;
uniform float maxHistory;
uniform bool still;
uniform bool restart;
layout(location = 0) out vec4 outDiffuse;
layout(location = 1) out vec4 outSpecular;

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  ivec2 last = textureSize(specularMap, 0) - 1;
  vec3 diffuse = texelFetch(diffuseMap, pixel, 0).rgb;
  vec3 specular = texelFetch(specularMap, pixel, 0).rgb;
  float depth = texelFetch(normalMap, pixel, 0).w;
  float surface = texelFetch(albedoMap, pixel, 0).a;
  outDiffuse = vec4(diffuse, 1.0);
  outSpecular = vec4(specular, 1.0);
  if (restart || surface < 0.0) return;

  // where was this point in the previous frame?
  vec4 far = inverseViewProjection * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 p = eye + normalize(far.xyz / far.w - eye) * depth;
  vec4 clip = lastViewProjection * vec4(p, 1.0);
  vec2 uv = still ? vUv : clip.xy / clip.w * 0.5 + 0.5;
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return;
  float expected = distance(p, lastEye);
  if (texture(lastAlbedo, uv).a != surface) return;
  if (abs(texture(lastNormal, uv).w - expected) > expected * 0.04) return;

  vec4 oldDiffuse = texture(lastDiffuse, uv);
  float n = min(oldDiffuse.a + 1.0, maxHistory);
  outDiffuse = vec4(mix(oldDiffuse.rgb, diffuse, 1.0 / n), n);

  // a reflection doesn't move together with the surface, so old values are kept near the new ones
  vec4 oldSpecular = texture(lastSpecular, uv);
  if (maxHistory < 100.0) {
    vec3 low = specular;
    vec3 high = specular;
    for (int i = 0; i < 9; i++) {
      ivec2 q = clamp(pixel + ivec2(i % 3 - 1, i / 3 - 1), ivec2(0), last);
      vec3 near = texelFetch(specularMap, q, 0).rgb;
      low = min(low, near);
      high = max(high, near);
    }
    oldSpecular.rgb = clamp(oldSpecular.rgb, low, high);
  }
  float m = min(oldSpecular.a + 1.0, maxHistory);
  outSpecular = vec4(mix(oldSpecular.rgb, specular, 1.0 / m), m);
}`

// averages neighbours that lie on the same surface, run a few times with a growing step
export const spatialFragment = `
precision highp float;
uniform sampler2D diffuseMap;
uniform sampler2D specularMap;
uniform sampler2D specularKeys;
uniform sampler2D normalMap;
uniform sampler2D albedoMap;
uniform int stride;
layout(location = 0) out vec4 outDiffuse;
layout(location = 1) out vec4 outSpecular;

float brightness(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  ivec2 last = textureSize(diffuseMap, 0) - 1;
  vec4 diffuse = texelFetch(diffuseMap, pixel, 0);
  vec4 specular = texelFetch(specularMap, pixel, 0);
  outDiffuse = diffuse;
  outSpecular = specular;
  float surface = texelFetch(albedoMap, pixel, 0).a;
  if (surface < 0.0 || surface > 900.0) return;
  vec3 normal = texelFetch(normalMap, pixel, 0).xyz;
  float key = texelFetch(specularKeys, pixel, 0).a;
  float d = brightness(diffuse.rgb);
  float s = brightness(specular.rgb);
  // the longer a pixel has been averaged, the less it needs blurring
  float dRange = 2.5 * (d + 0.08) / sqrt(diffuse.a);
  float sRange = 2.0 * (s + 0.04) / sqrt(specular.a);
  vec4 sumD = vec4(diffuse.rgb, 1.0) * 4.0;
  vec4 sumS = vec4(specular.rgb, 1.0) * 4.0;
  for (int i = 0; i < 9; i++) {
    if (i == 4) continue;
    ivec2 q = pixel + ivec2(i % 3 - 1, i / 3 - 1) * stride;
    if (any(lessThan(q, ivec2(0))) || any(greaterThan(q, last))) continue;
    if (texelFetch(albedoMap, q, 0).a != surface) continue;
    float w = i % 2 == 1 ? 2.0 : 1.0;
    w *= pow(max(dot(normal, texelFetch(normalMap, q, 0).xyz), 0.0), 48.0);
    vec3 a = texelFetch(diffuseMap, q, 0).rgb;
    vec3 b = texelFetch(specularMap, q, 0).rgb;
    sumD += vec4(a, 1.0) * w * exp(-abs(brightness(a) - d) / dRange);
    if (texelFetch(specularKeys, q, 0).a == key) {
      sumS += vec4(b, 1.0) * w * exp(-abs(brightness(b) - s) / sRange);
    }
  }
  outDiffuse.rgb = sumD.rgb / sumD.a;
  outSpecular.rgb = sumS.rgb / sumS.a;
}`

export const finishFragment = `
precision highp float;
in vec2 vUv;
uniform bool traced;
uniform sampler2D diffuseMap;
uniform sampler2D specularMap;
uniform sampler2D albedoMap;
out vec4 outColor;

void main() {
  vec3 c = texture(diffuseMap, vUv).rgb;
  if (traced) c = c * texture(albedoMap, vUv).rgb + texture(specularMap, vUv).rgb;
  c *= 1.15;
  c = clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  outColor = vec4(c, 1.0);
}`

// samples the ray counter on a grid, so one pixel holds the average for the whole picture
export const countFragment = `
precision highp float;
uniform sampler2D diffuseMap;
out vec4 outColor;
void main() {
  float sum = 0.0;
  for (int i = 0; i < 1024; i++) {
    sum += texture(diffuseMap, (vec2(i % 32, i / 32) + 0.5) / 32.0).a;
  }
  outColor = vec4(sum / 1024.0);
}`
