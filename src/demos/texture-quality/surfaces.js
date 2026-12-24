// the materials, one function per texture. Every noise repeats after `period` cells, so they can tile
export const COMMON = /* glsl */ `
  uniform vec2 uTexel;

  float hash(vec2 p) {
    uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
    uint n = (q.x ^ q.y) * 1597334673u;
    n ^= n >> 15;
    n *= 2246822519u;
    n ^= n >> 13;
    return float(n) / 4294967295.0;
  }

  float noise(vec2 uv, vec2 period, float seed) {
    vec2 p = uv * period;
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec2 a = mod(i, period) + seed * 71.0;
    vec2 b = mod(i + 1.0, period) + seed * 71.0;
    return mix(
      mix(hash(a), hash(vec2(b.x, a.y)), f.x),
      mix(hash(vec2(a.x, b.y)), hash(b), f.x),
      f.y
    );
  }

  float fbm(vec2 uv, vec2 period, float seed, int octaves) {
    float sum = 0.0;
    float weight = 0.5;
    for (int i = 0; i < octaves; i++) {
      sum += noise(uv, period, seed + float(i)) * weight;
      period *= 2.0;
      weight *= 0.5;
    }
    return sum / (1.0 - pow(0.5, float(octaves)));
  }

  // distance to the crease between two cells, for leather
  float crease(vec2 uv, float period) {
    vec2 p = uv * period;
    vec2 i = floor(p);
    float first = 9.0;
    float second = 9.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 cell = i + vec2(x, y);
        vec2 id = mod(cell, period);
        float d = distance(p, cell + vec2(hash(id), hash(id + 191.0)));
        if (d < first) { second = first; first = d; }
        else second = min(second, d);
      }
    }
    return second - first;
  }

  vec3 boards(vec2 uv, float count, vec3 dark, vec3 light) {
    float row = floor(uv.y * count);
    float inside = fract(uv.y * count);
    vec2 p = vec2(uv.x + hash(vec2(row, 5.0)), uv.y);
    float warp = fbm(p, vec2(3.0, count * 3.0), 3.0, 4);
    float rings = sin((inside * 3.0 + warp * 5.0 + row) * 14.0) * 0.5 + 0.5;
    float fibre = fbm(p + vec2(0.0, warp * 0.02), vec2(6.0, 180.0), 11.0, 4);
    float pores = smoothstep(0.62, 0.8, noise(p, vec2(48.0, 900.0), 23.0));
    vec3 color = mix(dark, light, fibre * 0.75 + rings * 0.25);
    color *= 0.78 + 0.4 * hash(vec2(row, 9.0));
    color *= 1.0 - pores * 0.35;
    color *= 0.85 + 0.3 * fbm(uv, vec2(4.0), 31.0, 5);
    float joint = min(inside, 1.0 - inside) / count;
    float end = abs(fract(p.x) - 0.5);
    return color * smoothstep(0.0005, 0.004, joint) * smoothstep(0.0005, 0.0025, end);
  }
`

