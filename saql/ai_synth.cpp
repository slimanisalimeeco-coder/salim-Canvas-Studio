// Saql (صَقْل) — AI Parametric C++17 CAD Builder & 2x Supersampled GGX PBR Rasterizer
// Zero image generators, zero imported textures, zero external C++ libraries.
// Reads a validated line-oriented .cad specification, synthesizes a smooth indexed mesh,
// auto-grounds & auto-frames it, exports exact WebGL 2 JSON, and renders supersampled
// studio product photography frames using GGX PBR + 4-point softbox lighting + ACES.

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <limits>
#include <sstream>
#include <string>
#include <vector>

static constexpr float PI = 3.14159265358979323846f;

struct Vec3 {
  float x = 0, y = 0, z = 0;
  Vec3() = default;
  Vec3(float a, float b, float c) : x(a), y(b), z(c) {}
  Vec3 operator+(const Vec3& o) const { return {x + o.x, y + o.y, z + o.z}; }
  Vec3 operator-(const Vec3& o) const { return {x - o.x, y - o.y, z - o.z}; }
  Vec3 operator*(float s) const { return {x * s, y * s, z * s}; }
  Vec3 operator*(const Vec3& o) const { return {x * o.x, y * o.y, z * o.z}; }
  Vec3& operator+=(const Vec3& o) { x += o.x; y += o.y; z += o.z; return *this; }
};

inline float dot(const Vec3& a, const Vec3& b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline Vec3 cross(const Vec3& a, const Vec3& b) {
  return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
inline float length(const Vec3& v) { return std::sqrt(std::max(0.0f, dot(v, v))); }
inline Vec3 normalize(const Vec3& v) {
  float l = length(v);
  return l > 1e-6f ? v * (1.0f / l) : Vec3(0, 1, 0);
}
inline float clampf(float v, float lo, float hi) { return std::max(lo, std::min(hi, v)); }

static Vec3 rotateEulerXYZ(Vec3 p, Vec3 deg) {
  float rx = deg.x * PI / 180.0f;
  float ry = deg.y * PI / 180.0f;
  float rz = deg.z * PI / 180.0f;
  if (std::fabs(rx) > 1e-5f) {
    float c = std::cos(rx), s = std::sin(rx);
    p = {p.x, p.y * c - p.z * s, p.y * s + p.z * c};
  }
  if (std::fabs(ry) > 1e-5f) {
    float c = std::cos(ry), s = std::sin(ry);
    p = {p.x * c + p.z * s, p.y, -p.x * s + p.z * c};
  }
  if (std::fabs(rz) > 1e-5f) {
    float c = std::cos(rz), s = std::sin(rz);
    p = {p.x * c - p.y * s, p.x * s + p.y * c, p.z};
  }
  return p;
}

struct Vertex {
  Vec3 pos;
  Vec3 norm;
  int part = 0; // 0=body, 1=accent, 2=detail/glass, 3=emissive/highlight
};

struct Tri {
  int a, b, c;
  int part;
};

struct Mesh {
  std::vector<Vertex> verts;
  std::vector<Tri> tris;

  int addVert(Vec3 p, Vec3 n, int part) {
    verts.push_back({p, normalize(n), part});
    return static_cast<int>(verts.size()) - 1;
  }

  void addTri(int a, int b, int c, int part) {
    tris.push_back({a, b, c, part});
  }

  void addQuad(int a, int b, int c, int d, int part) {
    addTri(a, b, c, part);
    addTri(a, c, d, part);
  }

  void appendTransformed(const Mesh& sub, Vec3 pos, Vec3 rotDeg, Vec3 scale = Vec3(1, 1, 1)) {
    int offset = static_cast<int>(verts.size());
    for (const auto& v : sub.verts) {
      Vec3 sp = {v.pos.x * scale.x, v.pos.y * scale.y, v.pos.z * scale.z};
      Vec3 rp = rotateEulerXYZ(sp, rotDeg) + pos;
      Vec3 sn = {
        v.norm.x / std::max(0.01f, std::fabs(scale.x)),
        v.norm.y / std::max(0.01f, std::fabs(scale.y)),
        v.norm.z / std::max(0.01f, std::fabs(scale.z))
      };
      Vec3 rn = normalize(rotateEulerXYZ(sn, rotDeg));
      verts.push_back({rp, rn, v.part});
    }
    for (const auto& t : sub.tris) {
      tris.push_back({t.a + offset, t.b + offset, t.c + offset, t.part});
    }
  }

  void computeBounds(Vec3& bbMin, Vec3& bbMax) const {
    if (verts.empty()) {
      bbMin = Vec3(-0.5f, 0.0f, -0.5f);
      bbMax = Vec3(0.5f, 1.0f, 0.5f);
      return;
    }
    bbMin = verts[0].pos;
    bbMax = verts[0].pos;
    for (const auto& v : verts) {
      bbMin.x = std::min(bbMin.x, v.pos.x);
      bbMin.y = std::min(bbMin.y, v.pos.y);
      bbMin.z = std::min(bbMin.z, v.pos.z);
      bbMax.x = std::max(bbMax.x, v.pos.x);
      bbMax.y = std::max(bbMax.y, v.pos.y);
      bbMax.z = std::max(bbMax.z, v.pos.z);
    }
  }

  void normalizeGroundAndCenter(float targetMaxExtent = 1.65f) {
    if (verts.empty()) return;
    Vec3 mn, mx;
    computeBounds(mn, mx);
    Vec3 sz = mx - mn;
    float maxDim = std::max({sz.x, sz.y, sz.z, 0.001f});
    float scale = targetMaxExtent / maxDim;
    float cx = (mn.x + mx.x) * 0.5f;
    float cz = (mn.z + mx.z) * 0.5f;
    float minY = mn.y;
    for (auto& v : verts) {
      v.pos = {(v.pos.x - cx) * scale, (v.pos.y - minY) * scale, (v.pos.z - cz) * scale};
    }
  }

  void recomputeSmoothNormals(float creaseCos = 0.62f) {
    // Fast weighted face normal accumulation (keeps hard creases when angle exceeds threshold)
    std::vector<Vec3> fn(tris.size());
    for (size_t i = 0; i < tris.size(); ++i) {
      const auto& t = tris[i];
      Vec3 e1 = verts[t.b].pos - verts[t.a].pos;
      Vec3 e2 = verts[t.c].pos - verts[t.a].pos;
      fn[i] = cross(e1, e2);
    }
    std::vector<Vec3> acc(verts.size(), Vec3(0, 0, 0));
    for (size_t i = 0; i < tris.size(); ++i) {
      const auto& t = tris[i];
      acc[t.a] += fn[i];
      acc[t.b] += fn[i];
      acc[t.c] += fn[i];
    }
    for (size_t i = 0; i < verts.size(); ++i) {
      Vec3 orig = verts[i].norm;
      if (length(acc[i]) > 1e-7f) {
        Vec3 sm = normalize(acc[i]);
        if (length(orig) < 0.5f || dot(orig, sm) >= creaseCos) {
          verts[i].norm = sm;
        }
      }
    }
  }
};

// ── Procedural Primitives ────────────────────────────────────────────────────
static void addLatheLocal(Mesh& m, const std::vector<std::pair<float, float>>& profile, int segs, int part, bool capEnds = true) {
  segs = std::max(8, std::min(96, segs));
  int rows = static_cast<int>(profile.size());
  if (rows < 2) return;

  std::vector<std::pair<float, float>> prof = profile;
  if (capEnds) {
    if (prof.front().first > 0.002f) prof.insert(prof.begin(), {0.0f, prof.front().second});
    if (prof.back().first > 0.002f) prof.push_back({0.0f, prof.back().second});
  }
  rows = static_cast<int>(prof.size());
  int base = static_cast<int>(m.verts.size());

  for (int r = 0; r < rows; ++r) {
    float rad = std::max(0.0f, prof[r].first);
    float y = prof[r].second;
    // Estimate profile slope normal
    float dr = 0.0f, dy = 1.0f;
    if (r == 0) {
      dr = prof[1].first - prof[0].first;
      dy = prof[1].second - prof[0].second;
    } else if (r == rows - 1) {
      dr = prof[r].first - prof[r - 1].first;
      dy = prof[r].second - prof[r - 1].second;
    } else {
      dr = prof[r + 1].first - prof[r - 1].first;
      dy = prof[r + 1].second - prof[r - 1].second;
    }
    Vec3 pn2d = normalize({dy, -dr, 0.0f});
    for (int s = 0; s <= segs; ++s) {
      float ang = (2.0f * PI * s) / segs;
      float ca = std::cos(ang), sa = std::sin(ang);
      Vec3 n{pn2d.x * ca, pn2d.y, pn2d.x * sa};
      m.addVert({rad * ca, y, rad * sa}, n, part);
    }
  }
  int stride = segs + 1;
  for (int r = 0; r < rows - 1; ++r) {
    for (int s = 0; s < segs; ++s) {
      int a = base + r * stride + s;
      int b = a + 1;
      int c = base + (r + 1) * stride + s + 1;
      int d = base + (r + 1) * stride + s;
      m.addQuad(a, d, c, b, part);
    }
  }
}

static void addBeveledBoxLocal(Mesh& m, Vec3 half, float bevel, int part) {
  float hx = std::max(0.01f, half.x);
  float hy = std::max(0.01f, half.y);
  float hz = std::max(0.01f, half.z);
  float b = clampf(bevel, 0.002f, std::min({hx, hy, hz}) * 0.45f);

  // Build rounded box via superellipsoid grid for silky chamfered reflections
  int stacks = 12, slices = 24;
  float e = clampf(b / std::min({hx, hy, hz}) * 0.85f, 0.08f, 0.45f);
  auto spow = [](float v, float p) {
    return (v >= 0.0f ? 1.0f : -1.0f) * std::pow(std::max(0.0f, std::fabs(v)), p);
  };
  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= stacks; ++i) {
    float phi = -PI * 0.5f + (PI * i) / stacks;
    float cp = std::cos(phi), sp = std::sin(phi);
    for (int j = 0; j <= slices; ++j) {
      float theta = (2.0f * PI * j) / slices;
      float ct = std::cos(theta), st = std::sin(theta);
      float x = hx * spow(cp, e) * spow(ct, e);
      float y = hy * spow(sp, e);
      float z = hz * spow(cp, e) * spow(st, e);
      // Approximate smooth outward normal
      float nx = spow(cp, 2.0f - e) * spow(ct, 2.0f - e) / hx;
      float ny = spow(sp, 2.0f - e) / hy;
      float nz = spow(cp, 2.0f - e) * spow(st, 2.0f - e) / hz;
      m.addVert({x, y, z}, normalize({nx, ny, nz}), part);
    }
  }
  int stride = slices + 1;
  for (int i = 0; i < stacks; ++i) {
    for (int j = 0; j < slices; ++j) {
      int a = base + i * stride + j;
      int bIdx = a + 1;
      int c = base + (i + 1) * stride + j + 1;
      int d = base + (i + 1) * stride + j;
      m.addQuad(a, bIdx, c, d, part);
    }
  }
}

static void addCrispBoxLocal(Mesh& m, Vec3 half, int part) {
  float x = std::max(0.005f, half.x);
  float y = std::max(0.005f, half.y);
  float z = std::max(0.005f, half.z);
  struct Face { Vec3 n, v[4]; };
  Face faces[6] = {
    {{0, 0, 1}, {{-x,-y,z},{x,-y,z},{x,y,z},{-x,y,z}}},
    {{0, 0,-1}, {{x,-y,-z},{-x,-y,-z},{-x,y,-z},{x,y,-z}}},
    {{1, 0, 0}, {{x,-y,z},{x,-y,-z},{x,y,-z},{x,y,z}}},
    {{-1,0, 0}, {{-x,-y,-z},{-x,-y,z},{-x,y,z},{-x,y,-z}}},
    {{0, 1, 0}, {{-x,y,z},{x,y,z},{x,y,-z},{-x,y,-z}}},
    {{0,-1, 0}, {{-x,-y,-z},{x,-y,-z},{x,-y,z},{-x,-y,z}}},
  };
  for (const auto& f : faces) {
    int i0 = m.addVert(f.v[0], f.n, part);
    int i1 = m.addVert(f.v[1], f.n, part);
    int i2 = m.addVert(f.v[2], f.n, part);
    int i3 = m.addVert(f.v[3], f.n, part);
    m.addQuad(i0, i1, i2, i3, part);
  }
}

static void addCylinderLocal(Mesh& m, Vec3 p0, Vec3 p1, float r0, float r1, int segs, int part) {
  segs = std::max(8, std::min(72, segs));
  Vec3 axis = p1 - p0;
  float len = length(axis);
  if (len < 1e-5f) return;
  Vec3 up = axis * (1.0f / len);
  Vec3 helper = std::fabs(up.y) < 0.9f ? Vec3(0, 1, 0) : Vec3(1, 0, 0);
  Vec3 right = normalize(cross(up, helper));
  Vec3 fwd = cross(right, up);

  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= segs; ++i) {
    float a = (2.0f * PI * i) / segs;
    Vec3 dir = right * std::cos(a) + fwd * std::sin(a);
    Vec3 n = normalize(dir + up * ((r0 - r1) / len));
    m.addVert(p0 + dir * r0, n, part);
    m.addVert(p1 + dir * r1, n, part);
  }
  for (int i = 0; i < segs; ++i) {
    int a = base + i * 2;
    int b = a + 1;
    int c = a + 3;
    int d = a + 2;
    m.addQuad(a, d, c, b, part);
  }
  if (r0 > 0.002f) {
    int c0 = m.addVert(p0, up * -1.0f, part);
    for (int i = 0; i < segs; ++i) {
      float a0 = (2.0f * PI * i) / segs;
      float a1 = (2.0f * PI * (i + 1)) / segs;
      int v0 = m.addVert(p0 + (right * std::cos(a0) + fwd * std::sin(a0)) * r0, up * -1.0f, part);
      int v1 = m.addVert(p0 + (right * std::cos(a1) + fwd * std::sin(a1)) * r0, up * -1.0f, part);
      m.addTri(c0, v0, v1, part);
    }
  }
  if (r1 > 0.002f) {
    int c1 = m.addVert(p1, up, part);
    for (int i = 0; i < segs; ++i) {
      float a0 = (2.0f * PI * i) / segs;
      float a1 = (2.0f * PI * (i + 1)) / segs;
      int v0 = m.addVert(p1 + (right * std::cos(a0) + fwd * std::sin(a0)) * r1, up, part);
      int v1 = m.addVert(p1 + (right * std::cos(a1) + fwd * std::sin(a1)) * r1, up, part);
      m.addTri(c1, v1, v0, part);
    }
  }
}

