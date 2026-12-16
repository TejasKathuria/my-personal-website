/* Extracted WebGL2 Axolotl Pond (lab.anishfn.ink/axolotl-pond) */
(function () {
    const stage = document.getElementById("pond-stage");
    const canvas = document.getElementById("pond-canvas");
    if (!stage || !canvas) return;
    const _pondTrigger = { current: null };

let i=2*Math.PI,n=[{morph:0,x:.34,y:.36,heading:.35,size:.25,depth:1,seed:.17},{morph:1,x:.74,y:.3,heading:2.75,size:.23,depth:1.08,seed:.83},{morph:2,x:.6,y:.74,heading:-.55,size:.24,depth:.94,seed:.41},{morph:3,x:.16,y:.72,heading:-1.05,size:.22,depth:1.04,seed:.66}],o=(e,t,a)=>Math.min(a,Math.max(t,e)),l=(e,t,a)=>{let r=o((a-e)/(t-e),0,1);return r*r*(3-2*r)},s=e=>Math.atan2(Math.sin(e),Math.cos(e)),c=e=>-.04+1.09*e/63,u=e=>Math.round((e- -.04)/1.09*63),d=[{x:.8,y:.44,length:44,width:34,height:15,angle:.4,seed:.23,kind:0},{x:.31,y:.7,length:34,width:26,height:12,angle:-.3,seed:.48,kind:1},{x:.13,y:.3,length:30,width:24,height:11,angle:1.1,seed:.77,kind:0},{x:.6,y:.86,length:26,width:20,height:9,angle:.2,seed:.35,kind:2}],h=[{kind:"elodea",x:.04,y:.86,angle:-.7,spread:1.2,count:6,root:22,length:[70,150]},{kind:"elodea",x:.95,y:.92,angle:-2.3,spread:1.1,count:5,root:20,length:[70,140]},{kind:"elodea",x:.3,y:.02,angle:1.3,spread:1,count:5,root:18,length:[60,130]},{kind:"elodea",x:.98,y:.1,angle:2.5,spread:.9,count:4,root:16,length:[50,110]},{kind:"ribbon",x:.02,y:.42,angle:.15,spread:.9,count:8,root:18,length:[90,170]},{kind:"ribbon",x:.62,y:.995,angle:-1.45,spread:1,count:7,root:18,length:[70,140]},{kind:"ribbon",x:.995,y:.62,angle:3.3,spread:.9,count:6,root:16,length:[70,130]}],f=[{kind:"pad",x:.92,y:.14,r:44,angle:.6,seed:.11},{kind:"pad",x:.81,y:.06,r:31,angle:2.2,seed:.52},{kind:"pad",x:.985,y:.36,r:35,angle:-1,seed:.37},{kind:"pad",x:.73,y:.15,r:21,angle:3.6,seed:.84},{kind:"pad",x:.07,y:.9,r:47,angle:4,seed:.29},{kind:"pad",x:.2,y:.96,r:32,angle:1.2,seed:.63},{kind:"pad",x:.035,y:.64,r:30,angle:5.1,seed:.45},{kind:"pad",x:.27,y:.87,r:20,angle:.3,seed:.91},{kind:"pad",x:.08,y:.1,r:26,angle:1.9,seed:.72},{kind:"hyacinth",x:.45,y:.07,r:34,angle:.4,seed:.18},{kind:"hyacinth",x:.94,y:.78,r:32,angle:2.1,seed:.66},{kind:"lily",x:.875,y:.2,r:20,angle:.3,seed:.33,tint:0},{kind:"lily",x:.12,y:.84,r:22,angle:1.1,seed:.58,tint:1},{kind:"lily",x:.215,y:.925,r:15,angle:2.4,seed:.81,tint:0},{kind:"lily",x:.06,y:.135,r:14,angle:.7,seed:.14,tint:1}],p=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`,m=`#version 300 es
out vec2 v_uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,x=`
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), w.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), w.x), w.y);
}
// 3D simplex noise and its gradient (Ashima Arts and Stefan Gustavson, MIT licence).
vec3 m289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 m289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 perm(vec4 x) { return m289(((x * 34.0) + 10.0) * x); }
float simplex(vec3 v, out vec3 grad) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - 0.5;
  i = m289(i);
  vec4 p = perm(perm(perm(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec4 j = p - 49.0 * floor(p * (1.0 / 49.0));
  vec4 xa = floor(j * (1.0 / 7.0));
  vec4 ya = floor(j - 7.0 * xa);
  vec4 x = xa * (2.0 / 7.0) + (0.5 / 7.0 - 1.0);
  vec4 y = ya * (2.0 / 7.0) + (0.5 / 7.0 - 1.0);
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x), g1 = vec3(a0.zw, h.y), g2 = vec3(a1.xy, h.z), g3 = vec3(a1.zw, h.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3));
  g0 *= norm.x; g1 *= norm.y; g2 *= norm.z; g3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  vec4 m2 = m * m, m4 = m2 * m2;
  vec4 pdx = vec4(dot(g0, x0), dot(g1, x1), dot(g2, x2), dot(g3, x3));
  vec4 t = m2 * m * pdx;
  grad = 105.0 * (-8.0 * (t.x * x0 + t.y * x1 + t.z * x2 + t.w * x3) + m4.x * g0 + m4.y * g1 + m4.z * g2 + m4.w * g3);
  return 105.0 * dot(m4, pdx);
}
float simplex(vec3 v) { vec3 g; return simplex(v, g); }
`,g=`${p}
in vec2 v_uv;
uniform sampler2D u_state;
uniform vec2 u_size;
uniform float u_dt;
uniform float u_c2;
uniform vec2 u_keep;
uniform float u_soften;
uniform int u_drops;
uniform vec4 u_drop[32];
uniform int u_splashes;
uniform vec4 u_splash[32];
uniform int u_pushes;
uniform vec4 u_push[16];
out vec4 o;
vec4 at(ivec2 c, ivec2 hi) { return texelFetch(u_state, clamp(c, ivec2(0), hi), 0); }
float bump(vec2 p, vec4 b) {
  float r = length(p - b.xy) / b.z;
  return r < 1.0 ? b.w * (0.5 + 0.5 * cos(3.14159265 * r)) : 0.0;
}
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  ivec2 hi = textureSize(u_state, 0) - 1;
  vec4 here = texelFetch(u_state, c, 0);
  vec4 sides = at(c + ivec2(1, 0), hi) + at(c - ivec2(1, 0), hi) + at(c + ivec2(0, 1), hi) + at(c - ivec2(0, 1), hi);
  vec4 corners = at(c + ivec2(1, 1), hi) + at(c - ivec2(1, 1), hi) + at(c + ivec2(1, -1), hi) + at(c + ivec2(-1, 1), hi);
  // a nine point Laplacian, so rings come out round instead of square
  vec2 lap = (4.0 * sides.rb + corners.rb - 20.0 * here.rb) / 6.0;
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  vec2 vel = (here.ga + u_c2 * u_dt * lap) * u_keep;
  // a moving body shoves the broad field along, which is what leaves a wake
  for (int i = 0; i < u_pushes; i++) vel.y += u_dt * bump(p, u_push[i]);
  // the slightest diffusion keeps grid sized noise from building up
  vec2 h = here.rb + u_dt * vel + u_soften * lap;
  // the banks soak waves up instead of bouncing them back
  float bank = min(min(p.x, u_size.x - p.x), min(p.y, u_size.y - p.y));
  float soak = mix(0.94, 1.0, smoothstep(0.0, 36.0, bank));
  h *= soak;
  vel *= soak;
  for (int i = 0; i < u_drops; i++) h.x += bump(p, u_drop[i]);
  for (int i = 0; i < u_splashes; i++) h.y += bump(p, u_splash[i]);
  o = vec4(clamp(h.x, -4.0, 4.0), vel.x, clamp(h.y, -6.0, 6.0), vel.y);
}`,v=`${p}${x}
in vec2 v_uv;
uniform vec2 u_size;
uniform float u_time;
uniform float u_freq;
out vec4 o;
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  float ca = cos(0.7), sa = sin(0.7);
  mat2 M = mat2(ca * 1.06, -sa / 1.06, sa * 1.06, ca / 1.06) * u_freq;
  vec2 q = M * p;
  float t = u_time;
  vec3 g;
  float swell = simplex(vec3(q + vec2(t * 0.05, t * 0.03), t * 0.3), g);
  vec2 slope = g.xy;
  swell += 0.42 * simplex(vec3(q * 1.97 + vec2(-t * 0.045, t * 0.07) + 11.3, t * 0.42), g);
  slope += 0.42 * 1.97 * g.xy;
  swell += 0.15 * simplex(vec3(q * 4.1 + vec2(t * 0.09, -t * 0.06) - 7.1, t * 0.6), g);
  slope += 0.15 * 4.1 * g.xy;
  o = vec4(swell, transpose(M) * slope, 0.0);
}`,b=`${p}
in vec2 v_uv;
uniform sampler2D u_state;
uniform sampler2D u_swell;
uniform vec2 u_size;
// x: how much of the field shows in the height, y: how much it bends the light
uniform vec2 u_fine;
uniform vec2 u_broad;
out vec4 o;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  ivec2 hi = textureSize(u_state, 0) - 1;
  vec2 texel = u_size / vec2(textureSize(u_state, 0));
  vec4 h = texelFetch(u_state, c, 0);
  vec4 r = texelFetch(u_state, clamp(c + ivec2(1, 0), ivec2(0), hi), 0);
  vec4 l = texelFetch(u_state, clamp(c - ivec2(1, 0), ivec2(0), hi), 0);
  vec4 up = texelFetch(u_state, clamp(c + ivec2(0, 1), ivec2(0), hi), 0);
  vec4 dn = texelFetch(u_state, clamp(c - ivec2(0, 1), ivec2(0), hi), 0);
  vec2 fine = vec2(r.r - l.r, dn.r - up.r) / (2.0 * texel);
  vec2 broad = vec2(r.b - l.b, dn.b - up.b) / (2.0 * texel);
  // steep swells bend the light less than a straight line would say, so wakes stay soft
  broad /= 1.0 + length(broad) * 1.5;
  vec4 curve = (r + l + up + dn - 4.0 * h) / (texel.x * texel.y);

  vec4 sw = texture(u_swell, v_uv);
  o = vec4(
    sw.r + h.r * u_fine.x + h.b * u_broad.x,
    sw.gb + fine * u_fine.x * u_fine.y + broad * u_broad.x * u_broad.y,
    curve.r * u_fine.x + curve.b * u_broad.x
  );
}`,y=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 a_pos;
uniform sampler2D u_surface;
uniform vec2 u_size;
uniform float u_depth;
out vec2 v_from;
out vec2 v_to;
void main() {
  vec4 s = texture(u_surface, vec2(a_pos.x / u_size.x, 1.0 - a_pos.y / u_size.y));
  vec2 to = a_pos + u_depth * s.yz;
  v_from = a_pos;
  v_to = to;
  gl_Position = vec4(to.x / u_size.x * 2.0 - 1.0, 1.0 - to.y / u_size.y * 2.0, 0.0, 1.0);
}`,w=`${p}
in vec2 v_from;
in vec2 v_to;
out vec4 o;
void main() {
  float before = abs(determinant(mat2(dFdx(v_from), dFdy(v_from))));
  float after = abs(determinant(mat2(dFdx(v_to), dFdy(v_to))));
  float k = min(before / max(after, 1e-6), 30.0);
  o = vec4(k, k, k, 1.0);
}`,k=`${p}
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_step;
out vec4 o;
void main() {
  vec4 s = texture(u_tex, v_uv) * 0.2270270270;
  s += (texture(u_tex, v_uv + u_step * 1.3846153846) + texture(u_tex, v_uv - u_step * 1.3846153846)) * 0.3162162162;
  s += (texture(u_tex, v_uv + u_step * 3.2307692308) + texture(u_tex, v_uv - u_step * 3.2307692308)) * 0.0702702703;
  o = s;
}`,M=`${p}${x}
in vec2 v_uv;
uniform vec2 u_size;
uniform float u_unit;
uniform float u_pixel;
// x, y in pond px, long axis angle, seed; then half length, half width, height in px, kind
uniform vec4 u_stone[${d.length}];
uniform vec4 u_stoneSize[${d.length}];
// 0: colour and how much sun reaches it (a, scaled by 1/1.5); 1: the bed's height
uniform int u_pass;
uniform float u_heightScale;
out vec4 o;
const int N = ${d.length};
// the sun is up to the left: shadows fall down and right, 0.8px sideways for every px they drop
const vec2 TO_SUN = vec2(-0.7914, -0.6115);
const float SLANT = 0.8;
const vec3 SUN = vec3(-0.4943, -0.3819, 0.7809);

vec3 cells(vec2 x) {
  vec2 n = floor(x), f = fract(x);
  float d1 = 8.0, d2 = 8.0;
  vec2 id = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 r = g + hash22(n + g) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = n + g; } else if (d < d2) d2 = d;
  }
  return vec3(sqrt(d1), sqrt(d2), hash12(id * 7.13));
}

