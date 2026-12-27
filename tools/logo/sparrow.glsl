#version 300 es
precision highp float;

uniform vec2 uSize;
uniform vec2 uCamera;
uniform vec3 uFrame;
uniform vec3 uHead;
uniform float uBeak;
uniform vec2 uWings;
uniform float uWhole;
uniform float uTail;
uniform float uLids;
uniform float uBrows;
uniform float uPuzzled;

const float BODY = 1.0;
const float WING = 2.0;
const float TAIL = 3.0;
const float BEAK = 4.0;
const float MOUTH = 5.0;
const float EYE = 6.0;
const float LEG = 7.0;
const float GLINT = 8.0;
const float BROW = 9.0;
const float MARK = 10.0;

const vec3 CREAM = vec3(0.985, 0.90, 0.77);
const vec3 CHESTNUT = vec3(0.63, 0.35, 0.18);
const vec3 UMBER = vec3(0.40, 0.21, 0.115);
const vec3 AMBER = vec3(0.97, 0.63, 0.20);
const vec3 BLUSH = vec3(0.97, 0.60, 0.48);

const vec3 HEAD_AT = vec3(0.17, 0.56, 0.0);
const float HEAD_R = 0.78;
const float EYE_SCALE = 1.35;
const float BEAK_SCALE = 1.3;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  return k0 * (k0 - 1.0) / max(length(p / (r * r)), 1e-4);
}

float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}

float roundCone(vec3 p, float r1, float r2, float h) {
  vec2 q = vec2(length(p.yz), p.x);
  float b = (r1 - r2) / h;
  float a = sqrt(1.0 - b * b);
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

vec3 toHead(vec3 p) {
  vec3 q = p - HEAD_AT;
  q.xz = rot(uHead.x) * q.xz;
  q.xy = rot(uHead.y) * q.xy;
  q.yz = rot(uHead.z) * q.yz;
  return q;
}

vec3 toWing(vec3 p) {
  float lift = p.z > 0.0 ? uWings.x : uWings.y;
  vec3 q = vec3(p.xy, abs(p.z)) - vec3(0.12, 0.12, 0.80);
  q.yz = rot(-lift) * q.yz;
  q.xz = rot(-0.22) * q.xz;
  q.xy = rot(-0.30 + lift * 0.25) * q.xy;
  return q;
}

float wingShape(vec3 q) {
  float d = ellipsoid(q - vec3(-0.22, -0.12, 0.0), vec3(0.50, 0.40, 0.17));
  d = smin(d, ellipsoid(q - vec3(-0.66, -0.17, -0.02), vec3(0.42, 0.21, 0.11)), 0.22);
  return d;
}

vec2 nearer(vec2 a, vec2 b) {
  return a.x < b.x ? a : b;
}

vec3 eyeSpace(vec3 h) {
  return vec3(h.xy, abs(h.z)) - normalize(vec3(0.74, 0.07, 0.67)) * (HEAD_R - 0.035);
}

vec2 map(vec3 p) {
  vec3 b = p;
  b.xy = rot(-0.25) * b.xy;
  vec3 h = toHead(p);
  float body = ellipsoid(b, vec3(0.97, 0.86, 0.92));
  float head = ellipsoid(h, vec3(HEAD_R, HEAD_R * 0.95, HEAD_R * 1.02));
  float torso = smin(body, head, 0.42);
  vec3 t = h - vec3(-0.12, HEAD_R * 0.90, 0.0);
  t.xy = rot(-2.35) * t.xy;
  torso = smin(torso, roundCone(t, 0.10, 0.025, 0.24), 0.10);
  vec2 res = vec2(torso, BODY);

  if (uWhole > 0.5) {
    vec3 l = p - vec3(-0.82, -0.12, 0.0);
    l.xy = rot(uTail) * l.xy;
    l.x = -l.x;
    float spread = 0.17 + 0.10 * clamp(l.x, 0.0, 1.0);
    vec3 lb = abs(l - vec3(0.36, 0.0, 0.0)) - vec3(0.46, 0.035, spread);
    float tail = length(max(lb, 0.0)) + min(max(lb.x, max(lb.y, lb.z)), 0.0) - 0.055;
    res = nearer(res, vec2(tail, TAIL));
  }

  res = nearer(res, vec2(wingShape(toWing(p)), WING));

  vec3 k = (h - vec3(HEAD_R - 0.09, -0.10, 0.0)) / BEAK_SCALE;
  vec3 up = k;
  up.xy = rot(uBeak * 0.45) * up.xy;
  vec3 lo = k;
  lo.xy = rot(-uBeak * 0.75) * lo.xy;
  float upper = smax(roundCone(up * vec3(1.0, 1.0, 0.92), 0.205, 0.035, 0.36), -up.y - 0.004, 0.03);
  float lower = smax(roundCone(lo * vec3(1.0, 1.0, 0.95), 0.175, 0.035, 0.28), lo.y + 0.004, 0.03);
  res = nearer(res, vec2(upper * BEAK_SCALE, BEAK));
  res = nearer(res, vec2(lower * BEAK_SCALE, BEAK));
  if (uBeak > 0.1) {
    float mouth = ellipsoid(k - vec3(0.05, -0.02, 0.0), vec3(0.15, 0.15, 0.135));
    res = nearer(res, vec2(mouth * BEAK_SCALE, MOUTH));
  }

  vec3 e = eyeSpace(h) / EYE_SCALE;
  vec3 ed = normalize(vec3(0.74, 0.07, 0.67));
  if (uLids != 0.0) {
    vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), ed));
    vec2 a = vec2(dot(e, side), (dot(e, cross(ed, side)) + 0.05 * uLids) * uLids);
    a.x = abs(a.x);
    float ang = clamp(atan(a.x, a.y), 0.0, 1.25);
    float ring = length(a - 0.135 * vec2(sin(ang), cos(ang)));
    res = nearer(res, vec2((length(vec2(ring, dot(e, ed) - (uLids > 0.0 ? 0.035 : 0.085))) - 0.036) * EYE_SCALE, EYE));
  } else {
    float eye = ellipsoid(e, vec3(0.155, 0.172, 0.150));
    res = nearer(res, vec2(eye * EYE_SCALE, EYE));
  }

  if (uBrows != 0.0) {
    vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), ed));
    vec3 w = vec3(dot(e, side), dot(e, cross(ed, side)) - 0.27, dot(e, ed) + 0.01);
    w.xy = rot(uBrows) * w.xy;
    w.y += w.x * w.x * 1.2;
    res = nearer(res, vec2((capsule(w, vec3(-0.09, 0.0, 0.0), vec3(0.09, 0.0, 0.0), 0.03)) * EYE_SCALE, BROW));
  }

  if (uPuzzled > 0.5) {
    vec3 m = p;
    m.xz = rot(-uCamera.x) * m.xz;
    m -= vec3(0.98, 1.38, 0.0);
    m.xy = rot(0.22) * m.xy;
    float around = clamp(atan(m.y, m.x), -1.5708, 3.0);
    if (m.x < 0.0 && m.y < 0.0) around = m.x < m.y ? 3.0 : -1.5708;
    float mark = length(m - 0.20 * vec3(cos(around), sin(around), 0.0)) - 0.075;
    mark = min(mark, capsule(m, vec3(0.0, -0.20, 0.0), vec3(0.0, -0.32, 0.0), 0.075));
    mark = min(mark, length(m - vec3(0.0, -0.55, 0.0)) - 0.088);
    res = nearer(res, vec2(mark, MARK));
  }

  if (uWhole > 0.5) {
    vec3 g = vec3(p.x, p.y, abs(p.z)) - vec3(0.08, 0.0, 0.30);
    float leg = capsule(g, vec3(-0.02, -0.75, 0.0), vec3(0.0, -1.00, 0.0), 0.060);
    leg = smin(leg, capsule(g, vec3(0.0, -1.03, 0.0), vec3(0.27, -1.04, 0.0), 0.062), 0.06);
    leg = smin(leg, capsule(g, vec3(0.0, -1.03, 0.0), vec3(0.20, -1.04, 0.17), 0.062), 0.06);
    leg = smin(leg, capsule(g, vec3(0.0, -1.03, 0.0), vec3(0.20, -1.04, -0.17), 0.062), 0.06);
    res = nearer(res, vec2(leg, LEG));
  }
  return res;
}