static void addSphereLocal(Mesh& m, Vec3 radii, int stacks, int slices, int part) {
  stacks = std::max(8, std::min(40, stacks));
  slices = std::max(12, std::min(64, slices));
  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= stacks; ++i) {
    float phi = -PI * 0.5f + (PI * i) / stacks;
    float cp = std::cos(phi), sp = std::sin(phi);
    for (int j = 0; j <= slices; ++j) {
      float th = (2.0f * PI * j) / slices;
      float ct = std::cos(th), st = std::sin(th);
      Vec3 n{cp * ct, sp, cp * st};
      m.addVert({n.x * radii.x, n.y * radii.y, n.z * radii.z}, normalize({n.x / radii.x, n.y / radii.y, n.z / radii.z}), part);
    }
  }
  int stride = slices + 1;
  for (int i = 0; i < stacks; ++i) {
    for (int j = 0; j < slices; ++j) {
      int a = base + i * stride + j;
      int b = a + 1;
      int c = base + (i + 1) * stride + j + 1;
      int d = base + (i + 1) * stride + j;
      m.addQuad(a, b, c, d, part);
    }
  }
}

static void addTorusArcLocal(Mesh& m, float majorR, float minorR, float arcDeg, int majorSegs, int minorSegs, int part) {
  majorSegs = std::max(8, std::min(72, majorSegs));
  minorSegs = std::max(8, std::min(32, minorSegs));
  float arcRad = clampf(arcDeg, 15.0f, 360.0f) * PI / 180.0f;
  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= majorSegs; ++i) {
    float u = (arcRad * i) / majorSegs;
    float cu = std::cos(u), su = std::sin(u);
    Vec3 center{majorR * cu, 0.0f, majorR * su};
    Vec3 radial{cu, 0.0f, su};
    Vec3 up{0.0f, 1.0f, 0.0f};
    for (int j = 0; j <= minorSegs; ++j) {
      float v = (2.0f * PI * j) / minorSegs;
      Vec3 n = normalize(radial * std::cos(v) + up * std::sin(v));
      m.addVert(center + n * minorR, n, part);
    }
  }
  int stride = minorSegs + 1;
  for (int i = 0; i < majorSegs; ++i) {
    for (int j = 0; j < minorSegs; ++j) {
      int a = base + i * stride + j;
      int b = a + 1;
      int c = base + (i + 1) * stride + j + 1;
      int d = base + (i + 1) * stride + j;
      m.addQuad(a, d, c, b, part);
    }
  }
}

static Vec3 catmullRom(Vec3 p0, Vec3 p1, Vec3 p2, Vec3 p3, float t) {
  float t2 = t * t, t3 = t2 * t;
  return (p1 * 2.0f + (p2 - p0) * t + (p0 * 2.0f - p1 * 5.0f + p2 * 4.0f - p3) * t2 +
          (p0 * -1.0f + p1 * 3.0f - p2 * 3.0f + p3) * t3) * 0.5f;
}

static void addTubeLocal(Mesh& m, const std::vector<Vec3>& pts, float rStart, float rEnd, int segs, int rings, int part) {
  if (pts.size() < 2) return;
  segs = std::max(8, std::min(64, segs));
  rings = std::max(8, std::min(28, rings));
  std::vector<Vec3> samples;
  int n = static_cast<int>(pts.size());
  for (int i = 0; i <= segs; ++i) {
    float f = (static_cast<float>(i) / segs) * (n - 1);
    int idx = std::min(n - 2, static_cast<int>(f));
    float t = f - idx;
    Vec3 p0 = pts[std::max(0, idx - 1)];
    Vec3 p1 = pts[idx];
    Vec3 p2 = pts[idx + 1];
    Vec3 p3 = pts[std::min(n - 1, idx + 2)];
    samples.push_back(catmullRom(p0, p1, p2, p3, t));
  }
  int base = static_cast<int>(m.verts.size());
  Vec3 prevTang = normalize(samples[1] - samples[0]);
  Vec3 initHelper = std::fabs(prevTang.z) < 0.9f ? Vec3(0, 0, 1) : Vec3(0, 1, 0);
  Vec3 prevSide = normalize(cross(prevTang, initHelper));
  for (int i = 0; i <= segs; ++i) {
    float t = static_cast<float>(i) / segs;
    float r = rStart + (rEnd - rStart) * t;
    Vec3 tang = (i == 0) ? (samples[1] - samples[0]) : (i == segs ? samples[segs] - samples[segs - 1] : samples[i + 1] - samples[i - 1]);
    tang = normalize(tang);
    // Parallel-transport previous side vector so curves never twist/pinch
    Vec3 side = prevSide - tang * dot(prevSide, tang);
    if (length(side) < 1e-4f) {
      Vec3 h = std::fabs(tang.z) < 0.9f ? Vec3(0, 0, 1) : Vec3(0, 1, 0);
      side = cross(tang, h);
    }
    side = normalize(side);
    Vec3 up = normalize(cross(side, tang));
    prevSide = side;
    prevTang = tang;
    for (int j = 0; j <= rings; ++j) {
      float a = (2.0f * PI * j) / rings;
      Vec3 nm = normalize(side * std::cos(a) + up * std::sin(a));
      m.addVert(samples[i] + nm * r, nm, part);
    }
  }
  int stride = rings + 1;
  for (int i = 0; i < segs; ++i) {
    for (int j = 0; j < rings; ++j) {
      int a = base + i * stride + j;
      int b = a + 1;
      int c = base + (i + 1) * stride + j + 1;
      int d = base + (i + 1) * stride + j;
      m.addQuad(a, d, c, b, part);
    }
  }
}

static void addSquircleRingLocal(Mesh& m, float rx, float ry, float tube, float power, int segs, int rings, int part) {
  segs = std::max(16, std::min(64, segs));
  rings = std::max(8, std::min(24, rings));
  power = clampf(power, 0.25f, 1.5f);
  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= segs; ++i) {
    float u = (2.0f * PI * i) / segs;
    float cu = std::cos(u), su = std::sin(u);
    float sx = (cu >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(cu), power);
    float sy = (su >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(su), power);
    Vec3 center{sx * rx, sy * ry, 0.0f};
    Vec3 outDir = normalize({sx, sy, 0.0f});
    Vec3 fwd{0.0f, 0.0f, 1.0f};
    for (int j = 0; j <= rings; ++j) {
      float v = (2.0f * PI * j) / rings;
      Vec3 n = normalize(outDir * std::cos(v) + fwd * std::sin(v));
      m.addVert(center + n * tube, n, part);
    }
  }
  int stride = rings + 1;
  for (int i = 0; i < segs; ++i) {
    for (int j = 0; j < rings; ++j) {
      int a = base + i * stride + j;
      int b = a + 1;
      int c = base + (i + 1) * stride + j + 1;
      int d = base + (i + 1) * stride + j;
      m.addQuad(a, b, c, d, part);
    }
  }
}