vec2 local(vec2 p, int i) {
  vec2 d = p - u_stone[i].xy;
  float a = u_stone[i].z;
  return vec2(cos(a) * d.x + sin(a) * d.y, -sin(a) * d.x + cos(a) * d.y) / u_stoneSize[i].xy;
}
float reach(int i) { return max(u_stoneSize[i].x, u_stoneSize[i].y) * 1.3; }

// 0 at the middle, 1 on the outline, which wanders like a worn river stone's
float rim(vec2 q, float seed) {
  float t = atan(q.y, q.x + 1e-6);
  float w = 1.0 + 0.05 * cos(t + seed * 41.0) + 0.07 * cos(2.0 * t + seed * 73.0) + 0.045 * cos(3.0 * t + seed * 29.0)
    + 0.025 * cos(4.0 * t + seed * 97.0) + 0.012 * cos(6.0 * t + seed * 53.0);
  return length(q) / w;
}

// a worn dome, its crown pushed a little off centre
float dome(vec2 p, int i, out float rho) {
  vec2 q = local(p, i);
  float seed = u_stone[i].w;
  rho = rim(q, seed);
  if (rho >= 1.0) return 0.0;
  vec2 tilt = vec2(cos(seed * 61.0), sin(seed * 61.0)) * 0.2;
  return u_stoneSize[i].z * pow(1.0 - rho * rho, 0.7) * (1.0 + dot(q, tilt));
}

float height(vec2 p, int skip) {
  float h = 0.0, rho;
  for (int i = 0; i < N; i++) {
    if (i == skip || distance(p, u_stone[i].xy) > reach(i)) continue;
    h = max(h, dome(p, i, rho));
  }
  return h;
}

// how much sun gets past the stones to a point at height h0; the waves scatter it, so the shadows are soft
float sunlit(vec2 p, float h0, int skip) {
  float blocked = -1.0;
  for (int k = 1; k <= 20; k++) {
    float d = float(k) * 1.4 * u_unit;
    blocked = max(blocked, (height(p + TO_SUN * d, skip) - h0 - d / SLANT) / d);
  }
  return 1.0 - smoothstep(-0.4, 0.4, blocked);
}

// the sand darkens toward the foot of each stone
float tuck(vec2 p) {
  float ao = 1.0, rho;
  for (int i = 0; i < N; i++) {
    if (distance(p, u_stone[i].xy) > reach(i) + 30.0 * u_unit) continue;
    dome(p, i, rho);
    float gap = max(rho - 1.0, 0.0) * (u_stoneSize[i].x + u_stoneSize[i].y) * 0.5;
    ao *= 1.0 - 0.35 * exp(-gap / (0.5 * u_stoneSize[i].z + u_unit));
  }
  return ao;
}

// the stone's own surface: broad lumps and shallow dents so the light doesn't slide off it like plastic
float lumpy(vec2 p, int i) {
  vec2 sp = p / u_unit + u_stone[i].w * 97.0;
  float rho;
  return dome(p, i, rho) * (1.0 + 0.05 * simplex(vec3(sp * 0.04, 1.7)) + 0.01 * simplex(vec3(sp * 0.13, 5.3)));
}

vec3 stoneColour(vec2 p, vec3 n, int i, vec3 sand) {
  float seed = u_stone[i].w, kind = u_stoneSize[i].w;
  vec2 sp = p / u_unit + seed * 97.0;
  // river stones as they look through green water: grey, warm, dark
  vec3 c = kind < 0.5 ? vec3(0.42, 0.46, 0.44) : kind < 1.5 ? vec3(0.54, 0.52, 0.39) : vec3(0.26, 0.3, 0.29);
  float patches = simplex(vec3(sp * 0.035, seed * 5.0)) * 0.6 + simplex(vec3(sp * 0.08, seed * 9.0)) * 0.3 + simplex(vec3(sp * 0.2, seed * 3.0)) * 0.12;
  float tint = simplex(vec3(sp * 0.05, seed * 13.0));
  c *= (1.0 + 0.16 * patches) * vec3(1.0 + 0.05 * tint, 1.0, 1.0 - 0.05 * tint);
  if (kind > 0.5 && kind < 1.5) {
    c = mix(c, vec3(0.4, 0.35, 0.24), smoothstep(0.2, 0.7, simplex(vec3(sp * 0.06, seed * 17.0))) * 0.35);
  } else {
    float vein = abs(simplex(vec3(sp * vec2(0.03, 0.012), seed * 31.0)));
    c = mix(c, vec3(0.58, 0.62, 0.58), (1.0 - smoothstep(0.02, 0.06, vein)) * 0.25);
  }
  c *= 0.96 + 0.08 * vnoise(p * 1.3);
  vec3 g = cells(p / 1.6 + seed * 131.0);
  c *= 1.0 - 0.2 * step(0.93, g.z) * smoothstep(0.35, 0.05, g.x);
  // a film of algae and a dusting of silt on the tops
  float film = smoothstep(0.0, 0.7, simplex(vec3(sp * 0.045, seed * 23.0))) * smoothstep(0.5, 0.9, n.z);
  c = mix(c, vec3(0.3, 0.36, 0.22), film * 0.2);
  float silt = smoothstep(0.85, 0.98, n.z) * smoothstep(0.35, 0.8, vnoise(sp * 0.09 + 3.0) * 0.7 + vnoise(p * 0.8) * 0.3);
  return mix(c, sand, silt * 0.25);
}

void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  int top = -1;
  float topRho = 2.0, topH = 0.0;
  bool near = false;
  for (int i = 0; i < N; i++) {
    float d = distance(p, u_stone[i].xy);
    if (d > reach(i) + 32.0 * u_unit) continue;
    near = true;
    if (d > reach(i)) continue;
    float rho;
    float h = dome(p, i, rho);
    if (rho < 1.05 && (top < 0 || h > topH)) { top = i; topRho = rho; topH = h; }
  }
  if (u_pass == 1) {
    o = vec4(topH / u_heightScale, 0.0, 0.0, 1.0);
    return;
  }

  // sand: broad silty patches, blotches, pebbles and single grains, all kept quiet
  float broad = simplex(vec3(p * 0.0032, 1.3)) * 0.6 + simplex(vec3(p * 0.0075, 7.7)) * 0.3 + simplex(vec3(p * 0.02, 2.2)) * 0.15;
  float blot = simplex(vec3(p * 0.06, 4.4)) * 0.5 + simplex(vec3(p * 0.13, 8.1)) * 0.3;
  vec3 v = cells(p / 3.2);
  float pebble = mix(1.0, 0.95 + 0.1 * v.z, smoothstep(0.02, 0.25, v.y - v.x));
  float grit = vnoise(p * 2.3) * 0.6 + hash12(gl_FragCoord.xy) * 0.4;
  vec3 c = mix(vec3(0.29, 0.39, 0.33), vec3(0.47, 0.56, 0.46), smoothstep(-0.55, 0.55, broad));
  // soft ripple marks the slow water leaves in fine sand
  float marks = sin(dot(p / u_unit, vec2(0.34, 0.2)) + simplex(vec3(p / u_unit * 0.02, 5.0)) * 3.0);
  c *= 1.0 + 0.035 * marks;
  c *= (0.93 + 0.1 * blot) * pebble * (0.92 + 0.16 * grit);
  vec3 grain = cells(p / 1.0 + 57.0);
  float grains = mix(0.82, 1.12, smoothstep(0.05, 0.95, grain.z)) * mix(0.72, 1.0, smoothstep(0.0, 0.3, grain.y - grain.x));
  grains = mix(grains, 1.35, step(0.94, grain.z) * 0.5);
  c *= mix(1.0, grains, 0.3);

  vec3 col = c;
  float sun = 1.0;
  if (near) {
    col *= tuck(p);
    sun = sunlit(p, 0.0, -1);
  }
  if (top >= 0) {
    float e = 0.5;
    vec2 g = vec2(lumpy(p + vec2(e, 0.0), top) - lumpy(p - vec2(e, 0.0), top), lumpy(p + vec2(0.0, e), top) - lumpy(p - vec2(0.0, e), top)) / (2.0 * e);
    g /= max(1.0, length(g) / 3.0);
    vec3 n = normalize(vec3(-g, 1.0));
    float lambert = mix(max(dot(n, SUN), 0.0) / SUN.z, n.z, 0.2);
    float stoneSun = lambert * sunlit(p, topH, top);
    float ao = mix(0.6, 1.0, smoothstep(1.0, 0.5, topRho));
    vec3 stone = stoneColour(p, n, top, c) * ao;
    // a slightly ragged foot, so it sits down in the sand
    float lip = (vnoise(p * 0.5 / u_unit + u_stone[top].w * 9.0) - 0.5) * 1.6 * u_unit;
    float edge = (topRho - 1.0) * (u_stoneSize[top].x + u_stoneSize[top].y) * 0.5 + lip;
    float cover = 1.0 - smoothstep(-0.75 * u_pixel, 0.75 * u_pixel, edge);
    col = mix(col, stone, cover);
    sun = mix(sun, stoneSun, cover);
  }
  o = vec4(col, clamp(sun / 1.5, 0.0, 1.0));
}`,j=`#version 300 es
precision highp float;
in vec2 a_pos;
in vec3 a_blade;
uniform vec2 u_size;
out vec3 v_blade;
void main() {
  v_blade = a_blade;
  gl_Position = vec4(a_pos.x / u_size.x * 2.0 - 1.0, 1.0 - a_pos.y / u_size.y * 2.0, 0.0, 1.0);
}`,T=`${p}${x}
in vec3 v_blade;
out vec4 o;
void main() {
  float t = v_blade.x, side = v_blade.y;
  float kind = floor(v_blade.z), seed = fract(v_blade.z);
  vec3 c;
  float a;
  if (kind < 0.5) {
    // Vallisneria: a long ribbon, deep green at the root to a sunnier green, a paler midrib, fine veins
    c = mix(vec3(0.06, 0.16, 0.08), vec3(0.24, 0.36, 0.13), smoothstep(0.05, 1.0, t));
    c *= 0.85 + 0.3 * hash12(vec2(seed * 91.0, 3.7));
    c = mix(c, c * 1.4, exp(-pow(side / 0.2, 2.0)) * 0.35);
    c *= 0.92 + 0.08 * sin(side * 14.0 + seed * 20.0);
    a = (1.0 - smoothstep(0.7, 1.0, abs(side))) * mix(0.97, 0.8, t);
  } else if (kind < 1.5) {
    // an Elodea leaf: a small pointed oval, bright and a little see-through, its midrib paler
    float w = pow(max(sin(3.14159 * clamp(t, 0.0, 1.0)), 0.0), 0.75) * (1.0 - 0.25 * t);
    float d = abs(side) - w;
    float aa = fwidth(side) * 1.2;
    a = (1.0 - smoothstep(-aa, aa, d)) * 0.92;
    c = mix(vec3(0.12, 0.27, 0.08), vec3(0.3, 0.48, 0.13), smoothstep(0.0, 1.0, t) * (0.7 + 0.3 * hash12(vec2(seed * 53.0, 1.3))));
    c = mix(c, c * 1.35, exp(-pow(side / 0.18, 2.0)) * 0.5);
  } else {
    // the stem
    c = mix(vec3(0.08, 0.17, 0.07), vec3(0.2, 0.32, 0.12), t);
    a = 1.0 - smoothstep(0.55, 1.0, abs(side));
  }
  o = vec4(c * a, a);
}`,_=`#version 300 es
precision highp float;
in vec2 a_pos;
in vec2 a_local;
in vec2 a_tan;
in vec4 a_look;
in vec4 a_move;
uniform vec2 u_size;
uniform vec2 u_offset;
out vec2 v_local;
out vec2 v_tan;
out vec4 v_look;
out vec4 v_move;
out vec2 v_p;
void main() {
  // the shadow pass moves each body down and right by how high it swims
  vec2 p = a_pos + u_offset * a_look.w;
  v_local = a_local;
  v_tan = a_tan;
  v_look = a_look;
  v_move = a_move;
  v_p = p;
  gl_Position = vec4(p.x / u_size.x * 2.0 - 1.0, 1.0 - p.y / u_size.y * 2.0, 0.0, 1.0);
}`,N=`
in vec2 v_local;
in vec2 v_tan;
in vec4 v_look;
in vec4 v_move;
in vec2 v_p;
const float PI = 3.14159265;

