uniform int uPass;

out vec4 outRadiance;

uint seed;

float random() {
  seed = seed * 747796405u + 2891336453u;
  uint w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u;
  return float((w >> 22u) ^ w) / 4294967296.0;
}

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float feltAt(vec3 p) {
  vec3 flow = vec3(p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6, p.z);
  flow += 0.12 * vec3(noise(p * 5.0), noise(p * 5.0 + 9.0), noise(p * 5.0 + 17.0));
  return noise(flow * vec3(20.0, 84.0, 84.0)) * 0.65 + noise(flow * vec3(38.0, 170.0, 170.0)) * 0.35;
}

float march(vec3 ro, vec3 rd, float t, float far, out float id) {
  for (int i = 0; i < 160; i++) {
    vec2 d = map(ro + rd * t);
    id = d.y;
    if (d.x < 0.0008) return t;
    t += d.x * 0.6;
    if (t > far) break;
  }
  return -1.0;
}

vec3 sphereDirection() {
  float z = random() * 2.0 - 1.0, a = random() * 6.2831853;
  return vec3(sqrt(1.0 - z * z) * vec2(cos(a), sin(a)), z);
}

vec3 studio(vec3 d) {
  vec3 c = mix(vec3(0.50, 0.36, 0.27), vec3(0.62, 0.66, 0.74), smoothstep(-0.6, 0.8, d.y));
  c += vec3(1.5, 1.25, 0.95) * smoothstep(0.75, 0.95, dot(d, normalize(vec3(0.75, 0.45, -0.6))));
  return c;
}

void main() {
  seed = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u + uint(uPass) * 26699u + 1u;
  random();
  vec3 ro, rd;
  mat3 view;
  cameraRay(floor(gl_FragCoord.xy) + vec2(random(), random()), ro, rd, view);
  outRadiance = vec4(0.0);

  vec3 through = vec3(1.0), sum = vec3(0.0);
  float start = 7.0;
  for (int bounce = 0; bounce < 4; bounce++) {
    float id;
    float t = march(ro, rd, start, bounce == 0 ? 12.0 : 4.0, id);
    if (t < 0.0) {
      if (bounce == 0) return;
      sum += through * studio(transpose(view) * rd);
      break;
    }
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 albedo = pow(paint(p, id), vec3(2.2));
    if (id <= TAIL) albedo *= 0.88 + 0.24 * feltAt(p);
    if (id == EYE && uLids == 0.0 && glintAt(n, view)) {
      sum += through * 1.6;
      break;
    }
    bool glossy = id == EYE || id == BEAK || id == MOUTH;
    float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
    ro = p + n * 0.004;
    start = 0.004;
    if (glossy && random() < fresnel) {
      rd = normalize(reflect(rd, n) + sphereDirection() * (id == EYE ? 0.03 : 0.25));
      continue;
    }
    through *= albedo;
    vec3 key = normalize(view * normalize(vec3(-0.50, 0.80, 0.70)) + sphereDirection() * 0.28);
    float wrap = id <= TAIL ? 0.25 : 0.0;
    float facing = max((dot(n, key) + wrap) / (1.0 + wrap), 0.0);
    float ignored;
    if (facing > 0.0 && march(ro, key, start, 3.0, ignored) < 0.0) sum += through * vec3(1.45, 1.30, 1.10) * facing;
    rd = normalize(n + sphereDirection() * 0.999);
  }
  outRadiance = vec4(min(sum, vec3(6.0)), 1.0);
}