// Millimeter-accurate marathon carbon-plate running shoe generator (C++17)
// Calibrated to real Nike Vaporfly 3/4 & Adidas Adios Pro 4/5 specs (US 9 / EU 42.5):
// Length = 300 mm, Forefoot Width = 108 mm, Heel Width = 76 mm, Midfoot Waist = 64 mm
// Heel Stack = 39 mm, Forefoot Stack = 31 mm (8 mm drop), Achilles Peak = 115 mm, Collar Dip = 83 mm
static void addSculptedRunnerShoeLocal(Mesh& m) {
  constexpr float L_MM = 300.0f;
  constexpr float SC   = 1.0f / 180.0f; // 300mm -> 1.667 normalized world length

  auto lerpf = [](float a, float b, float t) -> float {
    return a + (b - a) * t;
  };
  auto smoothstepf = [](float e0, float e1, float x) -> float {
    float t = clampf((x - e0) / (e1 - e0), 0.0f, 1.0f);
    return t * t * (3.0f - 2.0f * t);
  };
  auto evalCubicBezier2D = [](float z0, float y0, float z1, float y1,
                              float z2, float y2, float z3, float y3,
                              float s, float& outZ, float& outY) {
    float u = 1.0f - s;
    float b0 = u * u * u;
    float b1 = 3.0f * u * u * s;
    float b2 = 3.0f * u * s * s;
    float b3 = s * s * s;
    outZ = b0 * z0 + b1 * z1 + b2 * z2 + b3 * z3;
    outY = b0 * y0 + b1 * y1 + b2 * y2 + b3 * y3;
  };
  auto toWorld = [&](float xMm, float yMm, float zMm) -> Vec3 {
    return {(xMm - L_MM * 0.5f) * SC, yMm * SC, zMm * SC};
  };

  // Anatomical asymmetrical foot last axis (natural medial curve at midfoot, straighter forefoot)
  auto lastCenterZ = [](float u) -> float {
    return 9.2f * std::sin(PI * u) - 4.2f * std::sin(2.0f * PI * u);
  };

  // Real D-width marathon racing footprint half-width in mm
  auto footHalfW = [&](float u) -> float {
    float heel = 38.2f * std::exp(-std::pow((u - 0.145f) / 0.185f, 2.0f));
    float mid  = 31.8f * std::exp(-std::pow((u - 0.435f) / 0.215f, 2.0f));
    float ball = 54.0f * std::exp(-std::pow((u - 0.695f) / 0.215f, 2.0f));
    float w = std::max({heel, mid, ball, 28.0f});
    // Smooth elliptical athletic almond toe cap & rounded rear heel (zero pinch)
    float capF = (u > 0.77f) ? std::sqrt(clampf(1.0f - std::pow((u - 0.77f) / 0.236f, 2.0f), 0.015f, 1.0f)) : 1.0f;
    float capB = (u < 0.12f) ? std::sqrt(clampf(1.0f - std::pow((0.12f - u) / 0.126f, 2.0f), 0.025f, 1.0f)) : 1.0f;
    return std::max(6.5f, w * capF * capB);
  };

  // Sole ground rocker curve in mm: 14mm rear bevel lift -> flat stance -> 34mm forefoot spring
  auto rockerY = [](float u) -> float {
    float heelBevel = (u < 0.145f) ? 14.0f * std::pow((0.145f - u) / 0.145f, 1.85f) : 0.0f;
    float toeSpring = (u > 0.61f) ? 34.5f * std::pow((u - 0.61f) / 0.39f, 1.92f) : 0.0f;
    return heelBevel + toeSpring;
  };

  // Real ZoomX / Lightstrike Pro stack height (39mm heel, 31mm forefoot = 8mm drop)
  auto foamStackMM = [&](float u) -> float {
    float base = lerpf(39.0f, 31.0f, smoothstepf(0.14f, 0.74f, u));
    float heelFlare = (u < 0.105f) ? (1.0f - 0.44f * std::pow((0.105f - u) / 0.105f, 1.65f)) : 1.0f;
    float toeTaper  = (u > 0.76f) ? (1.0f - 0.58f * std::pow((u - 0.76f) / 0.24f, 1.55f)) : 1.0f;
    return std::max(11.5f, base * heelFlare * toeTaper);
  };

  // Outer upper height (mm above footbed surface) — C1 continuous aerodynamic Vaporfly/Adios slope
  auto upperHMM = [&](float u) -> float {
    // Rear heel peak (115mm total) -> malleolus collar dip -> throat apex -> smooth concave-free vamp -> almond toe
    float hBack = lerpf(75.0f, 44.0f, smoothstepf(0.085f, 0.235f, u));
    float hRise = lerpf(hBack, 67.0f, smoothstepf(0.220f, 0.375f, u));
    // Single silky continuous athletic slope from throat (67mm) -> instep (44mm) -> ball (31mm) -> toe (23mm)
    float tVamp = clampf((u - 0.375f) / (0.900f - 0.375f), 0.0f, 1.0f);
    float sVamp = tVamp * tVamp * (3.0f - 2.0f * tVamp);
    float hVamp = lerpf(67.0f, 29.0f, 0.72f * tVamp + 0.28f * sVamp);
    float h = (u < 0.375f) ? hRise : hVamp;
    if (u > 0.875f) {
      h *= std::sqrt(clampf(1.0f - std::pow((u - 0.875f) / 0.118f, 2.0f), 0.03f, 1.0f));
    }
    if (u < 0.072f) {
      h *= std::sqrt(clampf(1.0f - std::pow((0.072f - u) / 0.076f, 2.0f), 0.08f, 1.0f));
    }
    return std::max(8.0f, h);
  };

  // Evaluate closed half-cross-section width Z at height fraction yFrac in [0, 1] for flush surface bonding
  auto evalUpperClosedSurface = [&](float u, float p, float& outZ, float& outY) {
    float hw = footHalfW(u) * 0.905f;
    float yBed = rockerY(u) + 3.2f + foamStackMM(u) * 0.88f;
    float upH = upperHMM(u);
    if (p <= 0.45f) {
      float s = p / 0.45f;
      evalCubicBezier2D(
        0.0f,          yBed - 4.5f,
        hw * 0.98f,    yBed - 4.5f,
        hw * 1.01f,    yBed + upH * 0.22f,
        hw * 0.88f,    yBed + upH * 0.52f,
        s, outZ, outY);
    } else {
      float s = (p - 0.45f) / 0.55f;
      evalCubicBezier2D(
        hw * 0.88f,    yBed + upH * 0.52f,
        hw * 0.72f,    yBed + upH * 0.86f,
        hw * 0.34f,    yBed + upH * 1.00f,
        0.0f,          yBed + upH * 1.00f,
        s, outZ, outY);
    }
  };

  // Outward-wound closed loft with exact analytical finite-difference normals (zero faceted stripes)
  auto addClosedLoft = [&](int uSegs, int vSegs, int part, auto evalSlice) {
    int base = static_cast<int>(m.verts.size());
    constexpr float epsU = 0.0025f;
    constexpr float epsT = 0.0025f;
    for (int i = 0; i <= uSegs; ++i) {
      float u = static_cast<float>(i) / uSegs;
      float u0 = std::max(0.0f, u - epsU);
      float u1 = std::min(1.0f, u + epsU);
      for (int j = 0; j <= vSegs; ++j) {
        float t = static_cast<float>(j) / vSegs;
        float t0 = t - epsT; if (t0 < 0.0f) t0 += 1.0f;
        float t1 = t + epsT; if (t1 > 1.0f) t1 -= 1.0f;
        Vec3 p = evalSlice(u, t);
        Vec3 du = evalSlice(u1, t) - evalSlice(u0, t);
        Vec3 dv = evalSlice(u, t1) - evalSlice(u, t0);
        Vec3 n = cross(du, dv);
        if (length(n) < 1e-6f) n = {u > 0.5f ? 1.0f : -1.0f, 0.0f, 0.0f};
        m.addVert(p, normalize(n), part);
      }
    }
    int stride = vSegs + 1;
    for (int i = 0; i < uSegs; ++i) {
      for (int j = 0; j < vSegs; ++j) {
        int a = base + i * stride + j;
        int b = a + 1;
        int c = base + (i + 1) * stride + j + 1;
        int d = base + (i + 1) * stride + j;
        m.addQuad(a, d, c, b, part);
      }
    }
    for (int endIdx : {0, uSegs}) {
      Vec3 cPos{0, 0, 0};
      for (int j = 0; j < vSegs; ++j) cPos += m.verts[base + endIdx * stride + j].pos;
      cPos = cPos * (1.0f / vSegs);
      Vec3 cN = endIdx == 0 ? Vec3(-1, 0, 0) : Vec3(1, 0, 0);
      int ci = m.addVert(cPos, cN, part);
      for (int j = 0; j < vSegs; ++j) {
        int v0 = base + endIdx * stride + j;
        int v1 = base + endIdx * stride + j + 1;
        if (endIdx == 0) m.addTri(ci, v0, v1, part);
        else m.addTri(ci, v1, v0, part);
      }
    }
  };

  // 1) Waffle Carbon Rubber Outsole Tread (part 1, 4.0 mm)
  addClosedLoft(52, 22, 1, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.025f, 0.992f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float hw = footHalfW(u) * 1.03f;
    float yb = rockerY(u);
    float th = 4.2f;
    float ang = 2.0f * PI * (t - 0.25f);
    float ca = std::cos(ang), sa = std::sin(ang);
    float sqZ = (ca >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(ca), 0.44f);
    float sqY = (sa >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(sa), 0.44f);
    return toWorld(x, yb + (sqY * 0.5f + 0.5f) * th, cz + sqZ * hw);
  });

  // 2) Sculpted ZoomX / Lightstrike Pro Rocker Midsole (part 0, 39mm heel -> 31mm forefoot)
  addClosedLoft(58, 26, 0, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.002f, 0.996f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float hw = footHalfW(u) * 1.06f;
    float yb = rockerY(u) + 3.2f;
    float th = foamStackMM(u);
    float ang = 2.0f * PI * (t - 0.25f);
    float ca = std::cos(ang), sa = std::sin(ang);
    float sqZ = (ca >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(ca), 0.52f);
    float sqY = (sa >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(sa), 0.55f);
    float flare = sa < -0.1f ? 1.05f : (sa > 0.4f ? 0.94f : 1.0f);
    float archCarve = (u > 0.24f && u < 0.62f && std::fabs(sa) < 0.35f)
                    ? -2.8f * std::sin(PI * (u - 0.24f) / 0.38f) : 0.0f;
    return toWorld(x, yb + (sqY * 0.5f + 0.5f) * th, cz + sqZ * (hw * flare + archCarve));
  });

  // 3) Sculpted Exposed Carbon Propulsion Arch Inlay Window along Midfoot (part 1)
  addClosedLoft(30, 14, 1, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.26f, 0.62f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float archBulge = std::sin(PI * uRaw);
    float hw = footHalfW(u) * (0.98f + 0.068f * archBulge);
    float yPlate = rockerY(u) + 3.2f + foamStackMM(u) * lerpf(0.42f, 0.28f, uRaw);
    float ang = 2.0f * PI * (t - 0.25f);
    return toWorld(x, yPlate + std::sin(ang) * (1.2f + 1.4f * archBulge), cz + std::cos(ang) * hw);
  });

  // 4) Anatomical Engineered Knit Upper with Seamless Cubic-Bezier Collar & Almond Toe (part 2)
  addClosedLoft(84, 44, 2, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.055f, 0.978f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float hw = footHalfW(u) * 0.905f;
    float yBed = rockerY(u) + 3.2f + foamStackMM(u) * 0.88f;
    float upH = upperHMM(u);

    float openMask = smoothstepf(0.068f, 0.132f, u) * (1.0f - smoothstepf(0.320f, 0.390f, u));
    float yCollarDip = 24.0f * std::sin(PI * clampf((u - 0.068f) / 0.322f, 0.0f, 1.0f));
    float yRim = yBed + std::max(38.0f, upH - yCollarDip * 0.55f);

    float side = (t <= 0.5f) ? 1.0f : -1.0f;
    float p = (t <= 0.5f) ? (t * 2.0f) : ((1.0f - t) * 2.0f);

    float zClosed = 0.0f, yClosed = 0.0f;
    evalUpperClosedSurface(u, p, zClosed, yClosed);

    float zOpen = 0.0f, yOpen = 0.0f;
    if (p <= 0.45f) {
      float s = p / 0.45f;
      evalCubicBezier2D(
        0.0f,          yBed - 4.5f,
        hw * 0.98f,    yBed - 4.5f,
        hw * 0.98f,    yBed + (yRim - yBed) * 0.35f,
        hw * 0.84f,    yBed + (yRim - yBed) * 0.78f,
        s, zOpen, yOpen);
    } else if (p <= 0.72f) {
      float s = (p - 0.45f) / 0.27f;
      evalCubicBezier2D(
        hw * 0.84f,    yBed + (yRim - yBed) * 0.78f,
        hw * 0.76f,    yRim + 3.5f,
        hw * 0.60f,    yRim + 3.5f,
        hw * 0.56f,    yRim - 6.0f,
        s, zOpen, yOpen);
    } else {
      float s = (p - 0.72f) / 0.28f;
      evalCubicBezier2D(
        hw * 0.56f,    yRim - 6.0f,
        hw * 0.50f,    yBed + 14.0f,
        hw * 0.26f,    yBed + 5.0f,
        0.0f,          yBed + 5.0f,
        s, zOpen, yOpen);
    }

    float zOut = lerpf(zClosed, zOpen, openMask);
    float yOut = lerpf(yClosed, yOpen, openMask);
    return toWorld(x, yOut, cz + side * zOut);
  });

  // 5) Dark Cushioned Footbed & Heel Cavity Liner (part 1)
  addClosedLoft(22, 16, 1, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.11f, 0.38f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float hw = footHalfW(u) * 0.54f;
    float yBed = rockerY(u) + 3.2f + foamStackMM(u) * 0.88f;
    float ang = 2.0f * PI * (t - 0.25f);
    return toWorld(x, yBed + 3.5f + std::sin(ang) * 2.5f, cz + std::cos(ang) * hw);
  });

  // 6) Sleek Contoured Knit Racing Tongue emerging smoothly out of Instep Throat (part 2)
  addClosedLoft(28, 22, 2, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.295f, 0.525f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float tipTaper = smoothstepf(0.0f, 0.14f, uRaw);
    float w = lerpf(11.0f, 20.5f, tipTaper) * lerpf(1.0f, 0.88f, uRaw);
    float yBed = rockerY(u) + 3.2f + foamStackMM(u) * 0.88f;
    // Crest emerges cleanly up at collar throat (u=0.30) then settles UNDER vamp/laces for u > 0.37!
    float yTop = yBed + upperHMM(u) + lerpf(9.5f, -4.5f, smoothstepf(0.05f, 0.55f, uRaw));
    float ang = 2.0f * PI * (t - 0.25f);
    float ca = std::cos(ang), sa = std::sin(ang);
    return toWorld(x, yTop - ca * ca * 4.5f + sa * (3.2f + 1.5f * tipTaper), cz + ca * w);
  });

  // 7) Flush Center Tongue Badge Stripe sitting squarely on top surface of Tongue tip (part 1)
  addClosedLoft(12, 12, 1, [&](float uRaw, float t) -> Vec3 {
    float u = lerpf(0.305f, 0.352f, uRaw);
    float x = u * L_MM;
    float cz = lastCenterZ(u);
    float yBed = rockerY(u) + 3.2f + foamStackMM(u) * 0.88f;
    float yTop = yBed + upperHMM(u) + lerpf(11.8f, 6.2f, uRaw);
    float w = 8.5f * std::sin(PI * clampf(0.15f + 0.70f * uRaw, 0.1f, 0.9f));
    float ang = 2.0f * PI * (t - 0.25f);
    return toWorld(x, yTop + std::sin(ang) * 1.4f, cz + std::cos(ang) * w);
  });

  // 8) Snug 5-Pair Athletic Criss-Cross Laces resting directly on Top Vamp Surface (part 3)
  float laceU[5] = {0.39f, 0.455f, 0.52f, 0.585f, 0.65f};
  for (int li = 0; li < 5; ++li) {
    float u = laceU[li];
    float x0 = (u - 0.022f) * L_MM;
    float x1 = (u + 0.022f) * L_MM;
    float xm = u * L_MM;
    float cz = lastCenterZ(u);
    float zSide0 = 0.0f, ySide0 = 0.0f, zSide1 = 0.0f, ySide1 = 0.0f, zTop = 0.0f, yCrown = 0.0f;
    evalUpperClosedSurface(u - 0.022f, 0.76f, zSide0, ySide0);
    evalUpperClosedSurface(u + 0.022f, 0.76f, zSide1, ySide1);
    evalUpperClosedSurface(u,          1.00f, zTop,   yCrown);
    addTubeLocal(m,
      {toWorld(x0, ySide0 + 1.5f, cz + zSide0), toWorld(xm, yCrown + 2.4f, cz), toWorld(x1, ySide1 + 1.5f, cz - zSide1)},
      2.2f * SC, 2.2f * SC, 14, 8, 3);
    addTubeLocal(m,
      {toWorld(x0, ySide0 + 1.5f, cz - zSide0), toWorld(xm, yCrown + 3.8f, cz), toWorld(x1, ySide1 + 1.5f, cz + zSide1)},
      2.2f * SC, 2.2f * SC, 14, 8, 3);
  }

  // 9) High-Contrast Swept Aerodynamic Quarter Speed-Wing Emblem bonded flush on exact Upper Contour (part 1)
  for (float sgn : {-1.0f, 1.0f}) {
    std::vector<Vec3> wingPts;
    float uPts[7] = {0.16f, 0.28f, 0.42f, 0.56f, 0.68f, 0.76f, 0.82f};
    float pPts[7] = {0.50f, 0.45f, 0.42f, 0.42f, 0.46f, 0.52f, 0.58f};
    for (int wi = 0; wi < 7; ++wi) {
      float zSurf = 0.0f, ySurf = 0.0f;
      evalUpperClosedSurface(uPts[wi], pPts[wi], zSurf, ySurf);
      float cz = lastCenterZ(uPts[wi]);
      wingPts.push_back(toWorld(uPts[wi] * L_MM, ySurf, cz + sgn * (zSurf * 0.995f)));
    }
    addTubeLocal(m, wingPts, 4.4f * SC, 1.5f * SC, 34, 10, 1);
  }

  // 10) Rear Woven Achilles Pull-Tab Loop (part 1)
  addTubeLocal(m,
    {toWorld(0.085f * L_MM, rockerY(0.085f) + 39.0f + 65.0f, 0.0f),
     toWorld(0.052f * L_MM, rockerY(0.052f) + 39.0f + 75.0f, 0.0f),
     toWorld(0.088f * L_MM, rockerY(0.088f) + 39.0f + 73.0f, 0.0f)},
    2.4f * SC, 2.0f * SC, 16, 10, 1);
}