// Half the body's width: a broad, rounded head, a slimmer neck, the trunk, the hips, then a long tapering tail.
float bodyHW(float u) {
  if (u < 0.0) return 0.0;
  float w = 0.084 * sqrt(max(0.0, 1.0 - pow(max(0.1 - u, 0.0) / 0.1, 2.0)));
  w = mix(w, 0.052, smoothstep(0.11, 0.2, u));
  w = mix(w, 0.064, smoothstep(0.2, 0.36, u));
  w = mix(w, 0.05, smoothstep(0.38, 0.56, u));
  return w * pow(1.0 - clamp((u - 0.56) / 0.42, 0.0, 1.0), 0.85);
}

// The tail fin seen from above: a thin veil round the tail and past its tip, its edge rippling as it sweeps.
float finHW(float u, float beat) {
  float veil = 0.03 * smoothstep(0.46, 0.68, u) * (1.0 + 0.16 * sin(u * 34.0 - beat * 1.4));
  if (u < 0.96) return bodyHW(u) + veil;
  float tip = sqrt(max(0.0, 1.0 - pow((u - 0.96) / 0.07, 2.0)));
  return (bodyHW(0.96) + veil) * tip;
}

float capsule(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
// a direction at angle a from the tailward axis, swung out to side sg
vec2 out2(float a, float sg) { return vec2(cos(a), sg * sin(a)); }

// One leg on side sg, as a distance (negative inside). Walking, the legs step in diagonal pairs: front left
// with hind right. Swimming, they fold back flat along the flanks. toes: how far out along the leg.
float leg(vec2 q, bool front, float sg, float walk, float fold, out float toes) {
  float u0 = front ? 0.27 : 0.5;
  vec2 hip = vec2(u0, sg * bodyHW(u0) * 0.72);
  float stride = sin(walk + (front ? 0.0 : PI) + (sg > 0.0 ? 0.0 : PI));
  float a1 = front ? 1.85 + 0.42 * stride : 1.15 + 0.42 * stride;
  float a2 = front ? a1 + 0.6 : a1 - 0.55;
  a1 = mix(a1, front ? 0.42 : 0.28, fold);
  a2 = mix(a2, front ? 0.3 : 0.18, fold);
  float l1 = front ? 0.052 : 0.058;
  float l2 = front ? 0.044 : 0.048;
  vec2 knee = hip + out2(a1, sg) * l1;
  vec2 wrist = knee + out2(a2, sg) * l2;
  float d = smin(capsule(q, hip, knee, 0.017, 0.0125), capsule(q, knee, wrist, 0.0125, 0.0095), 0.007);
  // four fingers in front, five toes behind, splayed, each with a soft round tip
  float n = front ? 4.0 : 5.0;
  float spread = (front ? 1.2 : 1.45) * (1.0 - 0.5 * fold);
  float digits = 1e3;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= n) break;
    float k = float(i) / (n - 1.0) - 0.5;
    vec2 tip = wrist + out2(a2 + k * spread, sg) * (0.019 + 0.006 * (1.0 - abs(k) * 2.0));
    digits = min(digits, capsule(q, wrist, tip, 0.0055, 0.006));
  }
  toes = smoothstep(0.004, -0.004, distance(q, wrist) - 0.006) + step(digits, d);
  return smin(d, digits, 0.004);
}

float legs(vec2 q, float sg, float walk, float fold, out float toes) {
  float t1, t2;
  float a = leg(q, true, sg, walk, fold, t1);
  float b = leg(q, false, sg, walk, fold, t2);
  toes = a < b ? t1 : t2;
  return min(a, b);
}

// The gills: three feathery stalks a side, from just behind the head, curving back toward the tail and fringed
// with fine filaments. They breathe slowly, flare a little at rest and sweep back for a dart.
// x: cover, y: how far along the stalk, z: 1 on the stalk itself, 0 out in the fringe
vec3 gills(vec2 q, float sg, float breath, float fold, float rest, float L, float aa) {
  vec3 best = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float ru = 0.15 + 0.02 * fk;
    vec2 root = vec2(ru, sg * bodyHW(ru) * 0.86);
    float a = 2.05 - 0.62 * fk + 0.07 * sin(breath + fk * 0.9) + 0.08 * rest;
    a *= 1.0 - 0.5 * fold;
    float len = (fk == 1.0 ? 0.13 : fk == 0.0 ? 0.11 : 0.115) * (1.0 + 0.04 * sin(breath * 0.5 + fk));
    vec2 d = out2(a, sg);
    vec2 bend = (vec2(1.0, 0.0) - d * d.x) * 0.3;
    // the nearest point on the curved stalk: start from the chord, then two Newton steps
    float t = clamp(dot(q - root, d) / len, 0.0, 1.0);
    for (int it = 0; it < 2; it++) {
      vec2 P = root + len * (d * t + bend * t * t);
      vec2 T = len * (d + 2.0 * bend * t);
      t = clamp(t + dot(q - P, T) / dot(T, T), 0.0, 1.0);
    }
    vec2 P = root + len * (d * t + bend * t * t);
    vec2 T = normalize(d + 2.0 * bend * t);
    vec2 off = q - P;
    float across = abs(T.x * off.y - T.y * off.x);
    float dist = length(off);
    float stalkW = mix(0.0065, 0.003, t);
    float stalk = 1.0 - smoothstep(stalkW - aa, stalkW + aa, dist);
    // the fringe is fullest in the middle and ends in a fluffy tuft
    float env = 0.017 * smoothstep(0.0, 0.35, t) * (1.0 - 0.25 * smoothstep(0.8, 1.0, t)) + 0.004;
    env *= 0.9 + 0.2 * sin(t * 23.0 + fk * 4.0 + breath * 0.7);
    // filaments run from the stalk out and toward the tip
    float gap = max(0.009, 3.2 * aa);
    float phase = (t * len - across * 0.85) / gap;
    float wobble = 0.08 * sin(phase * 1.7 + breath);
    float f = abs(fract(phase + wobble) - 0.5) * gap * 0.75;
    float hair = 1.0 - smoothstep(0.5 * aa, 1.5 * aa, f);
    float fringe = (0.18 + 0.8 * hair) * (1.0 - smoothstep(env * 0.7, env + aa, dist));
    fringe *= smoothstep(0.0, 0.08, t);
    float cover = max(stalk, fringe);
    if (cover > best.x) best = vec3(cover, t, stalk);
  }
  return best;
}

vec4 over(vec4 top, vec4 under) { return top + under * (1.0 - top.a); }
`,A=`${p}${x}${N}
uniform sampler2D u_caustic;
uniform vec2 u_size;
uniform vec3 u_ambient;
uniform vec3 u_sun;
uniform float u_bodyLight;
uniform float u_pixel;
uniform float u_time;
out vec4 o;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

// The four colours axolotls come in here: leucistic, golden albino, wild type and copper.
struct Look {
  vec3 skin;
  vec3 gill;
  vec3 gillTip;
  vec3 eye;
  vec3 ring;
  float sparkle;
  float gloss;
};

Look look(int morph, vec2 q, float back, float seed) {
  float u = q.x;
  Look k;
  float body = smoothstep(0.08, 0.25, u);
  if (morph == 1) {
    // golden albino: warm gold, with iridescent flecks that catch the light
    k.skin = mix(lin(vec3(0.96, 0.56, 0.22)), lin(vec3(1.0, 0.8, 0.42)), back);
    k.skin = mix(k.skin, lin(vec3(1.0, 0.8, 0.62)), (1.0 - body) * 0.35);
    k.gill = lin(vec3(0.95, 0.42, 0.36));
    k.gillTip = lin(vec3(1.0, 0.72, 0.6));
    k.eye = lin(vec3(0.78, 0.36, 0.4));
    k.ring = lin(vec3(0.96, 0.72, 0.68));
    k.sparkle = smoothstep(0.82, 0.9, vnoise(q * vec2(46.0, 110.0) + seed * 13.0));
    k.gloss = 1.0;
  } else if (morph == 2) {
    // wild type: dark olive, mottled, a scatter of gold
    vec3 base = mix(lin(vec3(0.3, 0.31, 0.2)), lin(vec3(0.46, 0.45, 0.29)), back);
    float mottle = vnoise(q * vec2(9.0, 20.0) + seed * 7.0) * 0.7 + vnoise(q * vec2(20.0, 44.0) + seed * 3.0) * 0.3;
    k.skin = mix(base, lin(vec3(0.13, 0.14, 0.09)), smoothstep(0.48, 0.66, mottle) * 0.85);
    float flecks = smoothstep(0.84, 0.9, vnoise(q * vec2(50.0, 120.0) + seed * 29.0));
    k.skin = mix(k.skin, lin(vec3(0.78, 0.68, 0.36)), flecks * 0.55);
    k.gill = lin(vec3(0.38, 0.22, 0.32));
    k.gillTip = lin(vec3(0.62, 0.44, 0.56));
    k.eye = lin(vec3(0.03, 0.03, 0.03));
    k.ring = lin(vec3(0.82, 0.66, 0.3));
    k.sparkle = flecks * 0.4;
    k.gloss = 0.8;
  } else if (morph == 3) {
    // copper: light pinkish brown with darker copper spots
    k.skin = mix(lin(vec3(0.78, 0.54, 0.42)), lin(vec3(0.95, 0.76, 0.63)), back);
    float spots = vnoise(q * vec2(16.0, 36.0) + seed * 11.0) * 0.75 + vnoise(q * vec2(34.0, 76.0) + seed * 5.0) * 0.25;
    k.skin = mix(k.skin, lin(vec3(0.5, 0.26, 0.16)), smoothstep(0.58, 0.68, spots) * body * 0.85);
    k.gill = lin(vec3(0.84, 0.28, 0.3));
    k.gillTip = lin(vec3(0.98, 0.6, 0.58));
    k.eye = lin(vec3(0.5, 0.1, 0.1));
    k.ring = lin(vec3(0.8, 0.45, 0.4));
    k.sparkle = 0.0;
    k.gloss = 0.9;
  } else {
    // leucistic: pinkish white, the blood showing through at the head, a few dark freckles, deep red gills
    k.skin = mix(lin(vec3(0.96, 0.66, 0.7)), lin(vec3(1.0, 0.84, 0.85)), back);
    k.skin = mix(k.skin, lin(vec3(1.0, 0.7, 0.76)), (1.0 - body) * 0.35);
    float freckles = smoothstep(0.9, 0.93, vnoise(q * vec2(30.0, 64.0) + seed * 31.0)) * smoothstep(0.05, 0.3, u) * (1.0 - smoothstep(0.7, 0.9, u));
    k.skin = mix(k.skin, lin(vec3(0.34, 0.3, 0.36)), freckles * 0.6);
    k.gill = lin(vec3(0.78, 0.12, 0.24));
    k.gillTip = lin(vec3(0.98, 0.42, 0.52));
    k.eye = lin(vec3(0.03, 0.025, 0.03));
    k.ring = lin(vec3(0.2, 0.16, 0.18));
    k.sparkle = 0.0;
    k.gloss = 1.0;
  }
  return k;
}