export const SURFACES = {
  bench: `
    vec3 surface(vec2 uv) {
      return boards(uv, 5.0, vec3(0.27, 0.16, 0.085), vec3(0.70, 0.48, 0.29));
    }
  `,
  bricks: `
    float relief(vec2 uv) {
      vec2 p = uv * vec2(6.0, 14.0);
      p.x += mod(floor(p.y), 2.0) * 0.5;
      vec2 f = min(fract(p), 1.0 - fract(p)) * vec2(1.0, 0.43);
      float edge = min(f.x, f.y) + (fbm(uv, vec2(40.0), 2.0, 5) - 0.5) * 0.06;
      return smoothstep(0.015, 0.05, edge) + fbm(uv, vec2(60.0), 7.0, 5) * 0.45;
    }
    vec3 surface(vec2 uv) {
      vec2 p = uv * vec2(6.0, 14.0);
      p.x += mod(floor(p.y), 2.0) * 0.5;
      vec2 id = mod(floor(p), vec2(6.0, 14.0));
      float height = relief(uv);
      float slope = height - relief(uv + vec2(-1.5, 2.0) * uTexel);
      vec3 brick = mix(vec3(0.42, 0.25, 0.20), vec3(0.64, 0.42, 0.33), hash(id + 3.0));
      brick *= 0.7 + 0.6 * fbm(uv, vec2(24.0), 13.0, 6);
      vec3 mortar = vec3(0.50, 0.47, 0.43) * (0.7 + 0.5 * fbm(uv, vec2(120.0), 17.0, 4));
      return mix(mortar, brick, smoothstep(0.3, 0.7, height - 0.2)) * (1.0 + slope * 1.8);
    }
  `,
  map: `
    vec3 surface(vec2 uv) {
      float stain = fbm(uv, vec2(4.0, 3.0), 5.0, 6);
      float fibre = noise(uv, vec2(1000.0, 700.0), 8.0) * 0.5 + fbm(uv, vec2(200.0, 60.0), 9.0, 3) * 0.5;
      vec3 color = mix(vec3(0.72, 0.58, 0.36), vec3(0.93, 0.84, 0.63), smoothstep(0.25, 0.65, stain));
      color *= 0.9 + 0.18 * fibre;
      vec2 fold = abs(fract(uv * vec2(4.0, 3.0) + 0.5) - 0.5) / vec2(4.0, 3.0);
      color *= 1.0 - 0.28 * exp(-min(fold.x, fold.y) * 500.0);
      vec2 rim = min(uv, 1.0 - uv);
      return color * mix(0.62, 1.0, smoothstep(0.0, 0.05, min(rim.x, rim.y) + stain * 0.03));
    }
  `,
  ruler: `
    vec3 surface(vec2 uv) {
      float brushed = fbm(uv, vec2(6.0, 60.0), 4.0, 2) * 0.6 + noise(uv, vec2(30.0, 128.0), 6.0) * 0.4;
      return vec3(0.66, 0.68, 0.70) * (0.78 + 0.4 * brushed);
    }
  `,
  book: `
    vec3 surface(vec2 uv) {
      float grain = smoothstep(0.02, 0.28, crease(uv, 72.0));
      float worn = fbm(uv, vec2(5.0), 6.0, 6);
      vec2 rim = min(uv, 1.0 - uv);
      vec3 color = mix(vec3(0.22, 0.07, 0.05), vec3(0.47, 0.17, 0.11), worn);
      color = mix(color, vec3(0.62, 0.40, 0.26), (1.0 - smoothstep(0.0, 0.035, min(rim.x, rim.y))) * worn);
      return color * (0.62 + 0.5 * grain);
    }
  `,
  blueprint: `
    vec3 surface(vec2 uv) {
      float paper = fbm(uv, vec2(5.0, 4.0), 3.0, 7);
      return vec3(0.10, 0.24, 0.46) * (0.75 + 0.5 * paper) + noise(uv, vec2(512.0, 384.0), 8.0) * 0.03;
    }
  `,
  toolbox: `
    vec3 surface(vec2 uv) {
      vec2 rim = min(uv, 1.0 - uv);
      float edge = 1.0 - smoothstep(0.0, 0.05, min(rim.x, rim.y));
      float wear = fbm(uv, vec2(9.0), 12.0, 7) + edge * 0.2;
      vec3 paint = vec3(0.62, 0.12, 0.09) * (0.82 + 0.36 * fbm(uv, vec2(4.0), 2.0, 7));
      paint *= 0.96 + 0.08 * noise(uv, vec2(400.0), 5.0);
      vec3 rust = mix(vec3(0.28, 0.14, 0.08), vec3(0.55, 0.29, 0.13), fbm(uv, vec2(50.0), 3.0, 4));
      vec3 color = mix(paint, vec3(0.55, 0.54, 0.52), smoothstep(0.62, 0.64, wear));
      return mix(color, rust, smoothstep(0.66, 0.70, wear));
    }
  `,
  tin: `
    vec3 surface(vec2 uv) {
      return vec3(0.63, 0.63, 0.61) * (0.8 + 0.35 * fbm(uv, vec2(12.0, 4.0), 9.0, 7));
    }
  `,
  crate: `
    vec3 surface(vec2 uv) {
      vec3 pine = boards(uv, 6.0, vec3(0.47, 0.32, 0.17), vec3(0.84, 0.66, 0.43));
      vec2 rim = min(uv, 1.0 - uv);
      float near = min(rim.x, rim.y);
      if (near < 0.095) {
        vec2 turned = rim.x < rim.y ? uv.yx : uv;
        pine = boards(turned * vec2(1.0, 0.5), 5.0, vec3(0.40, 0.27, 0.14), vec3(0.76, 0.58, 0.37));
        vec2 nail = abs(rim - 0.047);
        pine *= smoothstep(0.006, 0.009, length(nail));
      }
      return pine * (1.0 - 0.6 * exp(-abs(near - 0.098) * 260.0));
    }
  `,
  cloth: `
    vec3 surface(vec2 uv) {
      vec2 thread = uv * 160.0;
      vec2 id = floor(thread);
      vec2 f = fract(thread) - 0.5;
      bool over = mod(id.x + id.y, 2.0) < 1.0;
      float across = over ? f.x : f.y;
      float along = over ? f.y : f.x;
      float line = over ? id.x : id.y;
      float band = mod(line, 40.0);
      vec3 color = band < 14.0 ? vec3(0.16, 0.27, 0.42) : vec3(0.78, 0.75, 0.67);
      if (band > 25.0 && band < 29.0) color = vec3(0.66, 0.22, 0.16);
      color *= 1.12 - 1.5 * across * across - 1.1 * along * along;
      return color * (0.75 + 0.4 * hash(vec2(line, over ? 1.0 : 2.0))) * (0.8 + 0.4 * fbm(uv, vec2(5.0), 4.0, 5));
    }
  `,
  clock: `
    vec3 surface(vec2 uv) {
      return vec3(0.92, 0.90, 0.83) * (0.86 + 0.18 * fbm(uv, vec2(6.0), 14.0, 6));
    }
  `,
}