// ── Load .cad specification into Mesh ────────────────────────────────────────
static bool loadCadSpec(const std::string& path, Mesh& outMesh, int* outMatType = nullptr) {
  std::ifstream in(path);
  if (!in) {
    std::cerr << "Cannot open CAD spec: " << path << "\n";
    return false;
  }
  std::string line;
  while (std::getline(in, line)) {
    if (line.empty()) continue;
    if (line[0] == '#') {
      if (outMatType && line.rfind("# MATTYPE ", 0) == 0) {
        try { *outMatType = std::stoi(line.substr(10)); } catch (...) {}
      }
      continue;
    }
    std::istringstream ss(line);
    std::string type;
    ss >> type;
    int part = 0;
    Vec3 pos{0, 0, 0}, rot{0, 0, 0};

    Mesh sub;
    if (type == "LATHE") {
      int segs = 40, count = 0;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> segs >> count;
      std::vector<std::pair<float, float>> prof;
      for (int i = 0; i < count && i < 32; ++i) {
        float r = 0.2f, y = 0.0f;
        if (ss >> r >> y) prof.push_back({std::max(0.0f, r), y});
      }
      if (prof.size() >= 2) addLatheLocal(sub, prof, segs, part, true);
    } else if (type == "BBOX") {
      Vec3 half{0.3f, 0.3f, 0.3f};
      float bevel = 0.05f;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> half.x >> half.y >> half.z >> bevel;
      addBeveledBoxLocal(sub, half, bevel, part);
    } else if (type == "BOX") {
      Vec3 half{0.3f, 0.3f, 0.3f};
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> half.x >> half.y >> half.z;
      addCrispBoxLocal(sub, half, part);
    } else if (type == "CYL") {
      Vec3 p0{0, 0, 0}, p1{0, 1, 0};
      float r0 = 0.2f, r1 = 0.2f;
      int segs = 32;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z
         >> p0.x >> p0.y >> p0.z >> p1.x >> p1.y >> p1.z >> r0 >> r1 >> segs;
      addCylinderLocal(sub, p0, p1, std::max(0.0f, r0), std::max(0.0f, r1), segs, part);
    } else if (type == "SPHERE") {
      Vec3 rad{0.3f, 0.3f, 0.3f};
      int stacks = 18, slices = 32;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> rad.x >> rad.y >> rad.z >> stacks >> slices;
      addSphereLocal(sub, rad, stacks, slices, part);
    } else if (type == "TORUS") {
      float majR = 0.4f, minR = 0.06f, arc = 360.0f;
      int majS = 40, minS = 18;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> majR >> minR >> arc >> majS >> minS;
      addTorusArcLocal(sub, std::max(0.02f, majR), std::max(0.005f, minR), arc, majS, minS, part);
    } else if (type == "TUBE") {
      float r0 = 0.05f, r1 = 0.05f;
      int segs = 28, rings = 14, count = 0;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> r0 >> r1 >> segs >> rings >> count;
      std::vector<Vec3> pts;
      for (int i = 0; i < count && i < 16; ++i) {
        Vec3 pt;
        if (ss >> pt.x >> pt.y >> pt.z) pts.push_back(pt);
      }
      if (pts.size() >= 2) addTubeLocal(sub, pts, std::max(0.005f, r0), std::max(0.005f, r1), segs, rings, part);
    } else if (type == "SQUIRCLE") {
      float rx = 0.4f, ry = 0.3f, tube = 0.05f, power = 0.72f;
      int segs = 36, rings = 12;
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z >> rx >> ry >> tube >> power >> segs >> rings;
      addSquircleRingLocal(sub, std::max(0.05f, rx), std::max(0.05f, ry), std::max(0.005f, tube), power, segs, rings, part);
    } else if (type == "SHOE") {
      ss >> part >> pos.x >> pos.y >> pos.z >> rot.x >> rot.y >> rot.z;
      addSculptedRunnerShoeLocal(sub);
    }

    if (!sub.verts.empty()) {
      outMesh.appendTransformed(sub, pos, rot);
    }
  }

  if (outMesh.verts.empty()) {
    std::cerr << "CAD spec produced empty mesh\n";
    return false;
  }
  outMesh.normalizeGroundAndCenter(1.65f);
  outMesh.recomputeSmoothNormals(0.55f);
  return true;
}