void main() {
  float u = v_local.x, s = v_local.y;
  int morph = int(floor(v_look.x));
  float seed = fract(v_look.x);
  float L = v_look.y, beat = v_look.z;
  float fold = v_move.x, walk = v_move.y, breath = v_move.z, rest = v_move.w;
  float aa = (0.6 + 0.6 * u_pixel) / L;
  vec2 q = vec2(u, s);
  float sg = s >= 0.0 ? 1.0 : -1.0;
  vec2 lat = vec2(-v_tan.y, v_tan.x);

  // sunlight on the body follows the caustics around it, softened because it swims above the bed
  vec2 cuv = vec2(v_p.x / u_size.x, 1.0 - v_p.y / u_size.y);
  vec2 px = 2.5 / u_size;
  float C = texture(u_caustic, cuv).r * 0.4 + (texture(u_caustic, cuv + vec2(px.x, 0.0)).r + texture(u_caustic, cuv - vec2(px.x, 0.0)).r
    + texture(u_caustic, cuv + vec2(0.0, px.y)).r + texture(u_caustic, cuv - vec2(0.0, px.y)).r) * 0.15;
  vec3 sun = u_sun * u_bodyLight * mix(0.55, 1.35, clamp(C * 0.45, 0.0, 1.0));
  vec3 lit = u_ambient * 1.25 + sun;

  float hw = bodyHW(u);
  float nx = clamp(s / max(hw, 1e-4), -1.0, 1.0);
  // the head is broad and flat, the body rounder
  float nz = sqrt(max(0.0, 1.0 - nx * nx * mix(0.75, 1.0, smoothstep(0.08, 0.22, u))));
  Look k = look(morph, q, smoothstep(0.0, 0.85, nz), seed);
  vec4 acc = vec4(0.0);

  // the tail fin, a pale veil
  float fw = finHW(u, beat);
  float fin = (1.0 - smoothstep(fw - aa, fw + aa, abs(s))) * step(0.45, u) * (1.0 - smoothstep(1.02, 1.03, u));
  if (fin > 0.0) {
    float edge = smoothstep(fw * 0.5, fw, abs(s));
    float a = fin * mix(0.62, 0.3, edge) * mix(1.0, 0.7, smoothstep(0.85, 1.02, u));
    vec3 c = mix(k.skin, lin(vec3(0.96, 0.94, 0.9)), 0.35) * lit * 1.05;
    acc = over(vec4(c * a, a), acc);
  }

  // the legs, under the body's edge
  if (u > 0.15 && u < 0.66) {
    float toes;
    float d = legs(q, sg, walk, fold, toes);
    float cover = 1.0 - smoothstep(-aa, aa, d);
    if (cover > 0.0) {
      float round_ = sqrt(clamp(-d / 0.01, 0.0, 1.0));
      vec3 c = mix(k.skin, k.skin * 1.08 + 0.02, toes * 0.6);
      c *= lit * mix(0.62, 1.0, round_);
      c += k.skin * sun * 0.1 * (1.0 - round_);
      acc = over(vec4(c * cover, cover), acc);
    }
  }

  // the body and head; the little eyes bulge just past the outline
  vec2 eyeC = vec2(0.07, sg * 0.067);
  float eyeD = length(q - eyeC) - 0.0115;
  float bodyD = min(max(abs(s) - hw, -u), eyeD);
  float body = (1.0 - smoothstep(-aa, aa, bodyD)) * (1.0 - smoothstep(0.97, 1.0, u));
  if (body > 0.0) {
    float snout = 1.0 - smoothstep(0.0, 0.12, u);
    float tailward = smoothstep(0.5, 1.0, u);
    vec3 N = normalize(vec3(lat * nx * 0.9 + v_tan * (snout * 0.7 - tailward * 0.15) * nz, nz + 0.15));
    vec3 Ld = normalize(vec3(-0.42, -0.52, 0.74));
    vec3 Hv = normalize(Ld + vec3(0.0, 0.0, 1.0));
    float dif = max(dot(N, Ld), 0.0);
    vec3 col = k.skin * (u_ambient * 1.25 + sun * (0.32 + 0.68 * dif));
    // soft skin: the flanks fall into shade but light glows through the thin edges
    col *= mix(0.68, 1.0, smoothstep(0.0, 0.55, nz));
    col += k.skin * sun * 0.2 * pow(1.0 - nz, 2.0);
    // wet skin: a broad sheen and a small sharp highlight
    col += mix(k.skin, vec3(1.0), 0.5) * sun * pow(max(dot(N, Hv), 0.0), 6.0) * 0.14 * k.gloss;
    col += vec3(1.0, 0.95, 0.88) * pow(max(dot(N, Hv), 0.0), 48.0) * 0.32 * u_bodyLight * k.gloss;
    // iridescent flecks glint as it moves
    float glint = k.sparkle * (0.5 + 0.5 * sin(u * 90.0 + s * 140.0 + u_time * 2.0 + seed * 20.0));
    col += lin(vec3(1.0, 0.92, 0.7)) * glint * sun * 0.5;

    // the fin's low crest along the back, from the shoulders to the tail
    float crest = exp(-pow(s / max(0.0055, 1.2 * aa), 2.0)) * smoothstep(0.28, 0.42, u) * (1.0 - smoothstep(0.55, 0.62, u));
    col = mix(col, col * 1.12 + k.skin * sun * 0.06, crest * 0.6);
    // a faint groove down each side of the trunk
    float grooves = sin(u * 150.0) * 0.5 + 0.5;
    col *= 1.0 - 0.06 * grooves * smoothstep(0.24, 0.3, u) * (1.0 - smoothstep(0.48, 0.54, u)) * smoothstep(0.35, 0.8, abs(nx));

    // the smile: a soft crease just inside the front of the snout
    float inside = -max(abs(s) - hw, -u);
    float front = (1.0 - smoothstep(0.05, 0.085, u));
    col *= 1.0 - exp(-pow((inside - 0.008) / 0.0028, 2.0)) * front * 0.28;
    // two tiny nostrils
    float nostril = 1.0 - smoothstep(0.0, 1.0, length((q - vec2(0.022, sg * 0.026)) / vec2(0.0055, 0.0045)));
    col *= 1.0 - nostril * 0.4;

    // beady eyes: a ring, a dark pupil, a wet highlight
    float eye = 1.0 - smoothstep(-aa, aa, eyeD);
    float pupil = 1.0 - smoothstep(-aa, aa, length(q - eyeC - vec2(0.0, sg * 0.002)) - 0.0078);
    vec3 eyeCol = mix(k.ring, k.eye, pupil) * lit;
    col = mix(col, eyeCol, eye);
    float shine = 1.0 - smoothstep(0.0, 0.0035, length(q - eyeC - vec2(-0.003, -sg * 0.002)));
    col += vec3(0.6, 0.58, 0.55) * shine * eye * u_bodyLight;

    acc = over(vec4(col * body, body), acc);
  }

  // the gills, on top
  if (u > 0.08 && u < 0.4) {
    vec3 g = gills(q, sg, breath, fold, rest, L, aa);
    if (g.x > 0.0) {
      vec3 c = mix(mix(k.gill, k.gillTip, smoothstep(0.2, 1.0, g.y)), k.gill * 0.8, g.z);
      c *= lit * 1.1;
      c += k.gillTip * sun * 0.12;
      float a = g.x * mix(0.92, 0.78, g.y);
      acc = over(vec4(c * a, a), acc);
    }
  }
  o = acc;
}`,E=`${p}${N}
out vec4 o;
void main() {
  float u = v_local.x, s = v_local.y;
  float L = v_look.y;
  float fold = v_move.x, walk = v_move.y, breath = v_move.z, rest = v_move.w;
  float aa = 1.4 / L;
  vec2 q = vec2(u, s);
  float sg = s >= 0.0 ? 1.0 : -1.0;
  float a = (1.0 - smoothstep(-aa, aa, max(abs(s) - bodyHW(u), -u))) * (1.0 - smoothstep(0.95, 1.0, u));
  float fw = finHW(u, v_look.z);
  a = max(a, (1.0 - smoothstep(fw - aa, fw + aa, abs(s))) * step(0.45, u) * 0.4);
  if (u > 0.15 && u < 0.66) {
    float toes;
    a = max(a, 1.0 - smoothstep(-aa, aa, legs(q, sg, walk, fold, toes)));
  }
  if (u > 0.08 && u < 0.4) a = max(a, gills(q, sg, breath, fold, rest, L, aa).x * 0.55);
  o = vec4(a, 0.0, 0.0, a);
}`,R=`${p}${x}
in vec2 v_uv;
uniform sampler2D u_surface;
uniform vec2 u_size;
uniform float u_unit;
uniform float u_time;
uniform float u_pixel;
uniform float u_drift;
uniform vec3 u_ambient;
uniform vec3 u_sun;
// x, y in pond px, radius in px, turn; then kind (0 pad, 1 lily, 2 hyacinth), seed, tint
uniform vec4 u_float[${f.length}];
uniform vec4 u_floatLook[${f.length}];
out vec4 o;
const int N = ${f.length};
const float PI = 3.14159265;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec4 over(vec4 top, vec4 under) { return top + under * (1.0 - top.a); }
vec2 turn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x + s * v.y, -s * v.x + c * v.y); }
vec2 uvOf(vec2 p) { return vec2(p.x / u_size.x, 1.0 - p.y / u_size.y); }
float cover(float d, float aa) { return 1.0 - smoothstep(-aa, aa, d); }

const vec3 LIGHT = vec3(-0.42, -0.52, 0.74);
// sunlight on a floating leaf, tilted by the waves under it: a soft sheen and a waxy highlight
vec3 shine(vec3 base, vec3 n, float wax) {
  vec3 H = normalize(normalize(LIGHT) + vec3(0.0, 0.0, 1.0));
  float dif = max(dot(n, normalize(LIGHT)), 0.0);
  vec3 c = base * (u_ambient * 2.0 + u_sun * (0.24 + 0.36 * dif));
  return c + u_sun * (pow(max(dot(n, H), 0.0), 22.0) * 0.22 * wax + pow(max(dot(n, H), 0.0), 4.0) * 0.03);
}

// A lily pad: round, a slit to the middle, veins running out, a rim of its red underside turned up, a bead or two
// of water. q in pad radii, aa likewise.
vec4 pad(vec2 q, vec2 tilt, float seed, float aa) {
  float rho = length(q);
  float th = atan(q.y, q.x);
  float edge = 1.0 + 0.025 * sin(th * 3.0 + seed * 20.0) + 0.015 * sin(th * 7.0 + seed * 9.0);
  float half_ = 0.1 + 0.08 * rho;
  float d = max(rho - edge, -(abs(th) - half_) * rho);
  float a = cover(d, aa);
  if (a <= 0.0) return vec4(0.0);
  vec2 sp = q * 4.0 + seed * 31.0;
  vec3 c = mix(lin(vec3(0.12, 0.3, 0.08)), lin(vec3(0.24, 0.46, 0.12)), vnoise(sp) * 0.6 + vnoise(sp * 2.7) * 0.4);
  // a few yellowing, nibbled patches
  c = mix(c, lin(vec3(0.5, 0.48, 0.18)), smoothstep(0.78, 0.9, vnoise(q * 2.3 + seed * 7.0)) * 0.25);
  float spokes = abs(fract(th * 13.0 / (2.0 * PI) + seed) - 0.5);
  float vein = (1.0 - smoothstep(0.03, 0.08, spokes)) * smoothstep(0.08, 0.3, rho) * (1.0 - smoothstep(0.85, 1.0, rho));
  c = mix(c, c * 1.45 + 0.012, vein * 0.6);
  c = mix(c, lin(vec3(0.42, 0.5, 0.2)), exp(-rho * rho / 0.004) * 0.6);
  // the red underside showing where the rim turns up
  c = mix(c, lin(vec3(0.5, 0.2, 0.14)), smoothstep(-0.07, -0.01, rho - edge) * 0.6);
  vec3 n = normalize(vec3(-q * 0.12 * smoothstep(0.75, 1.0, rho) + tilt, 1.0));
  vec3 col = shine(c, n, 1.0);
  // water beads
  vec2 g = q * 5.0 + seed * 17.0;
  vec2 cell = floor(g);
  vec2 f = fract(g) - 0.5 - (hash22(cell) - 0.5) * 0.5;
  float bead = step(0.9, hash12(cell + 3.1)) * cover(length(f) - 0.09, aa * 5.0) * step(rho, 0.85);
  col = mix(col, col * 0.75, bead);
  col += u_sun * bead * cover(length(f + vec2(0.035, 0.035)) - 0.03, aa * 5.0) * 0.9;
  return vec4(col * a, a);
}

// A water lily from above: three rings of pointed petals, each ring turned between the last, the inner ones
// cupped and brighter, a golden heart of stamens. tint 0 pink, 1 white.
vec4 lily(vec2 q, vec2 tilt, float seed, float tint, float aa) {
  float rho = length(q);
  if (rho > 1.05) return vec4(0.0);
  float th = atan(q.y, q.x);
  vec4 acc = vec4(0.0);
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float n = k == 2 ? 7.0 : 9.0;
    float R = 1.0 - 0.21 * fk;
    float sector = 2.0 * PI / n;
    float a = th + seed * 6.0 + fk * sector * 0.5;
    float local = mod(a, sector) - sector * 0.5;
    float rr = rho / R;
    float width = sector * 0.66 * pow(max(sin(PI * clamp(rr * 0.88 + 0.12, 0.0, 1.0)), 0.0), 0.75);
    float d = max((abs(local) - width) * max(rho, 0.05), rho - R);
    float c = cover(d, aa);
    if (c <= 0.0) continue;
    vec3 white = lin(vec3(0.98, 0.96, 0.94));
    vec3 tip = tint < 0.5 ? lin(vec3(0.94, 0.45, 0.66)) : lin(vec3(0.98, 0.9, 0.86));
    vec3 col = mix(white, tip, smoothstep(0.25, 1.0, rr) * (tint < 0.5 ? 0.95 - 0.25 * fk : 0.6));
    // a soft crease down each petal, and fine lines along it
    float mid = 1.0 - abs(local) / max(width, 1e-3);
    col *= 0.8 + 0.2 * sqrt(clamp(mid, 0.0, 1.0));
    col *= 0.96 + 0.04 * sin(local * 90.0);
    // the ring inside casts a little shade on this one
    col *= 1.0 - 0.28 * smoothstep(R - 0.1, R - 0.32, rho) * step(fk, 1.5);
    col *= 0.85 + 0.15 * fk;
    vec3 nrm = normalize(vec3(-q * (0.3 + 0.25 * fk) + tilt, 1.0));
    acc = over(vec4(shine(col, nrm, 0.6) * c, c), acc);
  }
  // the heart: golden stamens round a greener middle
  float heart = cover(rho - 0.24, aa);
  if (heart > 0.0) {
    float ring = smoothstep(0.08, 0.16, rho);
    vec3 col = mix(lin(vec3(0.72, 0.68, 0.22)), lin(vec3(1.0, 0.76, 0.16)), ring);
    float tips = smoothstep(0.55, 0.9, sin(th * 26.0 + seed * 9.0)) * smoothstep(0.14, 0.22, rho);
    col = mix(col, lin(vec3(1.0, 0.86, 0.4)), tips);
    col *= 0.8 + 0.2 * vnoise(q * 40.0);
    acc = over(vec4(shine(col, normalize(vec3(-q * 0.6 + tilt, 1.0)), 0.3) * heart, heart), acc);
  }
  return acc;
}