float edge(float d) {
  return smoothstep(-0.012, 0.012, d);
}

vec3 paint(vec3 p, float id) {
  if (id == EYE) return vec3(0.115, 0.065, 0.05);
  if (id == BROW) return UMBER;
  if (id == BEAK || id == MARK) return AMBER;
  if (id == MOUTH) return vec3(0.72, 0.24, 0.20);
  if (id == LEG) return vec3(0.86, 0.47, 0.24);
  if (id == TAIL) return UMBER;
  if (id == WING) {
    vec3 q = toWing(p);
    vec3 c = mix(CHESTNUT, UMBER, edge(-q.x - 0.30 + 0.35 * q.y * q.y));
    float bar = abs(q.x + 0.26 - 0.9 * (q.y + 0.12) * (q.y + 0.12)) - 0.042;
    c = mix(c, CREAM, 1.0 - edge(bar));
    float feather = min(abs(q.y + 0.10), abs(q.y + 0.24)) - 0.016;
    float along = step(q.x, -0.46) * step(-0.92, q.x);
    return mix(c, CHESTNUT * 1.08, (1.0 - edge(feather)) * along);
  }
  vec3 h = toHead(p) / HEAD_R;
  vec3 c = CREAM;
  float back = p.y - 0.18 - 1.15 * (p.x + 0.36);
  float inHead = smoothstep(0.02, 0.10, p.y - 0.14 + 0.25 * p.x);
  float capLine = mix(-0.62, 0.42, smoothstep(-0.75, 0.50, h.x));
  capLine -= 0.16 * smoothstep(0.75, 1.0, h.x) * (1.0 - smoothstep(0.0, 0.35, abs(h.z)));
  float cap = h.y - capLine;
  c = mix(c, CHESTNUT, edge(back));
  c = mix(c, CHESTNUT, edge(cap) * inHead);
  vec3 cheek = normalize(vec3(h.xy, abs(h.z))) - normalize(vec3(0.58, -0.36, 0.86));
  c = mix(c, BLUSH, 0.85 * (1.0 - smoothstep(0.12, 0.19, length(cheek))));
  return c;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, -0.0015);
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

void cameraRay(vec2 pixel, out vec3 ro, out vec3 rd, out mat3 view) {
  vec2 uv = (pixel / uSize * 2.0 - 1.0) * uFrame.z + uFrame.xy;
  float ca = cos(uCamera.x), sa = sin(uCamera.x), ce = cos(uCamera.y), se = sin(uCamera.y);
  vec3 back = vec3(sa * ce, se, ca * ce);
  vec3 right = vec3(ca, 0.0, -sa);
  view = mat3(right, cross(back, right), back);
  ro = view * vec3(uv, 9.0);
  rd = normalize(view * vec3(uv * 0.84, -2.0) - ro);
}

bool glintAt(vec3 n, mat3 view) {
  vec2 v = (transpose(view) * n).xy;
  return length(v - vec2(-0.30, 0.42)) < 0.33 || length(v - vec2(0.38, -0.42)) < 0.16;
}