static void exportMeshJson(const Mesh& m, const std::string& path) {
  std::ofstream out(path);
  out << std::fixed << std::setprecision(4);
  out << "{\"positions\":[";
  for (size_t i = 0; i < m.verts.size(); ++i) {
    if (i) out << ",";
    out << m.verts[i].pos.x << "," << m.verts[i].pos.y << "," << m.verts[i].pos.z;
  }
  out << "],\"normals\":[";
  for (size_t i = 0; i < m.verts.size(); ++i) {
    if (i) out << ",";
    out << m.verts[i].norm.x << "," << m.verts[i].norm.y << "," << m.verts[i].norm.z;
  }
  out << "],\"parts\":[";
  for (size_t i = 0; i < m.verts.size(); ++i) {
    if (i) out << ",";
    out << m.verts[i].part;
  }
  out << "],\"indices\":[";
  for (size_t i = 0; i < m.tris.size(); ++i) {
    if (i) out << ",";
    out << m.tris[i].a << "," << m.tris[i].b << "," << m.tris[i].c;
  }
  out << "],\"vertexCount\":" << m.verts.size() << ",\"triangleCount\":" << m.tris.size() << "}";
}

// ── Blender Principled BSDF Procedural 3D Noise & Surface Library ───────────
static inline float fractf(float x) { return x - std::floor(x); }
static inline float lerpf(float a, float b, float t) { return a + (b - a) * t; }
static inline Vec3 lerp3(Vec3 a, Vec3 b, float t) {
  return {a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t};
}

static inline float hash31(int ix, int iy, int iz) {
  uint32_t n = static_cast<uint32_t>(ix) * 374761393u +
               static_cast<uint32_t>(iy) * 668265263u +
               static_cast<uint32_t>(iz) * 2147483647u;
  n = (n ^ (n >> 13)) * 1274126177u;
  return static_cast<float>((n ^ (n >> 16)) & 0x00ffffffu) * (1.0f / 16777216.0f);
}

static inline Vec3 hash33(int ix, int iy, int iz) {
  return {
    hash31(ix, iy, iz),
    hash31(ix + 31, iy + 17, iz + 53),
    hash31(ix + 97, iy + 61, iz + 113)
  };
}

static float noise3(Vec3 p) {
  int ix = static_cast<int>(std::floor(p.x));
  int iy = static_cast<int>(std::floor(p.y));
  int iz = static_cast<int>(std::floor(p.z));
  float fx = p.x - ix, fy = p.y - iy, fz = p.z - iz;
  float ux = fx * fx * (3.0f - 2.0f * fx);
  float uy = fy * fy * (3.0f - 2.0f * fy);
  float uz = fz * fz * (3.0f - 2.0f * fz);
  float n000 = hash31(ix, iy, iz), n100 = hash31(ix + 1, iy, iz);
  float n010 = hash31(ix, iy + 1, iz), n110 = hash31(ix + 1, iy + 1, iz);
  float n001 = hash31(ix, iy, iz + 1), n101 = hash31(ix + 1, iy, iz + 1);
  float n011 = hash31(ix, iy + 1, iz + 1), n111 = hash31(ix + 1, iy + 1, iz + 1);
  float nx00 = lerpf(n000, n100, ux), nx10 = lerpf(n010, n110, ux);
  float nx01 = lerpf(n001, n101, ux), nx11 = lerpf(n011, n111, ux);
  return lerpf(lerpf(nx00, nx10, uy), lerpf(nx01, nx11, uy), uz);
}

static float fbm3(Vec3 p) {
  float val = 0.0f;
  float amp = 0.5f;
  for (int i = 0; i < 3; ++i) {
    val += amp * noise3(p);
    p = {p.x * 2.07f + 1.3f, p.y * 2.03f - 0.7f, p.z * 2.11f + 2.1f};
    amp *= 0.5f;
  }
  return val;
}

// Fast 2x2x2 jittered Voronoi F1 (exact when jitter is bounded in [0.15, 0.85])
static void voronoi3(Vec3 p, float& outF1, float& outCell) {
  int bx = static_cast<int>(std::floor(p.x - 0.5f));
  int by = static_cast<int>(std::floor(p.y - 0.5f));
  int bz = static_cast<int>(std::floor(p.z - 0.5f));
  float minD2 = 1e9f;
  float bestId = 0.0f;
  for (int dz = 0; dz <= 1; ++dz) {
    for (int dy = 0; dy <= 1; ++dy) {
      for (int dx = 0; dx <= 1; ++dx) {
        int cx = bx + dx, cy = by + dy, cz = bz + dz;
        Vec3 rnd = hash33(cx, cy, cz);
        Vec3 fp = {
          cx + 0.16f + 0.68f * rnd.x,
          cy + 0.16f + 0.68f * rnd.y,
          cz + 0.16f + 0.68f * rnd.z
        };
        Vec3 d = fp - p;
        float d2 = dot(d, d);
        if (d2 < minD2) {
          minD2 = d2;
          bestId = rnd.x;
        }
      }
    }
  }
  outF1 = std::sqrt(minD2);
  outCell = bestId;
}

// Procedural height sampler per Blender Material Type (calibrated for clean micro-surface normals)
static float evalSurfaceHeight(Vec3 wp, int part, int matType) {
  if (matType == 1) {
    // Pastry: Voronoi organic dimpled crust (part 0), glassy syrup glaze (part 1), sesame seeds (part 3)
    if (part == 1) return 0.035f * fbm3(wp * 8.0f);
    if (part == 3) return 0.025f * fbm3(wp * 20.0f);
    float f1 = 0.0f, cid = 0.0f;
    voronoi3(wp * 11.5f, f1, cid);
    float ridge = clampf(1.0f - f1 * 1.32f, 0.0f, 1.0f);
    return ridge * ridge * 0.28f + fbm3(wp * 14.0f) * 0.16f;
  }
  if (matType == 2) {
    // Footwear: 2x2 twill carbon outsole (part 1), fine porous EVA foam (part 0), engineered knit (part 2)
    if (part == 1) {
      float u = (wp.x + wp.z) * 32.0f, v = (wp.x - wp.z) * 32.0f;
      int iu = static_cast<int>(std::floor(u)), iv = static_cast<int>(std::floor(v));
      float fu = fractf(u) - 0.5f, fv = fractf(v) - 0.5f;
      bool over = ((iu + iv * 2) & 3) < 2;
      return (over ? (0.45f - fu * fu * 1.1f) : (0.45f - fv * fv * 1.1f)) * 0.18f;
    }
    if (part == 0) {
      float f1 = 0.0f, cid = 0.0f;
      voronoi3(wp * 22.0f, f1, cid);
      return -clampf(0.55f - f1, 0.0f, 0.55f) * 0.18f + fbm3(wp * 14.0f) * 0.08f;
    }
    float knitRib = std::sin(wp.x * 165.0f) * 0.04f + std::sin(wp.z * 165.0f) * 0.03f;
    return knitRib + fbm3(wp * 26.0f) * 0.055f;
  }
  if (matType == 3) {
    // Satin anodized aluminum shell (nearly smooth), subtle protein leather ear cushions (part 2)
    if (part == 2) {
      float f1 = 0.0f, cid = 0.0f;
      voronoi3(wp * 26.0f, f1, cid);
      return fbm3(wp * 24.0f) * 0.14f - f1 * 0.06f;
    }
    if (part == 1) {
      float ang = std::atan2(wp.x, wp.z);
      return 0.045f * std::sin(ang * 48.0f) + 0.03f * noise3(wp * 28.0f);
    }
    return 0.025f * noise3({wp.x * 36.0f, wp.y * 36.0f, wp.z * 36.0f});
  }
  if (matType == 4) {
    // Frosted Glass + localized smooth condensation droplets + fluted cap
    if (part == 1 && wp.y > 0.72f) {
      float ang = std::atan2(wp.x, wp.z);
      return 0.16f * std::sin(ang * 40.0f);
    }
    if (part == 3 && wp.y < 0.74f) return 0.035f * fbm3(wp * 28.0f);
    float f1 = 0.0f, cid = 0.0f;
    voronoi3(wp * 16.5f, f1, cid);
    float drop = clampf(1.0f - f1 * 3.4f, 0.0f, 1.0f);
    return (cid > 0.45f ? drop * drop * 0.42f : 0.0f);
  }
  if (matType == 5) {
    // Stoneware Ceramic: gentle wheel-turned horizontal grooves + fine mineral specks
    float wheel = std::sin(wp.y * 68.0f + fbm3(wp * 4.5f) * 2.0f) * 0.10f;
    float f1 = 0.0f, cid = 0.0f;
    voronoi3(wp * 24.0f, f1, cid);
    float pore = (cid < 0.18f && f1 < 0.25f) ? -0.14f : 0.0f;
    return wheel + pore + 0.07f * fbm3(wp * 14.0f);
  }
  // 0: Machined Brushed Titanium & Guilloché dial (sleek micro-anisotropy, zero bark texture!)
  if (part == 2) {
    float r = std::hypot(wp.x, wp.z);
    return 0.055f * std::sin(r * 96.0f);
  }
  float theta = std::atan2(wp.x, wp.z);
  return 0.038f * noise3({theta * 7.0f, wp.y * 46.0f, wp.x * 6.0f});
}

static Vec3 perturbNormalBlender(Vec3 wp, Vec3 n, int part, int matType, float bumpStrength) {
  if (bumpStrength <= 1e-4f) return n;
  const float e = 0.009f;
  float h0 = evalSurfaceHeight(wp, part, matType);
  float hx = evalSurfaceHeight(wp + Vec3(e, 0, 0), part, matType);
  float hy = evalSurfaceHeight(wp + Vec3(0, e, 0), part, matType);
  float hz = evalSurfaceHeight(wp + Vec3(0, 0, e), part, matType);
  Vec3 grad{(hx - h0) / e, (hy - h0) / e, (hz - h0) / e};
  Vec3 surfGrad = grad - n * dot(grad, n);
  return normalize(n - surfGrad * bumpStrength);
}