// Water hyacinth: a rosette of glossy round leaves with a spike of lavender flowers in the middle, each with a
// violet blotch and a yellow eye on its top petal.
vec4 hyacinth(vec2 q, vec2 tilt, float seed, float aa) {
  if (length(q) > 1.1) return vec4(0.0);
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float a = seed * 6.0 + fi * 1.047 + 0.25 * sin(fi * 2.7 + seed * 10.0);
    vec2 dir = vec2(cos(a), sin(a));
    vec2 l = q - dir * (0.5 + 0.06 * sin(fi * 1.9));
    vec2 ll = vec2(dot(l, dir), dot(l, vec2(-dir.y, dir.x)));
    float d = length(ll / vec2(0.44, 0.33)) - 1.0;
    float c = cover(d * 0.33, aa);
    if (c <= 0.0) continue;
    vec3 col = mix(lin(vec3(0.15, 0.36, 0.1)), lin(vec3(0.3, 0.52, 0.15)), smoothstep(-0.3, 0.4, ll.x));
    col *= 0.9 + 0.1 * sin(atan(ll.y, ll.x + 0.4) * 30.0);
    vec3 n = normalize(vec3(-(ll.x * dir + ll.y * vec2(-dir.y, dir.x)) * 0.9 + tilt, 1.0));
    acc = over(vec4(shine(col, n, 1.6) * c, c), acc);
  }
  for (int j = 0; j < 7; j++) {
    float fj = float(j);
    vec2 at = 0.3 * sqrt(fj / 7.0) * vec2(cos(fj * 2.4 + seed * 5.0), sin(fj * 2.4 + seed * 5.0));
    vec2 f = q - at;
    float r = length(f);
    float a = atan(f.y, f.x) + fj;
    float R = 0.19 * (0.74 + 0.26 * abs(cos(3.0 * a)));
    float c = cover(r - R, aa);
    if (c <= 0.0) continue;
    vec3 col = mix(lin(vec3(0.7, 0.6, 0.93)), lin(vec3(0.86, 0.8, 0.98)), smoothstep(0.03, 0.19, r));
    // the top petal's blotch and eye
    vec2 top = f - 0.08 * vec2(cos(-fj), sin(-fj));
    col = mix(col, lin(vec3(0.42, 0.25, 0.72)), cover(length(top) - 0.05, aa) * 0.9);
    col = mix(col, lin(vec3(1.0, 0.82, 0.2)), cover(length(top) - 0.018, aa));
    col *= 0.85 + 0.15 * smoothstep(0.0, 0.08, r);
    acc = over(vec4(shine(col, normalize(vec3(-f * 1.5 + tilt, 1.0)), 0.4) * c, c), acc);
  }
  return acc;
}