// ── 2x2 Supersampled Blender Principled BSDF Software Rasterizer ───────────
struct RenderConfig {
  int width = 640;
  int height = 420;
  Vec3 eyeDir{0.58f, 0.36f, 0.72f};
  float distScale = 1.0f;
  float fovDeg = 34.0f;
  Vec3 bodyColor{0.14f, 0.15f, 0.18f};
  Vec3 accentColor{0.85f, 0.65f, 0.28f};
  Vec3 detailColor{0.90f, 0.88f, 0.82f};
  float metalness = 0.72f;
  float roughness = 0.26f;
  Vec3 bgTop{0.07f, 0.08f, 0.11f};
  Vec3 bgBottom{0.02f, 0.024f, 0.036f};
  float emissiveStrength = 0.55f;
  int matType = -1; // -1=auto from filename, 0=brushed_metal, 1=pastry, 2=knit_carbon, 3=anodized, 4=frosted_glass, 5=ceramic
};

static Vec3 acesTonemap(Vec3 x) {
  auto f = [](float v) {
    float a = 2.51f, b = 0.03f, c = 2.43f, d = 0.59f, e = 0.14f;
    return clampf((v * (a * v + b)) / (v * (c * v + d) + e), 0.0f, 1.0f);
  };
  return {f(x.x), f(x.y), f(x.z)};
}

static float ggxDistribution(float ndh, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndh * ndh) * (a2 - 1.0f) + 1.0f;
  return a2 / std::max(1e-5f, PI * d * d);
}

static float ggxAnisoD(Vec3 n, Vec3 h, Vec3 t, Vec3 b, float ax, float ay) {
  float ndh = std::max(0.001f, dot(n, h));
  float tdh = dot(t, h);
  float bdh = dot(b, h);
  float d = (tdh * tdh) / (ax * ax) + (bdh * bdh) / (ay * ay) + ndh * ndh;
  return 1.0f / std::max(1e-5f, PI * ax * ay * d * d);
}

static float schlickSmithG1(float ndv, float rough) {
  float k = ((rough + 1.0f) * (rough + 1.0f)) / 8.0f;
  return ndv / std::max(1e-4f, ndv * (1.0f - k) + k);
}

static Vec3 reflectVec(Vec3 v, Vec3 n) {
  return n * (2.0f * dot(v, n)) - v;
}

// Analytical Blender Studio HDRI / Softbox Tent Environment Reflection
static Vec3 evalBlenderStudioEnv(Vec3 dir, float rough, Vec3 bgTopLin, Vec3 bgBotLin, Vec3 accentLin) {
  float y = dir.y * 0.5f + 0.5f;
  Vec3 grad = lerp3(bgBotLin * 0.85f, bgTopLin * 2.45f, y);
  float sharp = clampf(1.0f - rough * 1.15f, 0.05f, 1.0f);
  // Overhead architectural strip softbox
  float topBox = std::pow(clampf(dir.y, 0.0f, 1.0f), lerp3({3.0f,0,0}, {24.0f,0,0}, sharp).x)
               * std::exp(-dir.z * dir.z * (1.5f + 8.0f * sharp));
  // Key curved studio scrim (right-front)
  float keyScrim = std::pow(clampf(dot(dir, normalize({0.64f, 0.42f, 0.64f})), 0.0f, 1.0f), 2.5f + 18.0f * sharp);
  // Cool rim kicker (left-back)
  float rimScrim = std::pow(clampf(dot(dir, normalize({-0.78f, 0.34f, -0.52f})), 0.0f, 1.0f), 3.0f + 14.0f * sharp);
  // Warm horizon floor bounce
  float horizon = std::exp(-dir.y * dir.y * 10.0f);
  return grad
       + Vec3(1.15f, 1.12f, 1.06f) * (topBox * (0.45f + 1.45f * sharp))
       + Vec3(1.08f, 1.02f, 0.94f) * (keyScrim * (0.38f + 1.15f * sharp))
       + Vec3(0.75f, 0.90f, 1.25f) * (rimScrim * (0.30f + 0.85f * sharp))
       + lerp3(Vec3(0.18f, 0.17f, 0.16f), accentLin * 0.45f, 0.28f) * horizon;
}

static int inferMatType(const std::string& specPath, int explicitMat) {
  if (explicitMat >= 0 && explicitMat <= 5) return explicitMat;
  if (specPath.find("truffle") != std::string::npos || specPath.find("luqayma") != std::string::npos || specPath.find("pastry") != std::string::npos) return 1;
  if (specPath.find("shoe") != std::string::npos || specPath.find("runner") != std::string::npos || specPath.find("wathb") != std::string::npos) return 2;
  if (specPath.find("earbud") != std::string::npos || specPath.find("headphone") != std::string::npos || specPath.find("speaker") != std::string::npos) return 3;
  if (specPath.find("bottle") != std::string::npos || specPath.find("flacon") != std::string::npos || specPath.find("glass") != std::string::npos) return 4;
  if (specPath.find("vase") != std::string::npos || specPath.find("candle") != std::string::npos || specPath.find("ceramic") != std::string::npos || specPath.find("grinder") != std::string::npos) return 5;
  return 0;
}

static void renderPpmSupersampled(const Mesh& mesh, const RenderConfig& cfg, const std::string& outPath, int matType) {
  const int W = cfg.width;
  const int H = cfg.height;
  const int SS = (W <= 680) ? 2 : 1;
  const int SW = W * SS;
  const int SH = H * SS;

  std::vector<Vec3> color(SW * SH, Vec3(0, 0, 0));
  std::vector<float> zbuf(SW * SH, std::numeric_limits<float>::infinity());
  std::vector<int> hitPart(SW * SH, -1);
  std::vector<Vec3> hitWp(SW * SH, Vec3(0, 0, 0));
  std::vector<Vec3> hitWn(SW * SH, Vec3(0, 1, 0));

  Vec3 mn, mx;
  mesh.computeBounds(mn, mx);
  Vec3 target = (mn + mx) * 0.5f;
  Vec3 half = (mx - mn) * 0.5f;
  float radius = std::max(0.4f, length(half));
  float baseDist = (radius / std::sin((cfg.fovDeg * PI / 180.0f) * 0.5f)) * 1.18f * cfg.distScale;
  Vec3 eye = target + normalize(cfg.eyeDir) * baseDist;

  // Velvet architectural cyclorama background + contact shadow ellipse
  Vec3 linTop = {cfg.bgTop.x * cfg.bgTop.x * 1.55f, cfg.bgTop.y * cfg.bgTop.y * 1.55f, cfg.bgTop.z * cfg.bgTop.z * 1.55f};
  Vec3 linBot = {cfg.bgBottom.x * cfg.bgBottom.x * 0.85f, cfg.bgBottom.y * cfg.bgBottom.y * 0.85f, cfg.bgBottom.z * cfg.bgBottom.z * 0.85f};
  for (int y = 0; y < SH; ++y) {
    float vy = static_cast<float>(y) / std::max(1, SH - 1);
    Vec3 row = linTop * (1.0f - vy) + linBot * vy;
    for (int x = 0; x < SW; ++x) {
      float vx = static_cast<float>(x) / std::max(1, SW - 1) - 0.5f;
      float radial = std::exp(-(vx * vx * 4.0f + (vy - 0.42f) * (vy - 0.42f) * 3.8f));
      float rimHalo = std::exp(-(vx * vx * 2.3f + (vy - 0.48f) * (vy - 0.48f) * 5.0f));
      Vec3 glow = cfg.accentColor * (0.048f * radial) + Vec3(0.018f, 0.020f, 0.028f) * rimHalo;
      float vignette = clampf(1.0f - (vx * vx * 1.05f + (vy - 0.5f) * (vy - 0.5f) * 0.95f), 0.58f, 1.0f);
      float floorBand = clampf((vy - 0.72f) * 3.5f, 0.0f, 1.0f);
      float shadow = std::exp(-(vx * vx * 9.5f + (vy - 0.79f) * (vy - 0.79f) * 42.0f));
      Vec3 c = (row + glow + Vec3(0.010f, 0.011f, 0.014f) * floorBand) * vignette;
      c = c * (1.0f - 0.72f * shadow);
      color[y * SW + x] = c;
    }
  }

  Vec3 fwd = normalize(target - eye);
  Vec3 right = normalize(cross(fwd, Vec3(0, 1, 0)));
  Vec3 up = cross(right, fwd);
  float tanHalf = std::tan((cfg.fovDeg * PI / 180.0f) * 0.5f);
  float aspect = static_cast<float>(SW) / std::max(1, SH);

  auto project = [&](Vec3 p, float& sx, float& sy, float& sz) -> bool {
    Vec3 d = p - eye;
    float cz = dot(d, fwd);
    if (cz <= 0.05f) return false;
    float cx = dot(d, right);
    float cy = dot(d, up);
    float nx = cx / (cz * tanHalf * aspect);
    float ny = cy / (cz * tanHalf);
    sx = (nx * 0.5f + 0.5f) * SW;
    sy = (0.5f - ny * 0.5f) * SH;
    sz = cz;
    return true;
  };

  auto edgeFn = [](float ax, float ay, float bx, float by, float px, float py) {
    return (px - ax) * (by - ay) - (py - ay) * (bx - ax);
  };

  // Pass 1: Exact Z-buffer rasterization (zero wasted overdraw shading)
  for (const auto& t : mesh.tris) {
    const auto& va = mesh.verts[t.a];
    const auto& vb = mesh.verts[t.b];
    const auto& vc = mesh.verts[t.c];
    float ax, ay, az, bx, by, bz, cx, cy, cz;
    if (!project(va.pos, ax, ay, az) || !project(vb.pos, bx, by, bz) || !project(vc.pos, cx, cy, cz)) continue;
    float area = edgeFn(ax, ay, bx, by, cx, cy);
    if (std::fabs(area) < 1e-4f) continue;

    int minX = std::max(0, static_cast<int>(std::floor(std::min({ax, bx, cx}))));
    int maxX = std::min(SW - 1, static_cast<int>(std::ceil(std::max({ax, bx, cx}))));
    int minY = std::max(0, static_cast<int>(std::floor(std::min({ay, by, cy}))));
    int maxY = std::min(SH - 1, static_cast<int>(std::ceil(std::max({ay, by, cy}))));
    float invArea = 1.0f / area;

    for (int py = minY; py <= maxY; ++py) {
      for (int px = minX; px <= maxX; ++px) {
        float w0 = edgeFn(bx, by, cx, cy, px + 0.5f, py + 0.5f) * invArea;
        float w1 = edgeFn(cx, cy, ax, ay, px + 0.5f, py + 0.5f) * invArea;
        float w2 = 1.0f - w0 - w1;
        if (w0 < -0.0005f || w1 < -0.0005f || w2 < -0.0005f) continue;

        float invZ = w0 / az + w1 / bz + w2 / cz;
        float z = 1.0f / invZ;
        int idx = py * SW + px;
        if (z < zbuf[idx]) {
          zbuf[idx] = z;
          hitPart[idx] = t.part;
          hitWp[idx] = (va.pos * (w0 / az) + vb.pos * (w1 / bz) + vc.pos * (w2 / cz)) * z;
          hitWn[idx] = (va.norm * (w0 / az) + vb.norm * (w1 / bz) + vc.norm * (w2 / cz)) * z;
        }
      }
    }
  }

  // Pass 2: Blender Principled BSDF Shading on visible pixels only
  Vec3 lKey = normalize({0.62f, 0.80f, 0.68f});
  Vec3 lFill = normalize({-0.84f, 0.32f, 0.48f});
  Vec3 lRim = normalize({-0.28f, 0.66f, -0.92f});
  Vec3 lTop = normalize({0.12f, 0.96f, 0.18f});

  auto toLinear = [](Vec3 c) -> Vec3 {
    return {std::pow(clampf(c.x, 0.0f, 1.0f), 2.2f), std::pow(clampf(c.y, 0.0f, 1.0f), 2.2f), std::pow(clampf(c.z, 0.0f, 1.0f), 2.2f)};
  };
  Vec3 linBgTop = toLinear(cfg.bgTop);
  Vec3 linBgBot = toLinear(cfg.bgBottom);
  Vec3 linAcc = toLinear(cfg.accentColor);
  Vec3 linBody = toLinear(cfg.bodyColor);
  Vec3 linDet = toLinear(cfg.detailColor);

  auto shadeBlender = [&](Vec3 wp, Vec3 wn, int part) -> Vec3 {
    Vec3 geomN = normalize(wn);
    Vec3 v = normalize(eye - wp);
    if (dot(geomN, v) < 0.0f) geomN = geomN * -1.0f;

    Vec3 base = (part == 1) ? linAcc : (part == 2 || part == 3) ? linDet : linBody;
    float rough = cfg.roughness;
    float metal = cfg.metalness;
    float clearcoat = 0.0f;
    float coatRough = 0.05f;
    float subsurface = 0.0f;
    Vec3 sssColor = base;
    float sheen = 0.0f;
    float anisotropy = 0.0f;
    float glassIOR = 0.0f;
    float bumpAmp = 0.08f;
    bool applyEmissive = false;

    if (matType == 1) {
      // ── 1. BLENDER PASTRY & WET GLAZE SHADER ────────────────────────────
      if (part == 0) {
        float f1 = 0.0f, cid = 0.0f;
        voronoi3(wp * 11.5f, f1, cid);
        float fbmVal = fbm3(wp * 10.0f);
        float bake = clampf(0.45f * fbmVal + 0.55f * (1.0f - f1 * 1.15f), 0.0f, 1.0f);
        Vec3 crustDark = base * Vec3(0.46f, 0.30f, 0.16f);
        Vec3 crustMid  = base * Vec3(1.12f, 0.94f, 0.72f);
        Vec3 crustGold = lerp3(base, Vec3(0.95f, 0.62f, 0.22f), 0.35f);
        base = bake < 0.5f ? lerp3(crustDark, crustMid, bake * 2.0f)
                           : lerp3(crustMid, crustGold, (bake - 0.5f) * 2.0f);
        rough = clampf(0.32f + 0.28f * (1.0f - bake), 0.24f, 0.72f);
        metal = 0.0f;
        clearcoat = 0.42f;
        coatRough = 0.14f;
        subsurface = 0.52f;
        sssColor = Vec3(0.95f, 0.46f, 0.12f);
        bumpAmp = 0.085f;
      } else if (part == 1) {
        float swirl = fbm3(wp * 14.0f);
        base = base * (0.90f + 0.22f * swirl);
        metal = 0.0f;
        rough = 0.12f;
        clearcoat = 1.0f;
        coatRough = 0.03f;
        subsurface = 0.38f;
        sssColor = base * 1.25f;
        bumpAmp = 0.014f;
      } else if (part == 2) {
        float f = fbm3(wp * 20.0f);
        base = base * (0.88f + 0.20f * f);
        metal = 0.0f;
        rough = 0.34f;
        clearcoat = 0.35f;
        coatRough = 0.12f;
        subsurface = 0.62f;
        bumpAmp = 0.025f;
      } else {
        float toast = hash31(static_cast<int>(wp.x * 40), static_cast<int>(wp.y * 40), static_cast<int>(wp.z * 40));
        base = lerp3(Vec3(0.86f, 0.74f, 0.54f), Vec3(0.62f, 0.42f, 0.22f), toast * 0.45f);
        metal = 0.0f;
        rough = 0.42f;
        subsurface = 0.25f;
        bumpAmp = 0.012f;
      }
    } else if (matType == 2) {
      // ── 2. BLENDER ENGINEERED KNIT & 2x2 CARBON TWILL SHADER ────────────
      if (part == 1) {
        float u = (wp.x + wp.z) * 32.0f, v = (wp.x - wp.z) * 32.0f;
        int iu = static_cast<int>(std::floor(u)), iv = static_cast<int>(std::floor(v));
        bool over = ((iu + iv * 2) & 3) < 2;
        float fu = fractf(u) - 0.5f, fv = fractf(v) - 0.5f;
        float strand = over ? (1.0f - fu * fu * 1.4f) : (1.0f - fv * fv * 1.4f);
        Vec3 darkCarbon = base * 0.42f;
        Vec3 lightFiber = lerp3(base, Vec3(0.24f, 0.26f, 0.30f), 0.45f);
        base = lerp3(darkCarbon, lightFiber, clampf(strand, 0.0f, 1.0f) * (over ? 0.92f : 0.65f));
        metal = 0.28f;
        rough = 0.26f;
        anisotropy = over ? 0.65f : -0.65f;
        clearcoat = 0.92f;
        coatRough = 0.06f;
        bumpAmp = 0.032f;
      } else if (part == 0) {
        float f1 = 0.0f, cid = 0.0f;
        voronoi3(wp * 22.0f, f1, cid);
        base = base * (0.90f + 0.14f * (1.0f - f1));
        metal = 0.0f;
        rough = 0.50f;
        sheen = 0.32f;
        subsurface = 0.20f;
        bumpAmp = 0.028f;
      } else if (part == 2) {
        float melange = fbm3(wp * 26.0f);
        float micro   = noise3(wp * 68.0f);
        float tint    = 0.78f + 0.06f * melange + 0.04f * micro;
        base = base * tint;
        metal = 0.0f;
        rough = 0.68f;
        sheen = 0.42f;
        bumpAmp = 0.010f;
      } else {
        float braid = 0.5f + 0.5f * std::sin((wp.x + wp.y + wp.z) * 110.0f);
        base = lerp3(base * 0.82f, base * 1.10f, braid);
        metal = 0.12f;
        rough = 0.34f;
        clearcoat = 0.38f;
        coatRough = 0.10f;
        bumpAmp = 0.015f;
      }
    } else if (matType == 3) {
      // ── 3. BLENDER BEAD-BLASTED ANODIZED METAL & VELVET SHADER ──────────
      if (part == 0) {
        float flake = hash31(static_cast<int>(wp.x * 160), static_cast<int>(wp.y * 160), static_cast<int>(wp.z * 160));
        base = base * (0.94f + 0.10f * flake);
        metal = clampf(cfg.metalness, 0.35f, 0.92f);
        rough = clampf(cfg.roughness + 0.05f * (flake - 0.5f), 0.16f, 0.45f);
        clearcoat = 0.35f;
        coatRough = 0.10f;
        bumpAmp = 0.010f;
      } else if (part == 1) {
        metal = 0.96f;
        rough = 0.16f;
        anisotropy = 0.52f;
        clearcoat = 0.25f;
        bumpAmp = 0.015f;
      } else if (part == 2) {
        float grain = fbm3(wp * 26.0f);
        base = base * (0.86f + 0.20f * grain);
        metal = 0.0f;
        rough = 0.62f;
        sheen = 0.78f;
        bumpAmp = 0.042f;
      } else {
        metal = 0.15f;
        rough = 0.28f;
        clearcoat = 0.55f;
        bumpAmp = 0.008f;
        applyEmissive = cfg.emissiveStrength > 0.75f;
      }
    } else if (matType == 4) {
      // ── 4. BLENDER FROSTED GLASS BSDF + CONDENSATION + NECTAR ───────────
      if (part == 1 && wp.y > 0.72f) {
        float flute = 0.5f + 0.5f * std::sin(std::atan2(wp.x, wp.z) * 40.0f);
        base = lerp3(base * 0.78f, base * 1.15f, flute);
        metal = 0.92f;
        rough = 0.20f;
        anisotropy = 0.48f;
        bumpAmp = 0.045f;
      } else if (part == 3 && wp.y < 0.74f) {
        float paper = fbm3(wp * 28.0f);
        base = base * (0.92f + 0.12f * paper);
        metal = 0.12f;
        rough = 0.48f;
        clearcoat = 0.20f;
        bumpAmp = 0.012f;
      } else {
        float f1 = 0.0f, cid = 0.0f;
        voronoi3(wp * 16.5f, f1, cid);
        bool isDrop = (cid > 0.45f && f1 < 0.30f);
        float rimN = 1.0f - std::max(0.0f, dot(geomN, v));
        Vec3 deepCore = base * Vec3(0.55f, 0.44f, 0.48f);
        Vec3 glowingRim = lerp3(base * 1.32f, Vec3(1.0f, 0.92f, 0.85f), 0.22f);
        base = lerp3(deepCore, glowingRim, std::pow(rimN, 1.35f));
        metal = 0.04f;
        rough = isDrop ? 0.04f : clampf(cfg.roughness * 0.75f, 0.06f, 0.26f);
        clearcoat = 1.0f;
        coatRough = isDrop ? 0.02f : 0.045f;
        subsurface = 0.68f;
        sssColor = base * 1.35f;
        glassIOR = 1.52f;
        bumpAmp = isDrop ? 0.065f : 0.008f;
      }
    } else if (matType == 5) {
      // ── 5. BLENDER STONEWARE CERAMIC & KILN GLAZE SHADER ────────────────
      if (part == 1) {
        metal = 0.94f;
        rough = 0.18f;
        anisotropy = 0.45f;
        bumpAmp = 0.014f;
      } else if (part == 3 && cfg.emissiveStrength > 0.85f) {
        applyEmissive = true;
        metal = 0.0f;
        rough = 0.2f;
        bumpAmp = 0.0f;
      } else {
        float f1 = 0.0f, cid = 0.0f;
        voronoi3(wp * 24.0f, f1, cid);
        bool fleck = (cid < 0.20f && f1 < 0.25f);
        float clayTone = fbm3(wp * 9.0f);
        base = fleck ? base * 0.36f : base * (0.86f + 0.24f * clayTone);
        metal = 0.0f;
        rough = clampf(cfg.roughness + (fleck ? 0.20f : 0.0f), 0.14f, 0.78f);
        clearcoat = 0.62f;
        coatRough = 0.08f;
        subsurface = 0.22f;
        bumpAmp = 0.036f;
      }
    } else {
      // ── 0. BLENDER ANISOTROPIC BRUSHED TITANIUM & GUILLOCHE ─────────────
      if (part == 1) {
        float streak = fbm3({std::atan2(wp.x, wp.z) * 8.0f, wp.y * 46.0f, wp.x * 6.0f});
        base = base * (0.92f + 0.14f * streak);
        metal = 0.97f;
        rough = clampf(cfg.roughness * 0.72f, 0.10f, 0.34f);
        anisotropy = 0.72f;
        clearcoat = 0.24f;
        bumpAmp = 0.015f;
      } else if (part == 2) {
        float gRing = 0.5f + 0.5f * std::sin(std::hypot(wp.x, wp.z) * 96.0f);
        base = base * (0.88f + 0.20f * gRing);
        metal = 0.22f;
        rough = 0.12f;
        clearcoat = 0.96f;
        coatRough = 0.025f;
        bumpAmp = 0.010f;
      } else {
        float streak = fbm3({std::atan2(wp.x, wp.z) * 8.0f, wp.y * 46.0f, wp.z * 8.0f});
        base = base * (0.93f + 0.12f * streak);
        metal = clampf(cfg.metalness, 0.15f, 0.96f);
        rough = clampf(cfg.roughness + 0.06f * (streak - 0.5f), 0.10f, 0.68f);
        anisotropy = metal > 0.4f ? 0.62f : 0.0f;
        clearcoat = metal < 0.4f ? 0.45f : 0.18f;
        bumpAmp = 0.014f;
        applyEmissive = (part == 3 && cfg.emissiveStrength > 0.75f);
      }
    }

    Vec3 n = perturbNormalBlender(wp, geomN, part, matType, bumpAmp);
    if (dot(n, v) < 0.0f) n = geomN;

    // Anisotropic tangent frame (tangential around vertical axis)
    Vec3 upRef = std::fabs(n.y) < 0.96f ? Vec3(0, 1, 0) : Vec3(1, 0, 0);
    Vec3 tangent = normalize(cross(upRef, n));
    Vec3 bitangent = normalize(cross(n, tangent));

    Vec3 f0 = lerp3(Vec3(glassIOR > 1.0f ? 0.045f : 0.04f, glassIOR > 1.0f ? 0.045f : 0.04f, glassIOR > 1.0f ? 0.045f : 0.04f), base, metal);

    auto evalPrincipled = [&](Vec3 lDir, Vec3 lCol) -> Vec3 {
      float rawNdl = dot(n, lDir);
      float ndl = std::max(0.0f, rawNdl);
      float ndv = std::max(0.001f, dot(n, v));
      Vec3 diffOut{0, 0, 0};
      if (subsurface > 0.01f) {
        float wrap = clampf((rawNdl + subsurface * 0.65f) / (1.0f + subsurface * 0.65f), 0.0f, 1.0f);
        float scatter = std::pow(clampf(dot(v, lDir * -1.0f) * 0.5f + 0.5f, 0.0f, 1.0f), 2.5f) * subsurface * 0.35f;
        diffOut = (base * wrap + sssColor * scatter) * ((1.0f - metal) / PI) * lCol;
      } else if (ndl > 0.0f) {
        diffOut = base * ((1.0f - metal) / PI) * lCol * ndl;
      }

      if (ndl <= 0.0f) return diffOut;

      Vec3 h = normalize(lDir + v);
      float ndh = std::max(0.0f, dot(n, h));
      float vdh = std::max(0.0f, dot(v, h));

      float D = 0.0f;
      if (std::fabs(anisotropy) > 0.05f) {
        float a = std::max(0.04f, rough * rough);
        float ax = clampf(a * (1.0f + anisotropy * 0.72f), 0.015f, 0.95f);
        float ay = clampf(a * (1.0f - anisotropy * 0.72f), 0.015f, 0.95f);
        D = ggxAnisoD(n, h, tangent, bitangent, ax, ay);
      } else {
        D = ggxDistribution(ndh, rough);
      }
      float G = schlickSmithG1(ndv, rough) * schlickSmithG1(ndl, rough);
      Vec3 F = f0 + (Vec3(1, 1, 1) - f0) * std::pow(1.0f - vdh, 5.0f);
      Vec3 spec = F * ((D * G) / std::max(0.001f, 4.0f * ndv * ndl));
      Vec3 out = diffOut * (Vec3(1, 1, 1) - F) + spec * lCol * ndl;

      // Principled Clearcoat Dual-Lobe Specular (IOR 1.50 -> 0.04)
      if (clearcoat > 0.01f) {
        float cD = ggxDistribution(ndh, coatRough);
        float cG = schlickSmithG1(ndv, coatRough) * schlickSmithG1(ndl, coatRough);
        float cF = 0.04f + 0.96f * std::pow(1.0f - vdh, 5.0f);
        float cSpec = (cD * cG * cF) / std::max(0.001f, 4.0f * ndv * ndl);
        out += lCol * (cSpec * ndl * clearcoat * 0.95f);
      }
      return out;
    };

    // Softbox Studio HDRI Environment + Crevice AO + Fresnel Coat + Velvet Sheen
    float ndv = std::max(0.0f, dot(n, v));
    float fresnelEnv = std::pow(1.0f - ndv, 4.2f);
    float ao = clampf(0.46f + 0.54f * clampf((wp.y - mn.y) / std::max(0.25f, mx.y - mn.y), 0.0f, 1.0f), 0.42f, 1.0f);
    Vec3 reflDir = reflectVec(v, n);
    Vec3 envDiff = evalBlenderStudioEnv(n, 0.85f, linBgTop, linBgBot, linAcc);
    Vec3 envSpec = evalBlenderStudioEnv(reflDir, rough, linBgTop, linBgBot, linAcc);
    Vec3 coatEnv = evalBlenderStudioEnv(reflDir, coatRough, linBgTop, linBgBot, linAcc);

    Vec3 out = envDiff * base * (1.0f - metal * 0.65f) * 0.46f * ao;
    out += envSpec * lerp3(f0, base, metal * 0.85f) * (0.38f + 0.62f * fresnelEnv) * ao;
    if (clearcoat > 0.01f) {
      float coatFres = 0.04f + 0.96f * std::pow(1.0f - ndv, 5.0f);
      out += coatEnv * (coatFres * clearcoat * 0.85f);
    }
    if (sheen > 0.01f) {
      float sheenMask = std::pow(1.0f - ndv, 3.2f) * sheen;
      Vec3 sheenCol = lerp3(base, Vec3(1.0f, 0.98f, 0.95f), 0.62f);
      out += sheenCol * (sheenMask * 0.48f);
    }
    if (glassIOR > 1.0f) {
      // Refractive backlit internal glass glow
      out += base * (std::pow(1.0f - ndv, 2.2f) * 0.42f + 0.14f);
    }

    out += evalPrincipled(lKey, {3.65f, 3.45f, 3.10f});
    out += evalPrincipled(lFill, {0.95f, 1.18f, 1.60f});
    out += evalPrincipled(lRim, {2.35f, 2.08f, 1.72f});
    out += evalPrincipled(lTop, {1.65f, 1.65f, 1.78f});

    if (applyEmissive) {
      out += base * (cfg.emissiveStrength * 1.85f);
    }
    return out;
  };

  for (int i = 0; i < SW * SH; ++i) {
    if (hitPart[i] >= 0) {
      color[i] = shadeBlender(hitWp[i], hitWn[i], hitPart[i]);
    }
  }

  std::ofstream out(outPath, std::ios::binary);
  out << "P6\n" << W << " " << H << "\n255\n";
  float invSS2 = 1.0f / static_cast<float>(SS * SS);
  for (int y = 0; y < H; ++y) {
    for (int x = 0; x < W; ++x) {
      Vec3 acc{0, 0, 0};
      for (int sy = 0; sy < SS; ++sy) {
        for (int sx = 0; sx < SS; ++sx) {
          acc += color[(y * SS + sy) * SW + (x * SS + sx)];
        }
      }
      Vec3 mapped = acesTonemap(acc * invSS2);
      uint8_t r = static_cast<uint8_t>(clampf(std::pow(mapped.x, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
      uint8_t g = static_cast<uint8_t>(clampf(std::pow(mapped.y, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
      uint8_t b = static_cast<uint8_t>(clampf(std::pow(mapped.z, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
      out.put(static_cast<char>(r));
      out.put(static_cast<char>(g));
      out.put(static_cast<char>(b));
    }
  }
}

int main(int argc, char** argv) {
  if (argc < 4) {
    std::cerr << "Usage: saql_synth mesh <spec.cad> <out.json>\n"
              << "       saql_synth render <spec.cad> <out.ppm> <w> <h> <ex> <ey> <ez> <distScale> <fov> "
              << "<br> <bg> <bb> <ar> <ag> <ab> <dr> <dg> <db> <metal> <rough> <tgr> <tgg> <tgb> <bgr> <bgg> <bgb> [emissive] [matType]\n";
    return 1;
  }
  std::string cmd = argv[1];
  std::string specPath = argv[2];
  Mesh mesh;
  int cadMatType = -1;
  if (!loadCadSpec(specPath, mesh, &cadMatType)) return 2;

  if (cmd == "mesh") {
    exportMeshJson(mesh, argv[3]);
    std::cout << mesh.verts.size() << " " << mesh.tris.size() << "\n";
    return 0;
  }
  if (cmd == "render" && argc >= 28) {
    RenderConfig cfg;
    std::string outPath = argv[3];
    cfg.width = clampf(static_cast<float>(std::stoi(argv[4])), 64, 1280);
    cfg.height = clampf(static_cast<float>(std::stoi(argv[5])), 64, 960);
    cfg.eyeDir = {std::stof(argv[6]), std::stof(argv[7]), std::stof(argv[8])};
    cfg.distScale = clampf(std::stof(argv[9]), 0.55f, 2.2f);
    cfg.fovDeg = clampf(std::stof(argv[10]), 20.0f, 60.0f);
    cfg.bodyColor = {std::stof(argv[11]), std::stof(argv[12]), std::stof(argv[13])};
    cfg.accentColor = {std::stof(argv[14]), std::stof(argv[15]), std::stof(argv[16])};
    cfg.detailColor = {std::stof(argv[17]), std::stof(argv[18]), std::stof(argv[19])};
    cfg.metalness = clampf(std::stof(argv[20]), 0.0f, 1.0f);
    cfg.roughness = clampf(std::stof(argv[21]), 0.08f, 0.95f);
    cfg.bgTop = {std::stof(argv[22]), std::stof(argv[23]), std::stof(argv[24])};
    cfg.bgBottom = {std::stof(argv[25]), std::stof(argv[26]), std::stof(argv[27])};
    if (argc >= 29) cfg.emissiveStrength = clampf(std::stof(argv[28]), 0.0f, 2.5f);
    if (argc >= 30) cadMatType = std::stoi(argv[29]);
    int finalMat = inferMatType(specPath, cadMatType);
    renderPpmSupersampled(mesh, cfg, outPath, finalMat);
    return 0;
  }
  std::cerr << "Invalid arguments\n";
  return 1;
}