void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  vec4 here = texture(u_surface, v_uv);
  vec2 tilt = here.yz * 0.6;
  vec4 acc = vec4(0.0);

  // duckweed: little round fronds drifting in patches along the banks
  vec2 dp = p - here.yz * u_drift;
  float bank = min(min(dp.x, u_size.x - dp.x), min(dp.y, u_size.y - dp.y)) / u_unit;
  float patches = vnoise(dp / u_unit * 0.025 + 3.1) * 0.7 + vnoise(dp / u_unit * 0.07 + 8.4) * 0.3;
  float amount = smoothstep(70.0, 25.0, bank) * smoothstep(0.52, 0.68, patches) * 0.85;
  if (amount > 0.01) {
    vec2 g = dp / (u_unit * 4.2);
    vec2 cell = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = cell + vec2(float(i), float(j));
      if (hash12(id + 0.7) > amount) continue;
      vec2 c = id + 0.5 + (hash22(id) - 0.5) * 0.7;
      float a = hash12(id * 3.3) * PI;
      vec2 f = turn(g - c, a) / vec2(0.36, 0.27);
      float d = (length(f) - 1.0) * 0.27;
      float k = cover(d, 0.6 * u_pixel / (u_unit * 4.2));
      if (k <= 0.0) continue;
      vec3 col = mix(lin(vec3(0.3, 0.48, 0.1)), lin(vec3(0.52, 0.68, 0.18)), hash12(id * 9.1)) * (0.85 + 0.15 * (1.0 - length(f)));
      acc = over(vec4(shine(col, normalize(vec3(-f * 0.25 + tilt, 1.0)), 0.8) * k, k), acc);
    }
  }

  for (int i = 0; i < N; i++) {
    vec4 f = u_float[i];
    vec4 look = u_floatLook[i];
    // nowhere near it: skip before reading the waves (the bob is a few px at most)
    if (distance(p, f.xy) > f.z * 1.15 + 8.0 * u_unit) continue;
    // each one rides the waves at its middle
    vec2 c = f.xy + texture(u_surface, uvOf(f.xy)).yz * u_drift;
    if (distance(p, c) > f.z * 1.15) continue;
    float a = f.w + 0.05 * sin(u_time * 0.13 + look.y * 7.0);
    vec2 q = turn(p - c, a) / f.z;
    float aa = 0.8 * u_pixel / f.z;
    vec4 col = look.x < 0.5 ? pad(q, tilt, look.y, aa) : look.x < 1.5 ? lily(q, tilt, look.y, look.z, aa) : hyacinth(q, tilt, look.y, aa);
    // a flower stands a little proud of the pad under it and shades it down and right
    if (look.x > 0.5) {
      vec2 sq = q - vec2(0.2, 0.16);
      float shade = 1.0 - smoothstep(0.75, 1.25, length(sq));
      acc.rgb *= 1.0 - 0.35 * shade;
    }
    acc = over(col, acc);
  }
  o = acc;
}`,S=`${p}
in vec2 v_uv;
uniform sampler2D u_floats;
uniform vec2 u_size;
uniform vec2 u_offset;
out vec4 o;
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size + u_offset;
  o = vec4(0.0, texture(u_floats, vec2(p.x / u_size.x, 1.0 - p.y / u_size.y)).a, 0.0, 0.0);
}`,C=`${p}${x}
in vec2 v_uv;
uniform sampler2D u_bed;
uniform sampler2D u_surface;
uniform sampler2D u_caustic;
uniform sampler2D u_shadow;
uniform sampler2D u_bodies;
uniform sampler2D u_plants;
uniform sampler2D u_relief;
uniform sampler2D u_floats;
// how far toward the sun the floating leaves' shade was looked up from (the shadow layer's green), in pond px
uniform vec2 u_floatShade;
uniform float u_heightScale;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_ambient;
uniform vec3 u_sun;
uniform float u_refraction;
uniform float u_dispersion;
uniform float u_rings;
uniform float u_exposure;
// the soft edge and the film grain
uniform float u_unit;
uniform float u_feather;
uniform float u_grain;
uniform float u_grainSize;
uniform float u_grainFrame;
out vec4 o;
float grainAt(vec2 x) { return (vnoise(x) * 0.65 + vnoise(x * 2.03 + 19.7) * 0.35 - 0.5) * 2.0; }
vec2 uvOf(vec2 p) { return vec2(p.x / u_size.x, 1.0 - p.y / u_size.y); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  vec4 S = texture(u_surface, v_uv);
  // the bed, seen through the moving surface
  vec2 pb = p - S.yz * u_refraction;
  vec4 bed = texture(u_bed, uvOf(pb));
  vec3 albedo = pow(bed.rgb, vec3(2.2));
  float sunlit = bed.a * 1.5;
  // light and shadows land on a raised stone before they would reach the sand around it
  vec2 pl = pb + vec2(0.6331, 0.4892) * texture(u_relief, uvOf(pb)).r * u_heightScale;
  vec4 weed = texture(u_plants, uvOf(pb));
  albedo = mix(albedo, pow(weed.rgb / max(weed.a, 1e-3), vec3(2.2)), weed.a);

  // a touch of colour splits out of the caustics, the way it does through real water
  vec2 split = S.yz * u_dispersion;
  vec3 C = vec3(texture(u_caustic, uvOf(pl + split)).r, texture(u_caustic, uvOf(pl)).g, texture(u_caustic, uvOf(pl - split)).b);
  C = pow(max(C, 0.0), vec3(1.5)) * 0.8;
  // ripple rings: brighter where the surface bows up, darker where it dips
  C *= exp(1.2 * tanh(-u_rings * S.w / 1.2));

  // the shadow layer: red, the axolotls' shadows; green, the floating leaves' shade
  vec2 shade = texture(u_shadow, uvOf(pl)).rg;
  float shadow = max(shade.r * 0.95, shade.g * 0.9);
  vec3 col = albedo * (u_ambient * (1.0 - 0.65 * shadow) + u_sun * C * sunlit * (1.0 - 0.97 * shadow));

  // the axolotls, seen through the same surface: bent a little less, with a slight shimmer
  vec2 shimmer = vec2(
    sin(p.y * 0.21 + u_time * 1.9 + sin(p.x * 0.05 + u_time * 0.7) * 1.5),
    sin(p.x * 0.19 - u_time * 1.6 + sin(p.y * 0.06 - u_time * 0.5) * 1.5)
  ) * 0.12;
  vec2 fp = uvOf(p - S.yz * u_refraction * 0.3 + shimmer);
  vec2 soft = vec2(0.55) / u_size;
  vec4 b = texture(u_bodies, fp) * 0.4 + (texture(u_bodies, fp + vec2(soft.x, 0.0)) + texture(u_bodies, fp - vec2(soft.x, 0.0))
    + texture(u_bodies, fp + vec2(0.0, soft.y)) + texture(u_bodies, fp - vec2(0.0, soft.y))) * 0.15;
  // under a lily pad the axolotls swim in its shade too
  b.rgb *= 1.0 - 0.55 * texture(u_shadow, uvOf(p - u_floatShade * 0.4)).g;
  col = col * (1.0 - b.a) + b.rgb;
  // and the floating things sit on top of it all, unbent
  vec4 f = texture(u_floats, v_uv);
  col = col * (1.0 - f.a) + f.rgb;

  col = pow(aces(col * u_exposure), vec3(1.0 / 2.2));
  col += (hash12(gl_FragCoord.xy + fract(u_time * 7.13) * 311.0) - 0.5) * 0.028;

  // film grain, a new frame of it 24 times a second, strongest in the midtones; mostly in brightness, a touch in
  // colour from cheap per-pixel noise
  vec2 gp = gl_FragCoord.xy / u_grainSize + hash22(vec2(u_grainFrame, 7.0)) * 512.0;
  vec3 tint = vec3(hash12(gp + 41.3), hash12(gp + 83.1), hash12(gp + 127.9)) - 0.5;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = max(col + (grainAt(gp) * 0.8 + tint * 0.4) * u_grain * mix(0.55, 1.0, 4.0 * luma * (1.0 - luma)), 0.0);
  if (u_feather <= 0.0) {
    o = vec4(col, 1.0);
    return;
  }
  // how far in from a very rounded outline that wanders inward here and there, so the water fades into the page
  // instead of ending at a frame; well inside, the edge can't reach, so its noise is skipped
  vec2 half_ = u_size * 0.5;
  float corner = u_feather * 1.8;
  vec2 d = abs(p - half_) - (half_ - corner);
  float inside = corner - length(max(d, 0.0)) - min(max(d.x, d.y), 0.0);
  if (inside > u_feather * 1.3) {
    o = vec4(col, 1.0);
    return;
  }
  vec2 wp = p / u_unit;
  float wander = simplex(vec3(wp * 0.007, 3.1)) * 0.65 + simplex(vec3(wp * 0.018, 8.3)) * 0.35;
  inside -= clamp(wander * 0.5 + 0.5, 0.0, 1.0) * u_feather * 0.25;
  float alpha = pow(smoothstep(0.0, 1.0, clamp(inside / u_feather, 0.0, 1.0)), 1.3);
  o = vec4(col * alpha, alpha);
}`,z=[.028,.065,.105],P=[.72,.88,1.05],_lightZ=[.028,.065,.105],_lightP=[.72,.88,1.05],_darkZ=[.008,.018,.044],_darkP=[.18,.30,.58],L=["a_pos","a_local","a_tan","a_look","a_move"];function I(e,t,{feather:a=!0}={}){let r,i=e.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1});if(!i||!i.getExtension("EXT_color_buffer_float"))return null;let n=[];function o(e,t,a=[]){let r=i.createProgram();for(let[a,n]of[[i.VERTEX_SHADER,e],[i.FRAGMENT_SHADER,t]]){let e=i.createShader(a);if(i.shaderSource(e,n),i.compileShader(e),!i.getShaderParameter(e,i.COMPILE_STATUS)&&!i.isContextLost())throw Error(i.getShaderInfoLog(e)??"pond shader");i.attachShader(r,e),i.deleteShader(e)}if(a.forEach((e,t)=>i.bindAttribLocation(r,t,e)),i.linkProgram(r),!i.getProgramParameter(r,i.LINK_STATUS)&&!i.isContextLost())throw Error(i.getProgramInfoLog(r)??"pond program");n.push(r);let l=new Map;return{program:r,u:e=>(l.has(e)||l.set(e,i.getUniformLocation(r,e)),l.get(e))}}try{r={water:o(m,g),swell:o(m,v),surface:o(m,b),caustic:o(y,w,["a_pos"]),blur:o(m,k),bed:o(m,M),body:o(_,A,L),shadow:o(_,E,L),compose:o(m,C),floats:o(m,R),floatShade:o(m,S),weed:o(j,T,["a_pos","a_blade"])}}catch(e){return console.error(e),n.forEach(e=>i.deleteProgram(e)),null}let l=i.createVertexArray(),s=new Float32Array(576*t*14),c=i.createVertexArray(),u=i.createBuffer(),p=i.createBuffer();i.bindVertexArray(c),i.bindBuffer(i.ARRAY_BUFFER,u),i.bufferData(i.ARRAY_BUFFER,s.byteLength,i.DYNAMIC_DRAW),[2,2,2,4,4].reduce((e,t,a)=>(i.enableVertexAttribArray(a),i.vertexAttribPointer(a,t,i.FLOAT,!1,56,4*e),e+t),0);let x=[];for(let e=0;e<t;e++){let t=576*e;for(let e=0;e<63;e++)for(let a=0;a<8;a++){let r=t+9*e+a;x.push(r,r+9,r+1,r+1,r+9,r+9+1)}}let N=x.length;i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,p),i.bufferData(i.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),i.STATIC_DRAW),i.bindVertexArray(null);let $=new Float32Array(128),D=new Float32Array(128),F=new Float32Array(64),O=0,B=0,U=0;function q(e,t,a){let r=i.createTexture();i.bindTexture(i.TEXTURE_2D,r),a?i.texImage2D(i.TEXTURE_2D,0,i.RGBA16F,e,t,0,i.RGBA,i.HALF_FLOAT,null):i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,e,t,0,i.RGBA,i.UNSIGNED_BYTE,null),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE);let n=i.createFramebuffer();return i.bindFramebuffer(i.FRAMEBUFFER,n),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,r,0),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),{tex:r,fb:n,w:e,h:t}}let V=e=>{i.deleteTexture(e.tex),i.deleteFramebuffer(e.fb)};function W(e){i.bindFramebuffer(i.FRAMEBUFFER,e?e.fb:null),i.viewport(0,0,e?e.w:i.drawingBufferWidth,e?e.h:i.drawingBufferHeight)}function G(e,t,a,r){i.activeTexture(i.TEXTURE0+r),i.bindTexture(i.TEXTURE_2D,a),i.uniform1i(e.u(t),r)}function H(){i.bindVertexArray(l),i.drawArrays(i.TRIANGLES,0,3)}function X(e,t,a){i.useProgram(r.blur.program),W(t),G(r.blur,"u_tex",e.tex,0),i.uniform2f(r.blur.u("u_step"),a/e.w,0),H(),W(e),G(r.blur,"u_tex",t.tex,0),i.uniform2f(r.blur.u("u_step"),0,a/e.h),H()}let Y=null;function K(){if(!Y)return;let e=Y;[e.waterA,e.waterB,e.swell,e.surface,e.caustic,e.causticTmp,e.bed,e.relief,e.plants,e.bodies,e.shadow,e.shadowTmp,e.floats].forEach(V),i.deleteVertexArray(e.gridVao),i.deleteVertexArray(e.weedVao),[...e.gridBuffers,...e.weedBuffers].forEach(e=>i.deleteBuffer(e)),Y=null}function Z(e){if(!Y)return;let{width:t,height:a,unit:n}=Y;for(let[o,l]of(i.disable(i.BLEND),i.useProgram(r.bed.program),i.uniform2f(r.bed.u("u_size"),t,a),i.uniform1f(r.bed.u("u_unit"),n),i.uniform1f(r.bed.u("u_heightScale"),40*n),i.uniform4fv(r.bed.u("u_stone[0]"),new Float32Array(d.flatMap(e=>[e.x*t,e.y*a,e.angle,e.seed]))),i.uniform4fv(r.bed.u("u_stoneSize[0]"),new Float32Array(d.flatMap(e=>[e.length*n,e.width*n,e.height*n,e.kind]))),e))W(o),i.uniform1i(r.bed.u("u_pass"),l),i.uniform1f(r.bed.u("u_pixel"),t/o.w),H()}return{vertices:s,resize(t,a,r){let n=Math.max(1,Math.round(t)),o=Math.max(1,Math.round(a)),l=Math.max(1,Math.round(t*r)),s=Math.max(1,Math.round(a*r));if(Y&&Y.width===n&&Y.height===o){if(e.width===l&&e.height===s)return;[Y.bed,Y.plants,Y.bodies,Y.floats].forEach(V),e.width=l,e.height=s,Y.bed=q(l,s,!1),Y.plants=q(l,s,!1),Y.bodies=q(l,s,!0),Y.floats=q(l,s,!0),Z([[Y.bed,0]]);return}K(),e.width=l,e.height=s;let c=Math.min(1.3*n,1.7*o,Math.max(n,o))/540,u=Math.ceil((n+96)/2)+1,f=Math.ceil((o+96)/2)+1,p=new Float32Array(u*f*2);for(let e=0;e<f;e++)for(let t=0;t<u;t++)p[(e*u+t)*2]=-48+2*t,p[(e*u+t)*2+1]=-48+2*e;let m=new Uint32Array((u-1)*(f-1)*6),x=0;for(let e=0;e<f-1;e++)for(let t=0;t<u-1;t++){let a=e*u+t;m.set([a,a+u,a+1,a+1,a+u,a+u+1],x),x+=6}let g=i.createVertexArray(),v=i.createBuffer(),b=i.createBuffer();i.bindVertexArray(g),i.bindBuffer(i.ARRAY_BUFFER,v),i.bufferData(i.ARRAY_BUFFER,p,i.STATIC_DRAW),i.enableVertexAttribArray(0),i.vertexAttribPointer(0,2,i.FLOAT,!1,0,0),i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,b),i.bufferData(i.ELEMENT_ARRAY_BUFFER,m,i.STATIC_DRAW);let y=function(e,t,a){let r=0x134d8e3,i=()=>(r=16807*r%0x7fffffff)/0x7fffffff,n=[...h];for(let r=0;n.length<h.length+6&&r<400;r++){let r=i(),o=i(),l=Math.min(r*e,(1-r)*e,o*t,(1-o)*t);!(l<50*a||l>110*a||n.some(i=>Math.hypot((i.x-r)*e,(i.y-o)*t)<60*a))&&(d.some(i=>Math.hypot((i.x-r)*e,(i.y-o)*t)<(i.length+25)*a)||n.push({kind:"elodea",x:r,y:o,angle:.55+(i()-.5)*.6,spread:1.3,count:2+Math.floor(2*i()),root:6,length:[24,46]}))}let o=n.flatMap(r=>Array.from({length:r.count},()=>{let n=(r.length[0]+i()*(r.length[1]-r.length[0]))*a;return{kind:r.kind,x:r.x*e+(i()-.5)*r.root*a,y:r.y*t+(i()-.5)*r.root*a,angle:r.angle+(i()-.5)*r.spread,length:n,width:("ribbon"===r.kind?3+2.5*i():1.6)*a,curl:(i()-.5)*("ribbon"===r.kind?1.2:.8),seed:i(),nodes:"elodea"===r.kind?Math.max(4,Math.round(n/(5*a))):0}})),l=0,s=0;for(let e of o)l+=28+3*e.nodes*4,s+=78+3*e.nodes*6;let c=new Float32Array(5*l),u=new Uint16Array(s);{let e=0,t=0;for(let a=0;a<o.length;a++){for(let a=0;a<13;a++,t+=6)u.set([e+2*a,e+2*a+2,e+2*a+1,e+2*a+1,e+2*a+2,e+2*a+3],t);e+=28}for(let a of o)for(let r=0;r<3*a.nodes;r++,t+=6,e+=4)u.set([e,e+2,e+1,e+1,e+2,e+3],t)}let f=new Float32Array(42);function p(e){let t=0,r=14*o.length*10,i=(e,a,r,i,n,o)=>{c[t++]=e,c[t++]=a,c[t++]=r,c[t++]=i,c[t++]=n+.99*o};for(let n of o){let o=n.length/13,l=n.x,s=n.y;for(let t=0;t<14;t++){let a=t/13,r=.28*Math.sin(.8*e+17*n.seed-2.4*a)*a+.05*Math.sin(1.9*e+5*n.seed-4.5*a)*a,c=n.angle+n.curl*a+r;t>0&&(l+=Math.cos(c)*o,s+=Math.sin(c)*o),f[3*t]=l,f[3*t+1]=s,f[3*t+2]=c;let u="ribbon"===n.kind?.5*n.width*Math.pow(Math.sin(Math.PI*Math.min(1,.15+.85*a)),.6):.5*n.width*(1-.4*a),d=-Math.sin(c)*u,h=Math.cos(c)*u;for(let e of[-1,1])i(l+d*e,s+h*e,a,e,2*("ribbon"!==n.kind),n.seed)}if(!n.nodes)continue;let c=t;t=r;for(let t=0;t<n.nodes;t++){let r=(t+.5)/n.nodes*13,o=Math.min(Math.floor(r),12),l=r-o,s=f[3*o]+(f[(o+1)*3]-f[3*o])*l,c=f[3*o+1]+(f[(o+1)*3+1]-f[3*o+1])*l,u=f[3*o+2]+(f[(o+1)*3+2]-f[3*o+2])*l,d=t/n.nodes,h=a*(7.5-3*d*d)*(.85+.3*Math.sin(50*n.seed+2.3*t)**2),p=.32*h;for(let a=0;a<3;a++){let r=(a/3*Math.PI*2+.9*t+6*n.seed)%(2*Math.PI),o=u+Math.sin(r)*(1.25-.35*d)*.9+.08*Math.sin(1.3*e+t+9*n.seed),l=.55+.45*Math.abs(Math.sin(r)),f=Math.cos(o)*h*l,m=Math.sin(o)*h*l,x=-Math.sin(o)*p*.5,g=Math.cos(o)*p*.5,v=(7*n.seed+.13*t+.37*a)%1;i(s-x,c-g,0,-1,1,v),i(s+x,c+g,0,1,1,v),i(s+f-x,c+m-g,1,-1,1,v),i(s+f+x,c+m+g,1,1,1,v)}}r=t,t=c}}return p(0),{verts:c,index:u,sway:p}}(n,o,c),w=i.createVertexArray(),k=i.createBuffer(),M=i.createBuffer();i.bindVertexArray(w),i.bindBuffer(i.ARRAY_BUFFER,k),i.bufferData(i.ARRAY_BUFFER,y.verts,i.DYNAMIC_DRAW),i.enableVertexAttribArray(0),i.vertexAttribPointer(0,2,i.FLOAT,!1,20,0),i.enableVertexAttribArray(1),i.vertexAttribPointer(1,3,i.FLOAT,!1,20,8),i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,M),i.bufferData(i.ELEMENT_ARRAY_BUFFER,y.index,i.STATIC_DRAW),i.bindVertexArray(null);let j=Math.ceil(n/2),T=Math.ceil(o/2);Z([[(Y={width:n,height:o,unit:c,waterA:q(n,o,!0),waterB:q(n,o,!0),swell:q(Math.ceil(n/4),Math.ceil(o/4),!0),surface:q(n,o,!0),caustic:q(n,o,!0),causticTmp:q(n,o,!0),bed:q(l,s,!1),relief:q(n,o,!1),plants:q(l,s,!1),bodies:q(l,s,!0),shadow:q(j,T,!1),shadowTmp:q(j,T,!1),floats:q(l,s,!0),gridVao:g,gridBuffers:[v,b],gridCount:m.length,weed:y,weedVao:w,weedBuffers:[k,M]}).bed,0],[Y.relief,1]])},drop(e,t,a,r){O>=32||$.set([e,t,a,r],4*O++)},splash:(e,t,a,r)=>!(B>=32)&&(D.set([e,t,a,r],4*B++),!0),push:(e,t,a,r)=>!(U>=16)&&(F.set([e,t,a,r],4*U++),!0),pushRoom:()=>16-U,step(e){if(!Y)return;i.disable(i.BLEND),W(Y.waterB);let t=r.water;i.useProgram(t.program),G(t,"u_state",Y.waterA.tex,0),i.uniform2f(t.u("u_size"),Y.width,Y.height),i.uniform1f(t.u("u_dt"),e),i.uniform1f(t.u("u_c2"),22500),i.uniform2f(t.u("u_keep"),.06**e,.2**e),i.uniform1f(t.u("u_soften"),3*e),i.uniform1i(t.u("u_drops"),O),i.uniform4fv(t.u("u_drop[0]"),$),i.uniform1i(t.u("u_splashes"),B),i.uniform4fv(t.u("u_splash[0]"),D),i.uniform1i(t.u("u_pushes"),U),i.uniform4fv(t.u("u_push[0]"),F),H(),O=B=U=0,[Y.waterA,Y.waterB]=[Y.waterB,Y.waterA]},render(e){let _dk=document.documentElement.classList.contains("dark"),_tz=_dk?_darkZ:_lightZ,_tp=_dk?_darkP:_lightP;for(let _k=0;_k<3;_k++){z[_k]+=(_tz[_k]-z[_k])*.14;P[_k]+=(_tp[_k]-P[_k])*.14;}if(!Y||i.isContextLost())return;let t=Y,n=t.unit;i.disable(i.BLEND),W(t.swell),i.useProgram(r.swell.program),i.uniform2f(r.swell.u("u_size"),t.width,t.height),i.uniform1f(r.swell.u("u_time"),e),i.uniform1f(r.swell.u("u_freq"),.0042/n),H(),W(t.surface),i.useProgram(r.surface.program),G(r.surface,"u_state",t.waterA.tex,0),G(r.surface,"u_swell",t.swell.tex,1),i.uniform2f(r.surface.u("u_size"),t.width,t.height),i.uniform2f(r.surface.u("u_fine"),.05,.35),i.uniform2f(r.surface.u("u_broad"),.13,.55),H(),W(t.caustic),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE),i.useProgram(r.caustic.program),G(r.caustic,"u_surface",t.surface.tex,0),i.uniform2f(r.caustic.u("u_size"),t.width,t.height),i.uniform1f(r.caustic.u("u_depth"),560*n*n),i.bindVertexArray(t.gridVao),i.drawElements(i.TRIANGLES,t.gridCount,i.UNSIGNED_INT,0),i.disable(i.BLEND),X(t.caustic,t.causticTmp,1.3),W(t.floats);let o=r.floats;i.useProgram(o.program),G(o,"u_surface",t.surface.tex,0),i.uniform2f(o.u("u_size"),t.width,t.height),i.uniform1f(o.u("u_unit"),n),i.uniform1f(o.u("u_time"),e),i.uniform1f(o.u("u_pixel"),t.width/t.floats.w),i.uniform1f(o.u("u_drift"),60*n*n),i.uniform3fv(o.u("u_ambient"),z),i.uniform3fv(o.u("u_sun"),P),i.uniform4fv(o.u("u_float[0]"),new Float32Array(f.flatMap(e=>[e.x*t.width,e.y*t.height,e.r*n,e.angle]))),i.uniform4fv(o.u("u_floatLook[0]"),new Float32Array(f.flatMap(e=>["pad"===e.kind?0:"lily"===e.kind?1:2,e.seed,e.tint??0,0]))),H(),i.useProgram(r.shadow.program),W(t.shadow),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.bindVertexArray(c),i.bindBuffer(i.ARRAY_BUFFER,u),i.bufferSubData(i.ARRAY_BUFFER,0,s),i.uniform2f(r.shadow.u("u_size"),t.width,t.height),i.uniform2f(r.shadow.u("u_offset"),22*n,17*n),i.drawElements(i.TRIANGLES,N,i.UNSIGNED_SHORT,0),i.disable(i.BLEND),i.colorMask(!1,!0,!1,!1),i.useProgram(r.floatShade.program),G(r.floatShade,"u_floats",t.floats.tex,0),i.uniform2f(r.floatShade.u("u_size"),t.width,t.height),i.uniform2f(r.floatShade.u("u_offset"),-34*n,-26*n),H(),i.colorMask(!0,!0,!0,!0),X(t.shadow,t.shadowTmp,1.2),X(t.shadow,t.shadowTmp,1.2),W(t.bodies),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA);let l=r.body;i.useProgram(l.program),G(l,"u_caustic",t.caustic.tex,0),i.uniform2f(l.u("u_size"),t.width,t.height),i.uniform2f(l.u("u_offset"),0,0),i.uniform1f(l.u("u_time"),e),i.uniform3fv(l.u("u_ambient"),z),i.uniform3fv(l.u("u_sun"),P),i.uniform1f(l.u("u_bodyLight"),.62),i.uniform1f(l.u("u_pixel"),t.width/t.bodies.w),i.bindVertexArray(c),i.drawElements(i.TRIANGLES,N,i.UNSIGNED_SHORT,0),i.disable(i.BLEND),t.weed.sway(e),W(t.plants),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.useProgram(r.weed.program),i.uniform2f(r.weed.u("u_size"),t.width,t.height),i.bindVertexArray(t.weedVao),i.bindBuffer(i.ARRAY_BUFFER,t.weedBuffers[0]),i.bufferSubData(i.ARRAY_BUFFER,0,t.weed.verts),i.drawElements(i.TRIANGLES,t.weed.index.length,i.UNSIGNED_SHORT,0),i.disable(i.BLEND),W(null),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT);let d=r.compose;i.useProgram(d.program),G(d,"u_bed",t.bed.tex,0),G(d,"u_surface",t.surface.tex,1),G(d,"u_caustic",t.caustic.tex,2),G(d,"u_shadow",t.shadow.tex,3),G(d,"u_bodies",t.bodies.tex,4),G(d,"u_plants",t.plants.tex,5),G(d,"u_relief",t.relief.tex,6),G(d,"u_floats",t.floats.tex,7),i.uniform2f(d.u("u_floatShade"),-34*n,-26*n),i.uniform1f(d.u("u_heightScale"),40*n),i.uniform2f(d.u("u_size"),t.width,t.height),i.uniform1f(d.u("u_time"),e),i.uniform3fv(d.u("u_ambient"),z),i.uniform3fv(d.u("u_sun"),P),i.uniform1f(d.u("u_refraction"),120*n*n),i.uniform1f(d.u("u_dispersion"),60*n*n),i.uniform1f(d.u("u_rings"),150),i.uniform1f(d.u("u_exposure"),1.3),i.uniform1f(d.u("u_unit"),n),i.uniform1f(d.u("u_feather"),a?30*n:0),i.uniform1f(d.u("u_grain"),.07),i.uniform1f(d.u("u_grainSize"),1.2*(i.drawingBufferWidth/t.width)),i.uniform1f(d.u("u_grainFrame"),Math.floor(24*e)%1024),H()},dispose(){K(),n.forEach(e=>i.deleteProgram(e)),i.deleteVertexArray(l),i.deleteVertexArray(c),i.deleteBuffer(u),i.deleteBuffer(p)}}}

    function bootPond() {
        let t=stage,a=canvas,r=t.clientWidth,f=t.clientHeight,p=function(e,t,a=function(){let e=48271;return()=>(e=16807*e%0x7fffffff)/0x7fffffff}()){let r=e,d=t,h=(e,t)=>Math.min(1.3*e,1.7*t,Math.max(e,t)),f=[],p=[],m=n.map(e=>{let t=e.size*h(r,d),a={morph:e.morph,seed:e.seed,size:e.size,length:t,depth:e.depth,lift:.6,x:e.x*r,y:e.y*d,heading:e.heading,turn:0,speed:0,cruise:t*(.16+.08*e.seed),goalX:e.x*r,goalY:e.y*d,goalUntil:0,restUntil:0,gulpAt:10+24*e.seed,fear:0,fleeAngle:0,beat:e.seed*i,walk:9*e.seed,breath:20*e.seed,flicked:!1,flickSide:1,fold:0,swim:.3,rest:0,prevHeadX:0,prevHeadY:0,spine:new Float32Array(48),trail:new Float32Array(360),trailCount:180,rows:new Float32Array(256)};a.speed=a.cruise;for(let e=0;e<180;e++)a.trail[2*e]=a.x-Math.cos(a.heading)*t*.02*e,a.trail[2*e+1]=a.y-Math.sin(a.heading)*t*.02*e;return g(a),v(a),a}),x=[...m].sort((e,t)=>e.depth-t.depth);function g(e){let{spine:t,trail:a}=e,r=1.06*e.length/23;t[0]=e.x,t[1]=e.y;let i=e.x,n=e.y,o=r,l=1;for(let s=0;l<24&&s<e.trailCount;){let e=Math.hypot(a[2*s]-i,a[2*s+1]-n);e>=o?(i+=(a[2*s]-i)*o/e,n+=(a[2*s+1]-n)*o/e,t[2*l]=i,t[2*l+1]=n,l++,o=r):(o-=e,i=a[2*s],n=a[2*s+1],s++)}let s=l>=2?t[(l-1)*2]-t[(l-2)*2]:-Math.cos(e.heading),c=l>=2?t[(l-1)*2+1]-t[(l-2)*2+1]:-Math.sin(e.heading),u=Math.hypot(s,c)||1;for(s/=u,c/=u;l<24;l++)t[2*l]=t[(l-1)*2]+s*r,t[2*l+1]=t[(l-1)*2+1]+c*r}function v(e){let{spine:t,rows:a,length:r}=e,i=Math.cos(e.heading),n=Math.sin(e.heading);for(let o=0;o<64;o++){let s,u,d,h,f=c(o);if(f<=0)s=e.x-i*f*r,u=e.y-n*f*r,d=i,h=n;else{let e=23*Math.min(f/1.06,1),a=Math.min(Math.floor(e),22),r=e-a;s=t[2*a]+(t[(a+1)*2]-t[2*a])*r,u=t[2*a+1]+(t[(a+1)*2+1]-t[2*a+1])*r;let i=Math.hypot(d=t[2*a]-t[(a+1)*2],h=t[2*a+1]-t[(a+1)*2+1])||1;d/=i,h/=i}let p=r*(.004+.085*Math.pow(l(.22,1.05,f),1.4))*e.swim*Math.sin(e.beat-5.6*f);a[4*o]=s-h*p,a[4*o+1]=u+d*p}for(let e=0;e<64;e++){let t=Math.max(e-1,0),r=Math.min(e+1,63),i=a[4*t]-a[4*r],n=a[4*t+1]-a[4*r+1],o=Math.hypot(i,n)||1;a[4*e+2]=i/o,a[4*e+3]=n/o}}function b(e,t,i,n){let o=4*u(.4),l=e.rows[o]-t,s=e.rows[o+1]-i;if(4>Math.hypot(l,s)){let t=.5>a()?1:-1;l=-Math.sin(e.heading)*t,s=Math.cos(e.heading)*t}e.fleeAngle=Math.atan2(s,l)+(a()-.5)*.8;let c=1.2*e.length,h=Math.cos(e.fleeAngle),f=Math.sin(e.fleeAngle);(h<0&&e.x<c||h>0&&e.x>r-c)&&(h=-h),(f<0&&e.y<c||f>0&&e.y>d-c)&&(f=-f),e.fleeAngle=Math.atan2(f,h),e.fear=Math.max(e.fear,n),e.restUntil=0}function y(e,t,a,r,i){for(let n of m){if(n===i)continue;let o=Math.hypot(n.x-e,n.y-t);o<a&&b(n,e,t,r*(1-o/a))}}return{count:m.length,update:function(e,t){for(let n of m){let c=n.length,h=4*u(.1);n.prevHeadX=n.rows[h],n.prevHeadY=n.rows[h+1];let f=t<n.restUntil&&n.fear<.05,x=Math.hypot(n.goalX-n.x,n.goalY-n.y)<.7*c;!f&&(t>n.goalUntil||x)&&(x&&.6>a()&&(n.restUntil=t+2.5+5*a()),function(e,t){let i=-1/0;for(let t=0;t<6;t++){let t=r*(.16+.68*a()),n=d*(.16+.68*a()),o=Math.hypot(t-e.x,n-e.y);if(o<1.1*e.length)continue;let l=1/0;for(let a of m)a!==e&&(l=Math.min(l,Math.hypot(t-a.x,n-a.y),Math.hypot(t-a.goalX,n-a.goalY)));let s=Math.min(l,2.5*e.length)-.2*o;s>i&&(i=s,e.goalX=t,e.goalY=n)}e.goalUntil=t+9+10*a()}(n,t));let b=Math.cos(n.heading),y=Math.sin(n.heading),w=Math.hypot(n.goalX-n.x,n.goalY-n.y)||1,k=(n.goalX-n.x)/w,M=(n.goalY-n.y)/w,j=.22*Math.sin(.35*t+17*n.seed)+.06*Math.sin(1.1*t+5*n.seed),T=k-M*j,_=M+k*j;k=T,M=_;let N=n.x+b*c*(.7+.5*n.fear),A=n.y+y*c*(.7+.5*n.fear),E=.18*c,R=e=>Math.max(e,0)/c,S=R(E-N)-R(N-(r-E)),C=R(E-A)-R(A-(d-E)),z=1+3*n.fear;T+=S*(5+10*Math.abs(S))*z,_+=C*(5+10*Math.abs(C))*z;let P=0;for(let e of m){if(e===n)continue;let t=(c+e.length)*.5;for(let a of[0,.5,1.1]){let r=n.x+b*c*a,i=n.y+y*c*a,l=1/0,s=0,d=0;for(let t=u(0);t<u(1);t+=3){let a=4*t,n=4*Math.min(t+3,63),c=e.rows[n]-e.rows[a],u=e.rows[n+1]-e.rows[a+1],h=o(((r-e.rows[a])*c+(i-e.rows[a+1])*u)/(c*c+u*u||1),0,1),f=r-(e.rows[a]+c*h),p=i-(e.rows[a+1]+u*h),m=Math.hypot(f,p);m<l&&(l=m,s=f,d=p)}if(l>=t)continue;let h=1-l/t;l<1&&(s=-y,d=b,l=1),T+=s/l*h*h*9,_+=d/l*h*h*9,P=Math.max(P,h*(a>1?.6:1))}}P>.6&&(n.goalUntil=Math.min(n.goalUntil,t+1.2)),P>.3&&(n.restUntil=0),n.fear>.02&&(T+=Math.cos(n.fleeAngle)*n.fear*6,_+=Math.sin(n.fleeAngle)*n.fear*6);let L=s(Math.atan2(_,T)-n.heading),I=t<n.restUntil&&n.fear<.05,$=Math.min(.5+2.4*P+8*n.fear,6,n.speed/(.42*c)),D=1.1+2*P+8*n.fear,F=o(L*D,-$,$);n.turn+=(F-n.turn)*(1-Math.exp(-e*D*4.5)),n.heading=s(n.heading+n.turn*e);let O=.7+.45*(.5+.5*Math.sin(.31*t+23*n.seed)),B=I?0:n.cruise*O*(1-.4*Math.min(Math.abs(L),1))*(1-.4*P)+n.fear*c*3.4;n.speed+=(B-n.speed)*(1-Math.exp(-e*(n.fear>.15?9:I?1.6:1.1))),n.x+=Math.cos(n.heading)*n.speed*e,n.y+=Math.sin(n.heading)*n.speed*e,n.fear*=Math.exp(-1.4*e);let U=n.speed/c,q=n.beat;n.beat+=e*i*(.35+Math.min(2.6*l(.25,1.4,U)*U,4.2)),Math.floor(n.beat/Math.PI)!==Math.floor(q/Math.PI)&&U>.6&&(n.flicked=!0);let V=+(n.fear>.25||U>.9);n.fold+=(V-n.fold)*(1-Math.exp(-e*(V?9:3))),n.walk+=e*i*U*1.5*(1-n.fold),n.breath+=e*i*(.28+.06*n.seed),n.swim+=(.15+.85*o((U-.15)/1.1,0,1)-n.swim)*(1-Math.exp(-(6*e))),n.rest+=(!!I-n.rest)*(1-Math.exp(-(1.5*e))),n.lift+=(.55+.75*n.fold-n.lift)*(1-Math.exp(-(2.2*e))),t>n.gulpAt&&(n.gulpAt=t+14+22*a(),n.rest>.5&&p.push([n.rows[4*u(0)],n.rows[4*u(0)+1]]));let W=n.trail;Math.hypot(n.x-W[0],n.y-W[1])>=.02*c&&(W.copyWithin(2,0,W.length-2),W[0]=n.x,W[1]=n.y,n.trailCount=Math.min(n.trailCount+1,180)),g(n),v(n)}},emitRipples:function(e,t,a,r){let n=180*a;for(let[a,l]of(m.forEach((a,l)=>{let{rows:s,length:c}=a,d=a.speed/c,h=4*u(.1),f=a.prevHeadX+(s[h]-a.prevHeadX)*t,p=a.prevHeadY+(s[h+1]-a.prevHeadY)*t,m=s[h+2],x=s[h+3],g=2400*Math.tanh(a.speed/380)*(.45+.55*a.lift);if(g>20&&r.pushRoom()>=2&&(r.push(f+m*c*.06,p+x*c*.06,.12*c,g),r.push(f-m*c*.12,p-x*c*.12,.12*c,-g)),a.flicked){a.flicked=!1,a.flickSide=-a.flickSide;let e=4*u(.92),t=a.flickSide*c*.05;r.drop(s[e]-s[e+3]*t,s[e+1]+s[e+2]*t,3.2,.06+.22*o(d/2,0,1))}if(a.rest>.05){let t=4*u(.17),o=.035*Math.sin(e*i*11+1.7*l)*a.rest*n;for(let e of[1,-1]){let a=-s[t+3]*e*.13*c,i=s[t+2]*e*.13*c;r.drop(s[t]+a,s[t+1]+i,3,o)}}}),p))r.drop(a,l,4,.9),r.splash(a,l,5,.6);for(let e of(p.length=0,f))r.splash(...e);f.length=0},writeVertices:function(e){let t=0;for(let a of x){let{rows:r,length:i}=a;for(let n=0;n<64;n++){let o=c(n),l=r[4*n],s=r[4*n+1],u=r[4*n+2],d=r[4*n+3];for(let r=0;r<9;r++){let n=-.3+.6*r/8;e[t++]=l-d*n*i,e[t++]=s+u*n*i,e[t++]=o,e[t++]=n,e[t++]=u,e[t++]=d,e[t++]=a.morph+a.seed,e[t++]=i,e[t++]=a.beat,e[t++]=a.lift,e[t++]=a.fold,e[t++]=a.walk,e[t++]=a.breath,e[t++]=a.rest}}}},hitTest:function(e,t){for(let a=x.length-1;a>=0;a--){let r=x[a],{rows:i,length:n}=r;for(let a=0;a<63;a++){let s=c(a);if(s<0||s>1)continue;let u=.12*(s>.12&&s<.56),d=(Math.max(function(e){if(e<0)return 0;let t=.084*Math.sqrt(Math.max(0,1-(Math.max(.1-e,0)/.1)**2));return t+=(.052-t)*l(.11,.2,e),t+=(.064-t)*l(.2,.36,e),(t+=(.05-t)*l(.38,.56,e))*Math.pow(1-o((e-.56)/.42,0,1),.85)}(s),u)+.01)*n+10,h=i[4*a],f=i[4*a+1],p=i[(a+1)*4]-h,m=i[(a+1)*4+1]-f,x=o(((e-h)*p+(t-f)*m)/(p*p+m*m||1),0,1);if(Math.hypot(e-(h+p*x),t-(f+m*x))<d)return r}}return null},scare:function(e,t,a){let r=e.fear<.5;if(b(e,t,a,1),!r)return;let i=4*u(.9);f.length<6&&f.push([e.rows[i],e.rows[i+1],7,1.6]),y(t,a,1.8*e.length,.6,e)},disturb:y,resize:function(e,t){let a=e/(r||e),i=t/(d||t);for(let n of(r=e,d=t,m)){n.x*=a,n.y*=i,n.goalX*=a,n.goalY*=i;for(let e=0;e<48;e+=2)n.spine[e]*=a,n.spine[e+1]*=i;for(let e=0;e<360;e+=2)n.trail[e]*=a,n.trail[e+1]*=i;let e=n.size*h(r,d)/n.length;n.length*=e,n.cruise*=e,n.speed*=e,v(n)}}}}(r,f),m=I(a,p.count);if(!m)return;let x=matchMedia("(prefers-reduced-motion: reduce)"),g=0,v=0,b=40,y=!1,w=0,k=!1,M=1.25,j=()=>Math.max(1,Math.min(devicePixelRatio||1,M,Math.sqrt(9e5/Math.max(1,r*f)))),T=performance.now()+1500,_=[],N=()=>null!==m&&y&&!document.hidden&&(!x.matches||performance.now()<w);function A(e){if(g=0,!m||!N()){v=0;return}let t=v?Math.min((e-v)/1e3,.05):1/60;v?function(e,t){if(t<T||(_.push(e),_.length<60))return;let a=_.sort((e,t)=>e-t).slice(0,-4),i=a.reduce((e,t)=>e+t,0)/a.length;_.length=0,i<=19||1>=j()||(M=Math.max(1,j()-.25),m?.resize(r,f,j()),T=t+1500)}(e-v,e):T=Math.max(T,e+500),v=e,b+=t,p.update(t,b);let a=Math.min(6,Math.max(1,Math.ceil(240*t-.01))),i=Math.min(t/a,.004166666666666667);for(let e=1;e<=a;e++)p.emitRipples(b-t+t*e/a,e/a,i,m),m.step(i);E(),g=requestAnimationFrame(A)}function E(){m&&(p.writeVertices(m.vertices),m.render(b),k||(k=!0,a.style.opacity="1"))}let R=()=>{!g&&N()&&(g=requestAnimationFrame(A))},S=()=>{w=performance.now()+4e3,R()};function C(){r=t.clientWidth,f=t.clientHeight,m&&r&&f&&(p.resize(r,f),m.resize(r,f,j()),g||E())}let z=e=>{let t=a.getBoundingClientRect();return[(e.clientX-t.left)/t.width*r,(e.clientY-t.top)/t.height*f]},P=null;function L(e){if(!m||e.button>0)return;let[t,a]=z(e),i=p.hitTest(t,a);i?(p.scare(i,t,a),m.splash(t,a,7,1.4)):(m.splash(t,a,9,2.6),m.drop(t,a,3,.5),p.disturb(t,a,.3*r,.45)),P=[t,a],S()}function $(e){if(!m||!P)return;let[t,a]=z(e);8>Math.hypot(t-P[0],a-P[1])||(m.splash(t,a,6,.9),p.disturb(t,a,.2*r,.3),P=[t,a],S())}let D=()=>P=null;function F(e){e.preventDefault(),cancelAnimationFrame(g),g=0,m=null}function O(){m=I(a,p.count),C(),R()}_pondTrigger.current=(e,t)=>{if(!m)return;let a=e*r,i=t*f;m.splash(a,i,9,2.6),m.drop(a,i,3,.5),p.disturb(a,i,.3*r,.45),S()};let B=new ResizeObserver(C);B.observe(t);let U=new IntersectionObserver(([e])=>{y=e.isIntersecting,R()},{rootMargin:"40px"});U.observe(t),C(),E(),a.addEventListener("pointerdown",L),window.addEventListener("pointermove",$),window.addEventListener("pointerup",D),window.addEventListener("pointercancel",D),a.addEventListener("webglcontextlost",F),a.addEventListener("webglcontextrestored",O),document.addEventListener("visibilitychange",R),x.addEventListener("change",R);new MutationObserver(()=>{let _dk=document.documentElement.classList.contains("dark"),_tz=_dk?_darkZ:_lightZ,_tp=_dk?_darkP:_lightP;z[0]=_tz[0];z[1]=_tz[1];z[2]=_tz[2];P[0]=_tp[0];P[1]=_tp[1];P[2]=_tp[2];E();}).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
        canvas.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!m) return;
                const ax = (0.25 + 0.5 * Math.random()) * r;
                const ay = (0.25 + 0.5 * Math.random()) * f;
                m.splash(ax, ay, 9, 2.6);
                m.drop(ax, ay, 3, 0.5);
                p.disturb(ax, ay, 0.3 * r, 0.45);
                S();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootPond);
    } else {
        bootPond();
    }
})();
