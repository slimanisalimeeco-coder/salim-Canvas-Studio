// Saql (صَقْل) — Native C++17 Procedural Mesh Builder & PBR Software Rasterizer
// Zero image generators, zero imported textures, zero external libraries.
// Outputs:
//   1) Exact indexed triangle meshes (.json) for WebGL 2 live interaction
//   2) Supersampled PBR studio renders (.ppm) converted to lossless .png by saql/build.py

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

struct Vertex {
  Vec3 pos;
  Vec3 norm;
  int part = 0; // 0 = body, 1 = accent, 2 = detail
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

  void recomputeNormals() {
    std::vector<Vec3> acc(verts.size(), Vec3(0, 0, 0));
    for (const auto& t : tris) {
      Vec3 e1 = verts[t.b].pos - verts[t.a].pos;
      Vec3 e2 = verts[t.c].pos - verts[t.a].pos;
      Vec3 fn = cross(e1, e2);
      acc[t.a] += fn;
      acc[t.b] += fn;
      acc[t.c] += fn;
    }
    for (size_t i = 0; i < verts.size(); ++i) {
      if (length(acc[i]) > 1e-7f) verts[i].norm = normalize(acc[i]);
    }
  }

  void transform(Vec3 offset, Vec3 scale = Vec3(1, 1, 1)) {
    for (auto& v : verts) {
      v.pos = {v.pos.x * scale.x + offset.x, v.pos.y * scale.y + offset.y, v.pos.z * scale.z + offset.z};
    }
  }
};

// Lathe revolution around Y axis
static void addLathe(Mesh& m, const std::vector<std::pair<float, float>>& profile, int segs, int part, float phase = 0.0f) {
  int rows = static_cast<int>(profile.size());
  if (rows < 2) return;
  int base = static_cast<int>(m.verts.size());
  for (int r = 0; r < rows; ++r) {
    float rad = profile[r].first;
    float y = profile[r].second;
    for (int s = 0; s <= segs; ++s) {
      float ang = phase + (2.0f * PI * s) / segs;
      m.addVert({rad * std::cos(ang), y, rad * std::sin(ang)}, {std::cos(ang), 0.0f, std::sin(ang)}, part);
    }
  }
  int stride = segs + 1;
  for (int r = 0; r < rows - 1; ++r) {
    for (int s = 0; s < segs; ++s) {
      int a = base + r * stride + s;
      int b = a + 1;
      int c = base + (r + 1) * stride + s + 1;
      int d = base + (r + 1) * stride + s;
      m.addQuad(a, b, c, d, part);
    }
  }
}

// Axis-aligned box with separate face normals (crisp chamfered look)
static void addBox(Mesh& m, Vec3 center, Vec3 half, int part, float rotY = 0.0f, float rotX = 0.0f) {
  auto rot = [&](Vec3 p) {
    float cx = std::cos(rotX), sx = std::sin(rotX);
    float cy = std::cos(rotY), sy = std::sin(rotY);
    Vec3 q{p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx};
    Vec3 r{q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy};
    return r + center;
  };
  auto rotN = [&](Vec3 n) {
    float cx = std::cos(rotX), sx = std::sin(rotX);
    float cy = std::cos(rotY), sy = std::sin(rotY);
    Vec3 q{n.x, n.y * cx - n.z * sx, n.y * sx + n.z * cx};
    return normalize({q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy});
  };
  struct Face { Vec3 n, v[4]; };
  float x = half.x, y = half.y, z = half.z;
  Face faces[6] = {
    {{0, 0, 1}, {{-x,-y,z},{x,-y,z},{x,y,z},{-x,y,z}}},
    {{0, 0,-1}, {{x,-y,-z},{-x,-y,-z},{-x,y,-z},{x,y,-z}}},
    {{1, 0, 0}, {{x,-y,z},{x,-y,-z},{x,y,-z},{x,y,z}}},
    {{-1,0, 0}, {{-x,-y,-z},{-x,-y,z},{-x,y,z},{-x,y,-z}}},
    {{0, 1, 0}, {{-x,y,z},{x,y,z},{x,y,-z},{-x,y,-z}}},
    {{0,-1, 0}, {{-x,-y,-z},{x,-y,-z},{x,-y,z},{-x,-y,z}}},
  };
  for (const auto& f : faces) {
    int i0 = m.addVert(rot(f.v[0]), rotN(f.n), part);
    int i1 = m.addVert(rot(f.v[1]), rotN(f.n), part);
    int i2 = m.addVert(rot(f.v[2]), rotN(f.n), part);
    int i3 = m.addVert(rot(f.v[3]), rotN(f.n), part);
    m.addQuad(i0, i1, i2, i3, part);
  }
}

// Cylinder oriented along arbitrary direction
static void addCylinderBetween(Mesh& m, Vec3 p0, Vec3 p1, float r0, float r1, int segs, int part) {
  Vec3 axis = p1 - p0;
  float len = length(axis);
  if (len < 1e-5f) return;
  Vec3 up = axis * (1.0f / len);
  Vec3 helper = std::fabs(up.y) < 0.9f ? Vec3(0, 1, 0) : Vec3(1, 0, 0);
  Vec3 right = normalize(cross(up, helper));
  Vec3 fwd = cross(right, up);

  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i <= segs; ++i) {
    float ang = (2.0f * PI * i) / segs;
    Vec3 d = right * std::cos(ang) + fwd * std::sin(ang);
    m.addVert(p0 + d * r0, d, part);
    m.addVert(p1 + d * r1, d, part);
  }
  for (int i = 0; i < segs; ++i) {
    int a = base + i * 2;
    int b = a + 1;
    int c = a + 3;
    int d = a + 2;
    m.addQuad(a, d, c, b, part);
  }
  // Caps
  int c0 = m.addVert(p0, up * -1.0f, part);
  int c1 = m.addVert(p1, up, part);
  for (int i = 0; i < segs; ++i) {
    int a = base + i * 2;
    int d = a + 2;
    m.addTri(c0, d, a, part);
    m.addTri(c1, a + 1, d + 1, part);
  }
}

// Tube along a polyline curve (for kettle spout & handle)
static void addSweptTube(Mesh& m, const std::vector<Vec3>& pts, const std::vector<float>& radii, int segs, int part) {
  int n = static_cast<int>(pts.size());
  if (n < 2) return;
  int base = static_cast<int>(m.verts.size());
  for (int i = 0; i < n; ++i) {
    Vec3 tangent = (i == 0) ? (pts[1] - pts[0]) : (i == n - 1) ? (pts[n - 1] - pts[n - 2]) : (pts[i + 1] - pts[i - 1]);
    tangent = normalize(tangent);
    Vec3 ref = std::fabs(tangent.z) < 0.9f ? Vec3(0, 0, 1) : Vec3(0, 1, 0);
    Vec3 side = normalize(cross(tangent, ref));
    Vec3 up = cross(side, tangent);
    for (int s = 0; s <= segs; ++s) {
      float ang = (2.0f * PI * s) / segs;
      Vec3 d = side * std::cos(ang) + up * std::sin(ang);
      m.addVert(pts[i] + d * radii[i], d, part);
    }
  }
  int stride = segs + 1;
  for (int i = 0; i < n - 1; ++i) {
    for (int s = 0; s < segs; ++s) {
      int a = base + i * stride + s;
      int b = a + 1;
      int c = base + (i + 1) * stride + s + 1;
      int d = base + (i + 1) * stride + s;
      m.addQuad(a, b, c, d, part);
    }
  }
}

// ── Product 1: Saql Chronograph Mk.I ────────────────────────────────────────
static Mesh buildChronograph() {
  Mesh m;
  // Display case tilted slightly toward camera on a minimalist stand
  std::vector<std::pair<float, float>> caseProf = {
    {0.0f, -0.22f}, {0.62f, -0.22f}, {0.72f, -0.16f}, {0.78f, -0.02f},
    {0.78f, 0.14f}, {0.72f, 0.22f}, {0.64f, 0.22f}, {0.62f, 0.10f}, {0.0f, 0.10f}
  };
  addLathe(m, caseProf, 48, 0);

  // Beveled accent bezel ring
  std::vector<std::pair<float, float>> bezelProf = {
    {0.62f, 0.18f}, {0.72f, 0.19f}, {0.74f, 0.25f}, {0.67f, 0.29f}, {0.60f, 0.26f}, {0.60f, 0.18f}
  };
  addLathe(m, bezelProf, 48, 1);

  // 12 radial hour indices
  for (int i = 0; i < 12; ++i) {
    float ang = (2.0f * PI * i) / 12.0f;
    float r = 0.51f;
    float len = (i % 3 == 0) ? 0.085f : 0.055f;
    addBox(m, {r * std::cos(ang), 0.13f, r * std::sin(ang)}, {len, 0.02f, 0.018f}, i % 3 == 0 ? 1 : 2, -ang);
  }

  // Sculpted watch hands (hour, minute, sweeping seconds)
  addBox(m, {0.14f, 0.16f, -0.06f}, {0.18f, 0.018f, 0.026f}, 2, 0.42f);
  addBox(m, {-0.12f, 0.185f, -0.18f}, {0.26f, 0.016f, 0.020f}, 2, -1.02f);
  addBox(m, {0.04f, 0.205f, 0.16f}, {0.24f, 0.010f, 0.009f}, 1, 1.32f);
  addCylinderBetween(m, {0, 0.10f, 0}, {0, 0.225f, 0}, 0.045f, 0.036f, 18, 1);

  // Winding crown & chronograph pushers
  addCylinderBetween(m, {0.75f, 0.02f, 0.0f}, {0.93f, 0.02f, 0.0f}, 0.09f, 0.095f, 20, 1);
  addCylinderBetween(m, {0.66f, 0.02f, -0.34f}, {0.83f, 0.02f, -0.44f}, 0.055f, 0.06f, 16, 1);
  addCylinderBetween(m, {0.66f, 0.02f, 0.34f}, {0.83f, 0.02f, 0.44f}, 0.055f, 0.06f, 16, 1);

  // Chamfered architectural lugs + curved strap stubs
  for (int sx : {-1, 1}) {
    for (int sz : {-1, 1}) {
      addBox(m, {sx * 0.42f, -0.02f, sz * 0.78f}, {0.09f, 0.085f, 0.21f}, 0, 0.0f, sz * -0.14f);
    }
    addBox(m, {0.0f, -0.10f, sx * 0.94f}, {0.33f, 0.055f, 0.17f}, 0, 0.0f, sx * 0.20f);
  }

  // Stand watch upright at gallery angle
  for (auto& v : m.verts) {
    float cx = std::cos(1.12f), sx = std::sin(1.12f);
    Vec3 q{v.pos.x, v.pos.y * cx - v.pos.z * sx, v.pos.y * sx + v.pos.z * cx};
    v.pos = {q.x, q.y + 0.28f, q.z};
    Vec3 qn{v.norm.x, v.norm.y * cx - v.norm.z * sx, v.norm.y * sx + v.norm.z * cx};
    v.norm = normalize(qn);
  }
  // Sleek stepped gallery pedestal
  addCylinderBetween(m, {0, -0.78f, 0}, {0, -0.68f, 0}, 0.80f, 0.76f, 48, 0);
  addCylinderBetween(m, {0, -0.68f, 0}, {0, -0.64f, 0}, 0.72f, 0.68f, 48, 1);
  addCylinderBetween(m, {0, -0.64f, -0.22f}, {0, -0.08f, -0.22f}, 0.072f, 0.062f, 20, 1);
  return m;
}

// ── Product 2: Saql Architectural Kettle ────────────────────────────────────
static Mesh buildKettle() {
  Mesh m;
  std::vector<std::pair<float, float>> bodyProf = {
    {0.0f, -0.62f}, {0.56f, -0.62f}, {0.64f, -0.56f}, {0.68f, -0.34f},
    {0.62f, -0.02f}, {0.48f, 0.28f}, {0.42f, 0.44f}, {0.46f, 0.48f},
    {0.40f, 0.50f}, {0.38f, 0.42f}
  };
  addLathe(m, bodyProf, 48, 0);

  // Brass waist collar ring
  std::vector<std::pair<float, float>> bandProf = {
    {0.58f, -0.06f}, {0.635f, -0.04f}, {0.635f, 0.02f}, {0.57f, 0.04f}
  };
  addLathe(m, bandProf, 48, 1);

  // Stepped lid + turned finial
  std::vector<std::pair<float, float>> lidProf = {
    {0.41f, 0.48f}, {0.43f, 0.53f}, {0.32f, 0.58f}, {0.10f, 0.60f}, {0.0f, 0.60f}
  };
  addLathe(m, lidProf, 40, 1);
  std::vector<std::pair<float, float>> knobProf = {
    {0.06f, 0.59f}, {0.055f, 0.66f}, {0.125f, 0.72f}, {0.115f, 0.77f}, {0.0f, 0.78f}
  };
  addLathe(m, knobProf, 32, 2);

  // Smooth spline helper for silky gooseneck spout & handle
  auto smoothCurve = [](const std::vector<Vec3>& ctrl, const std::vector<float>& cr, int sub) {
    std::vector<Vec3> op;
    std::vector<float> orad;
    int n = static_cast<int>(ctrl.size());
    for (int i = 0; i < n - 1; ++i) {
      Vec3 p0 = ctrl[std::max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[std::min(n - 1, i + 2)];
      float r1 = cr[i], r2 = cr[i + 1];
      for (int s = 0; s < sub; ++s) {
        float t = static_cast<float>(s) / sub;
        float t2 = t * t, t3 = t2 * t;
        Vec3 p = (p1 * 2.0f + (p2 - p0) * t + (p0 * 2.0f - p1 * 5.0f + p2 * 4.0f - p3) * t2 + (p1 * 3.0f - p0 - p2 * 3.0f + p3) * t3) * 0.5f;
        op.push_back(p);
        orad.push_back(r1 + (r2 - r1) * t);
      }
    }
    op.push_back(ctrl.back());
    orad.push_back(cr.back());
    return std::make_pair(op, orad);
  };

  // Gooseneck pouring spout
  auto sp = smoothCurve(
    {{0.56f, -0.36f, 0.0f}, {0.82f, -0.22f, 0.0f}, {0.98f, 0.04f, 0.0f}, {1.02f, 0.34f, 0.0f}, {1.12f, 0.54f, 0.0f}, {1.26f, 0.56f, 0.0f}},
    {0.108f, 0.086f, 0.070f, 0.058f, 0.050f, 0.040f},
    5
  );
  addSweptTube(m, sp.first, sp.second, 24, 1);

  // Sculpted counterbalanced handle
  auto hd = smoothCurve(
    {{-0.45f, 0.36f, 0.0f}, {-0.84f, 0.40f, 0.0f}, {-1.02f, 0.22f, 0.0f}, {-1.02f, -0.18f, 0.0f}, {-0.82f, -0.44f, 0.0f}, {-0.58f, -0.48f, 0.0f}},
    {0.066f, 0.070f, 0.066f, 0.064f, 0.062f, 0.058f},
    5
  );
  addSweptTube(m, hd.first, hd.second, 24, 2);

  // Base foot ring
  addCylinderBetween(m, {0, -0.66f, 0}, {0, -0.60f, 0}, 0.52f, 0.58f, 48, 1);
  return m;
}

// ── Product 3: Saql Acoustic Monolith ───────────────────────────────────────
static Mesh buildSpeaker() {
  Mesh m;
  // Main architectural enclosure
  addBox(m, {0, 0.06f, 0}, {0.56f, 0.78f, 0.48f}, 0);
  // Subtle front acoustic baffle plate
  addBox(m, {0, 0.06f, 0.495f}, {0.49f, 0.70f, 0.03f}, 2);
  // Brass accent vertical edge rails
  addBox(m, {-0.53f, 0.06f, 0.49f}, {0.032f, 0.73f, 0.036f}, 1);
  addBox(m, {0.53f, 0.06f, 0.49f}, {0.032f, 0.73f, 0.036f}, 1);

  // Lower woofer waveguide & recessed cone
  std::vector<std::pair<float, float>> woofer = {
    {0.36f, 0.51f}, {0.37f, 0.57f}, {0.31f, 0.59f}, {0.22f, 0.50f}, {0.09f, 0.48f}, {0.0f, 0.54f}
  };
  Mesh wMesh;
  addLathe(wMesh, woofer, 44, 1);
  for (auto& v : wMesh.verts) {
    Vec3 p{v.pos.x, -v.pos.z - 0.14f, v.pos.y};
    Vec3 n{v.norm.x, -v.norm.z, v.norm.y};
    m.addVert(p, n, v.part);
  }
  int wOff = static_cast<int>(m.verts.size() - wMesh.verts.size());
  for (const auto& t : wMesh.tris) m.addTri(t.a + wOff, t.b + wOff, t.c + wOff, t.part);

  // Upper tweeter ring
  std::vector<std::pair<float, float>> tweeter = {
    {0.17f, 0.51f}, {0.18f, 0.56f}, {0.12f, 0.56f}, {0.07f, 0.50f}, {0.0f, 0.54f}
  };
  Mesh tMesh;
  addLathe(tMesh, tweeter, 36, 1);
  for (auto& v : tMesh.verts) {
    Vec3 p{v.pos.x, -v.pos.z + 0.44f, v.pos.y};
    Vec3 n{v.norm.x, -v.norm.z, v.norm.y};
    m.addVert(p, n, v.part);
  }
  int tOff = static_cast<int>(m.verts.size() - tMesh.verts.size());
  for (const auto& t : tMesh.tris) m.addTri(t.a + tOff, t.b + tOff, t.c + tOff, t.part);

  // Top machined rotary control dial
  addCylinderBetween(m, {0.22f, 0.84f, 0.0f}, {0.22f, 0.94f, 0.0f}, 0.16f, 0.155f, 32, 1);
  addCylinderBetween(m, {-0.22f, 0.84f, 0.0f}, {-0.22f, 0.90f, 0.0f}, 0.08f, 0.078f, 24, 1);

  // 4 machined isolation feet
  for (float fx : {-0.40f, 0.40f}) {
    for (float fz : {-0.34f, 0.34f}) {
      addCylinderBetween(m, {fx, -0.82f, fz}, {fx, -0.72f, fz}, 0.08f, 0.11f, 20, 1);
    }
  }
  return m;
}

// ── Product 4: Saql Faceted Flacon ──────────────────────────────────────────
static Mesh buildFlacon() {
  Mesh m;
  // 16-faceted architectural glass bottle
  std::vector<std::pair<float, float>> bottleProf = {
    {0.0f, -0.68f}, {0.58f, -0.68f}, {0.66f, -0.58f}, {0.68f, -0.35f},
    {0.64f, 0.12f}, {0.54f, 0.30f}, {0.28f, 0.36f}, {0.22f, 0.44f}, {0.0f, 0.44f}
  };
  addLathe(m, bottleProf, 16, 0, PI / 16.0f);

  // Front inset metallic label plaque seated flush against glass face
  addBox(m, {0.0f, -0.14f, 0.678f}, {0.21f, 0.16f, 0.018f}, 2);
  addBox(m, {0.0f, -0.11f, 0.698f}, {0.15f, 0.014f, 0.006f}, 1);
  addBox(m, {0.0f, -0.17f, 0.698f}, {0.10f, 0.010f, 0.006f}, 1);

  // Stepped collar ring
  std::vector<std::pair<float, float>> collar = {
    {0.21f, 0.36f}, {0.27f, 0.38f}, {0.27f, 0.47f}, {0.22f, 0.50f}, {0.17f, 0.50f}
  };
  addLathe(m, collar, 32, 2);

  // Weighted geometric octagonal cap
  std::vector<std::pair<float, float>> cap = {
    {0.22f, 0.49f}, {0.36f, 0.51f}, {0.42f, 0.62f}, {0.40f, 0.84f},
    {0.34f, 0.90f}, {0.0f, 0.91f}
  };
  addLathe(m, cap, 8, 1, PI / 8.0f);
  return m;
}

// ── Product 5: Saql Cantilever Lamp ─────────────────────────────────────────
static Mesh buildLamp() {
  Mesh m;
  // Heavy stepped architectural plinth base
  addCylinderBetween(m, {0, -0.82f, 0}, {0, -0.70f, 0}, 0.54f, 0.52f, 44, 0);
  addCylinderBetween(m, {0, -0.70f, 0}, {0, -0.65f, 0}, 0.46f, 0.42f, 44, 1);
  // Subtle recessed touch dimmer dial on base
  addCylinderBetween(m, {0.26f, -0.65f, 0.16f}, {0.26f, -0.61f, 0.16f}, 0.065f, 0.060f, 20, 2);

  // Sculpted curved cantilever stem (smooth Catmull-Rom tube)
  auto smoothTube = [](const std::vector<Vec3>& ctrl, const std::vector<float>& cr, int sub) {
    std::vector<Vec3> op;
    std::vector<float> orad;
    int n = static_cast<int>(ctrl.size());
    for (int i = 0; i < n - 1; ++i) {
      Vec3 p0 = ctrl[std::max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[std::min(n - 1, i + 2)];
      float r1 = cr[i], r2 = cr[i + 1];
      for (int s = 0; s < sub; ++s) {
        float t = static_cast<float>(s) / sub;
        float t2 = t * t, t3 = t2 * t;
        Vec3 p = (p1 * 2.0f + (p2 - p0) * t + (p0 * 2.0f - p1 * 5.0f + p2 * 4.0f - p3) * t2 + (p1 * 3.0f - p0 - p2 * 3.0f + p3) * t3) * 0.5f;
        op.push_back(p);
        orad.push_back(r1 + (r2 - r1) * t);
      }
    }
    op.push_back(ctrl.back());
    orad.push_back(cr.back());
    return std::make_pair(op, orad);
  };
  auto stem = smoothTube(
    {{-0.08f, -0.66f, 0.0f}, {-0.18f, -0.18f, 0.0f}, {-0.34f, 0.28f, 0.0f}, {-0.16f, 0.68f, 0.0f}, {0.20f, 0.78f, 0.0f}, {0.38f, 0.66f, 0.0f}},
    {0.055f, 0.046f, 0.040f, 0.036f, 0.032f, 0.030f},
    6
  );
  addSweptTube(m, stem.first, stem.second, 24, 1);

  // Spun conical architectural shade (capped cleanly around stem)
  std::vector<std::pair<float, float>> shadeProf = {
    {0.0f, 0.72f}, {0.06f, 0.71f}, {0.14f, 0.64f}, {0.34f, 0.48f}, {0.50f, 0.30f},
    {0.52f, 0.28f}, {0.48f, 0.28f}, {0.30f, 0.46f}, {0.0f, 0.65f}
  };
  Mesh sMesh;
  addLathe(sMesh, shadeProf, 48, 0);
  sMesh.transform({0.38f, 0.0f, 0.0f});
  int sOff = static_cast<int>(m.verts.size());
  for (const auto& v : sMesh.verts) m.addVert(v.pos, v.norm, v.part);
  for (const auto& t : sMesh.tris) m.addTri(t.a + sOff, t.b + sOff, t.c + sOff, t.part);

  // Inner brass rim collar & glowing diffuser dome
  std::vector<std::pair<float, float>> rimProf = {
    {0.485f, 0.28f}, {0.525f, 0.28f}, {0.520f, 0.315f}, {0.475f, 0.315f}
  };
  Mesh rMesh;
  addLathe(rMesh, rimProf, 48, 1);
  rMesh.transform({0.38f, 0.0f, 0.0f});
  int rOff = static_cast<int>(m.verts.size());
  for (const auto& v : rMesh.verts) m.addVert(v.pos, v.norm, v.part);
  for (const auto& t : rMesh.tris) m.addTri(t.a + rOff, t.b + rOff, t.c + rOff, t.part);

  // Opal diffuser globe underneath shade
  std::vector<std::pair<float, float>> bulbProf;
  for (int i = 0; i <= 12; ++i) {
    float a = -PI * 0.5f + (PI * i) / 12.0f;
    bulbProf.push_back({std::max(0.0f, 0.16f * std::cos(a)), 0.41f + 0.16f * std::sin(a)});
  }
  Mesh bMesh;
  addLathe(bMesh, bulbProf, 28, 2);
  bMesh.transform({0.38f, 0.0f, 0.0f});
  int bOff = static_cast<int>(m.verts.size());
  for (const auto& v : bMesh.verts) m.addVert(v.pos, v.norm, v.part);
  for (const auto& t : bMesh.tris) m.addTri(t.a + bOff, t.b + bOff, t.c + bOff, t.part);

  // Shift whole lamp slightly left so composition centers cleanly
  m.transform({-0.12f, 0.0f, 0.0f});
  return m;
}

// ── Product 6: Saql Sculpted Eyewear ────────────────────────────────────────
static Mesh buildEyewear() {
  Mesh m;
  auto addRim = [&](float cx) {
    // Octagonal beveled architectural frame ring (front)
    int segs = 28;
    float rx = 0.40f, ry = 0.30f, tube = 0.055f;
    int base = static_cast<int>(m.verts.size());
    int rings = 10;
    for (int i = 0; i <= segs; ++i) {
      float u = (2.0f * PI * i) / segs;
      // Subtle squircle architectural shaping
      float cu = std::cos(u), su = std::sin(u);
      float sx = (cu >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(cu), 0.72f);
      float sy = (su >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(su), 0.78f);
      Vec3 center{cx + sx * rx, 0.04f + sy * ry, 0.32f};
      Vec3 outDir = normalize({sx, sy, 0.0f});
      Vec3 fwd{0.0f, 0.0f, 1.0f};
      for (int j = 0; j <= rings; ++j) {
        float v = (2.0f * PI * j) / rings;
        Vec3 n = normalize(outDir * std::cos(v) + fwd * std::sin(v));
        m.addVert(center + n * tube, n, 0);
      }
    }
    int stride = rings + 1;
    for (int i = 0; i < segs; ++i) {
      for (int j = 0; j < rings; ++j) {
        int a = base + i * stride + j;
        int b = a + 1;
        int c = base + (i + 1) * stride + j + 1;
        int d = base + (i + 1) * stride + j;
        m.addQuad(a, b, c, d, 0);
      }
    }
    // Tinted architectural lens disk seated inside rim
    int lc = m.addVert({cx, 0.04f, 0.315f}, {0, 0, 1}, 2);
    int lBase = static_cast<int>(m.verts.size());
    for (int i = 0; i <= segs; ++i) {
      float u = (2.0f * PI * i) / segs;
      float cu = std::cos(u), su = std::sin(u);
      float sx = (cu >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(cu), 0.72f);
      float sy = (su >= 0 ? 1.0f : -1.0f) * std::pow(std::fabs(su), 0.78f);
      m.addVert({cx + sx * (rx - 0.02f), 0.04f + sy * (ry - 0.02f), 0.315f}, {0, 0, 1}, 2);
    }
    for (int i = 0; i < segs; ++i) {
      m.addTri(lc, lBase + i, lBase + i + 1, 2);
    }
  };

  addRim(-0.50f);
  addRim(0.50f);

  // Sculpted metallic double bridge
  addCylinderBetween(m, {-0.14f, 0.16f, 0.32f}, {0.14f, 0.16f, 0.32f}, 0.032f, 0.032f, 16, 1);
  addCylinderBetween(m, {-0.16f, 0.30f, 0.32f}, {0.16f, 0.30f, 0.32f}, 0.020f, 0.020f, 16, 1);

  // Side accent lugs & hinges + sculpted temples
  for (float sx : {-1.0f, 1.0f}) {
    addBox(m, {sx * 0.94f, 0.16f, 0.28f}, {0.075f, 0.048f, 0.065f}, 1);
    addBox(m, {sx * 0.97f, 0.15f, -0.22f}, {0.032f, 0.040f, 0.50f}, 0, sx * 0.04f);
    // Seamless curved ear tip meeting temple arm end (arm back end is at sx*0.95, 0.15, -0.72)
    addBox(m, {sx * 0.945f, 0.072f, -0.825f}, {0.033f, 0.041f, 0.15f}, 1, sx * 0.04f, -0.58f);
  }

  // Minimalist display plinth beneath eyewear
  addCylinderBetween(m, {0, -0.54f, -0.10f}, {0, -0.45f, -0.10f}, 0.72f, 0.68f, 44, 0);
  addCylinderBetween(m, {0, -0.45f, -0.10f}, {0, -0.41f, -0.10f}, 0.64f, 0.60f, 44, 1);
  addCylinderBetween(m, {-0.30f, -0.41f, 0.31f}, {-0.30f, -0.24f, 0.31f}, 0.032f, 0.026f, 16, 1);
  addCylinderBetween(m, {0.30f, -0.41f, 0.31f}, {0.30f, -0.24f, 0.31f}, 0.032f, 0.026f, 16, 1);
  return m;
}

static Mesh buildProductMesh(const std::string& id) {
  Mesh m;
  if (id == "chronograph") m = buildChronograph();
  else if (id == "kettle") m = buildKettle();
  else if (id == "speaker") m = buildSpeaker();
  else if (id == "lamp") m = buildLamp();
  else if (id == "eyewear") m = buildEyewear();
  else m = buildFlacon();
  m.recomputeNormals();
  return m;
}

// ── Export exact C++ geometry to JSON for WebGL 2 live stage ────────────────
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

// ── Blender Principled BSDF Procedural Noise & PBR Renderer ─────────────────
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
  return {hash31(ix, iy, iz), hash31(ix + 31, iy + 17, iz + 53), hash31(ix + 97, iy + 61, iz + 113)};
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
  float val = 0.0f, amp = 0.5f;
  for (int i = 0; i < 3; ++i) {
    val += amp * noise3(p);
    p = {p.x * 2.07f + 1.3f, p.y * 2.03f - 0.7f, p.z * 2.11f + 2.1f};
    amp *= 0.5f;
  }
  return val;
}

static void voronoi3(Vec3 p, float& outF1, float& outCell) {
  int bx = static_cast<int>(std::floor(p.x - 0.5f));
  int by = static_cast<int>(std::floor(p.y - 0.5f));
  int bz = static_cast<int>(std::floor(p.z - 0.5f));
  float minD2 = 1e9f, bestId = 0.0f;
  for (int dz = 0; dz <= 1; ++dz) {
    for (int dy = 0; dy <= 1; ++dy) {
      for (int dx = 0; dx <= 1; ++dx) {
        int cx = bx + dx, cy = by + dy, cz = bz + dz;
        Vec3 rnd = hash33(cx, cy, cz);
        Vec3 fp = {cx + 0.16f + 0.68f * rnd.x, cy + 0.16f + 0.68f * rnd.y, cz + 0.16f + 0.68f * rnd.z};
        Vec3 d = fp - p;
        float d2 = dot(d, d);
        if (d2 < minD2) { minD2 = d2; bestId = rnd.x; }
      }
    }
  }
  outF1 = std::sqrt(minD2);
  outCell = bestId;
}

static float evalCoreSurfaceHeight(Vec3 wp, int part, int matType) {
  if (matType == 4) {
    if (part == 1) return 0.16f * std::sin(std::atan2(wp.x, wp.z) * 40.0f);
    float f1 = 0.0f, cid = 0.0f;
    voronoi3(wp * 16.0f, f1, cid);
    float drop = clampf(1.0f - f1 * 3.3f, 0.0f, 1.0f);
    return (cid > 0.45f ? drop * drop * 0.42f : 0.0f);
  }
  if (matType == 5) {
    float wheel = std::sin(wp.y * 68.0f + fbm3(wp * 4.5f) * 2.0f) * 0.10f;
    float f1 = 0.0f, cid = 0.0f;
    voronoi3(wp * 24.0f, f1, cid);
    return wheel + ((cid < 0.18f && f1 < 0.25f) ? -0.14f : 0.0f) + 0.07f * fbm3(wp * 14.0f);
  }
  if (matType == 3) {
    if (part == 2) return 0.12f * fbm3(wp * 26.0f);
    return 0.028f * noise3({wp.x * 36.0f, wp.y * 36.0f, wp.z * 36.0f});
  }
  if (part == 2) return 0.055f * std::sin(std::hypot(wp.x, wp.z) * 96.0f);
  return 0.038f * noise3({std::atan2(wp.x, wp.z) * 7.0f, wp.y * 46.0f, wp.x * 6.0f});
}

static Vec3 perturbCoreNormal(Vec3 wp, Vec3 n, int part, int matType, float amp) {
  if (amp <= 1e-4f) return n;
  const float e = 0.009f;
  float h0 = evalCoreSurfaceHeight(wp, part, matType);
  float hx = evalCoreSurfaceHeight(wp + Vec3(e, 0, 0), part, matType);
  float hy = evalCoreSurfaceHeight(wp + Vec3(0, e, 0), part, matType);
  float hz = evalCoreSurfaceHeight(wp + Vec3(0, 0, e), part, matType);
  Vec3 grad{(hx - h0) / e, (hy - h0) / e, (hz - h0) / e};
  return normalize(n - (grad - n * dot(grad, n)) * amp);
}

struct RenderConfig {
  int width = 640;
  int height = 420;
  Vec3 eye{2.4f, 1.75f, 2.8f};
  Vec3 target{0.0f, 0.1f, 0.0f};
  float fovDeg = 36.0f;
  Vec3 bodyColor{0.15f, 0.16f, 0.18f};
  Vec3 accentColor{0.85f, 0.65f, 0.28f};
  Vec3 detailColor{0.92f, 0.88f, 0.78f};
  float metalness = 0.85f;
  float roughness = 0.28f;
  Vec3 bgTop{0.06f, 0.07f, 0.10f};
  Vec3 bgBottom{0.02f, 0.025f, 0.04f};
  int matType = -1;
};

static Vec3 acesTonemap(Vec3 x) {
  auto f = [](float v) {
    float a = 2.51f, b = 0.03f, c = 2.43f, d = 0.59f, e = 0.14f;
    return clampf((v * (a * v + b)) / (v * (c * v + d) + e), 0.0f, 1.0f);
  };
  return {f(x.x), f(x.y), f(x.z)};
}

static float ggxD(float ndh, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndh * ndh) * (a2 - 1.0f) + 1.0f;
  return a2 / std::max(1e-5f, PI * d * d);
}

static float ggxAnisoDCore(Vec3 n, Vec3 h, Vec3 t, Vec3 b, float ax, float ay) {
  float ndh = std::max(0.001f, dot(n, h));
  float tdh = dot(t, h), bdh = dot(b, h);
  float d = (tdh * tdh) / (ax * ax) + (bdh * bdh) / (ay * ay) + ndh * ndh;
  return 1.0f / std::max(1e-5f, PI * ax * ay * d * d);
}

static float g1Core(float ndv, float rough) {
  float k = ((rough + 1.0f) * (rough + 1.0f)) / 8.0f;
  return ndv / std::max(1e-4f, ndv * (1.0f - k) + k);
}

static Vec3 evalCoreStudioEnv(Vec3 dir, float rough, Vec3 bgTopLin, Vec3 bgBotLin, Vec3 accentLin) {
  float y = dir.y * 0.5f + 0.5f;
  Vec3 grad = lerp3(bgBotLin * 0.9f, bgTopLin * 2.25f, y);
  float sharp = clampf(1.0f - rough * 1.15f, 0.05f, 1.0f);
  float topBox = std::pow(clampf(dir.y, 0.0f, 1.0f), 3.0f + 20.0f * sharp) * std::exp(-dir.z * dir.z * (1.5f + 8.0f * sharp));
  float keyScrim = std::pow(clampf(dot(dir, normalize({0.64f, 0.42f, 0.64f})), 0.0f, 1.0f), 2.5f + 18.0f * sharp);
  float rimScrim = std::pow(clampf(dot(dir, normalize({-0.78f, 0.34f, -0.52f})), 0.0f, 1.0f), 3.0f + 14.0f * sharp);
  float horizon = std::exp(-dir.y * dir.y * 10.0f);
  return grad
       + Vec3(1.12f, 1.10f, 1.04f) * (topBox * (0.45f + 1.40f * sharp))
       + Vec3(1.06f, 1.00f, 0.92f) * (keyScrim * (0.38f + 1.12f * sharp))
       + Vec3(0.75f, 0.88f, 1.22f) * (rimScrim * (0.28f + 0.82f * sharp))
       + lerp3(Vec3(0.16f, 0.16f, 0.16f), accentLin * 0.42f, 0.25f) * horizon;
}

static int inferCoreMatType(const std::string& pid, float metalness, int explicitMat) {
  if (explicitMat >= 0 && explicitMat <= 5) return explicitMat;
  if (pid == "flacon") return 4;
  if (pid == "kettle" && metalness < 0.25f) return 5;
  if (pid == "speaker" || pid == "lamp") return 3;
  return 0;
}

static void renderPpm(const Mesh& mesh, const RenderConfig& cfg, const std::string& outPath, int matType) {
  const int W = cfg.width;
  const int H = cfg.height;
  std::vector<Vec3> color(W * H, Vec3(0, 0, 0));
  std::vector<float> zbuf(W * H, std::numeric_limits<float>::infinity());
  std::vector<int> hitPart(W * H, -1);
  std::vector<Vec3> hitWp(W * H, Vec3(0, 0, 0));
  std::vector<Vec3> hitWn(W * H, Vec3(0, 1, 0));

  Vec3 linTop = {cfg.bgTop.x * cfg.bgTop.x * 1.45f, cfg.bgTop.y * cfg.bgTop.y * 1.45f, cfg.bgTop.z * cfg.bgTop.z * 1.45f};
  Vec3 linBot = {cfg.bgBottom.x * cfg.bgBottom.x * 0.88f, cfg.bgBottom.y * cfg.bgBottom.y * 0.88f, cfg.bgBottom.z * cfg.bgBottom.z * 0.88f};
  for (int y = 0; y < H; ++y) {
    float vy = static_cast<float>(y) / std::max(1, H - 1);
    Vec3 rowBase = linTop * (1.0f - vy) + linBot * vy;
    for (int x = 0; x < W; ++x) {
      float vx = static_cast<float>(x) / std::max(1, W - 1) - 0.5f;
      float radial = std::exp(-(vx * vx * 4.6f + (vy - 0.42f) * (vy - 0.42f) * 4.0f));
      Vec3 glow = cfg.accentColor * (0.048f * radial);
      float floorBand = clampf((vy - 0.74f) * 3.8f, 0.0f, 1.0f);
      float shadow = std::exp(-(vx * vx * 11.0f + (vy - 0.80f) * (vy - 0.80f) * 46.0f));
      Vec3 c = rowBase + glow + Vec3(0.008f, 0.009f, 0.012f) * floorBand;
      c = c * (1.0f - 0.68f * shadow);
      color[y * W + x] = c;
    }
  }

  Vec3 fwd = normalize(cfg.target - cfg.eye);
  Vec3 right = normalize(cross(fwd, Vec3(0, 1, 0)));
  Vec3 up = cross(right, fwd);
  float tanHalf = std::tan((cfg.fovDeg * PI / 180.0f) * 0.5f);
  float aspect = static_cast<float>(W) / std::max(1, H);

  auto project = [&](Vec3 p, float& sx, float& sy, float& sz) -> bool {
    Vec3 d = p - cfg.eye;
    float cz = dot(d, fwd);
    if (cz <= 0.1f) return false;
    float cx = dot(d, right);
    float cy = dot(d, up);
    float nx = cx / (cz * tanHalf * aspect);
    float ny = cy / (cz * tanHalf);
    sx = (nx * 0.5f + 0.5f) * W;
    sy = (0.5f - ny * 0.5f) * H;
    sz = cz;
    return true;
  };

  auto edgeFn = [](float ax, float ay, float bx, float by, float px, float py) {
    return (px - ax) * (by - ay) - (py - ay) * (bx - ax);
  };

  for (const auto& t : mesh.tris) {
    const auto& va = mesh.verts[t.a];
    const auto& vb = mesh.verts[t.b];
    const auto& vc = mesh.verts[t.c];
    float ax, ay, az, bx, by, bz, cx, cy, cz;
    if (!project(va.pos, ax, ay, az) || !project(vb.pos, bx, by, bz) || !project(vc.pos, cx, cy, cz)) continue;
    float area = edgeFn(ax, ay, bx, by, cx, cy);
    if (std::fabs(area) < 1e-4f) continue;

    int minX = std::max(0, static_cast<int>(std::floor(std::min({ax, bx, cx}))));
    int maxX = std::min(W - 1, static_cast<int>(std::ceil(std::max({ax, bx, cx}))));
    int minY = std::max(0, static_cast<int>(std::floor(std::min({ay, by, cy}))));
    int maxY = std::min(H - 1, static_cast<int>(std::ceil(std::max({ay, by, cy}))));
    float invArea = 1.0f / area;

    for (int py = minY; py <= maxY; ++py) {
      for (int px = minX; px <= maxX; ++px) {
        float w0 = edgeFn(bx, by, cx, cy, px + 0.5f, py + 0.5f) * invArea;
        float w1 = edgeFn(cx, cy, ax, ay, px + 0.5f, py + 0.5f) * invArea;
        float w2 = 1.0f - w0 - w1;
        if (w0 < -0.0005f || w1 < -0.0005f || w2 < -0.0005f) continue;

        float invZ = w0 / az + w1 / bz + w2 / cz;
        float z = 1.0f / invZ;
        int idx = py * W + px;
        if (z < zbuf[idx]) {
          zbuf[idx] = z;
          hitPart[idx] = t.part;
          hitWp[idx] = (va.pos * (w0 / az) + vb.pos * (w1 / bz) + vc.pos * (w2 / cz)) * z;
          hitWn[idx] = (va.norm * (w0 / az) + vb.norm * (w1 / bz) + vc.norm * (w2 / cz)) * z;
        }
      }
    }
  }

  Vec3 lKey = normalize({0.65f, 0.85f, 0.72f});
  Vec3 lFill = normalize({-0.82f, 0.35f, 0.45f});
  Vec3 lRim = normalize({-0.25f, 0.60f, -0.95f});
  Vec3 linBody = {std::pow(cfg.bodyColor.x, 2.2f), std::pow(cfg.bodyColor.y, 2.2f), std::pow(cfg.bodyColor.z, 2.2f)};
  Vec3 linAcc  = {std::pow(cfg.accentColor.x, 2.2f), std::pow(cfg.accentColor.y, 2.2f), std::pow(cfg.accentColor.z, 2.2f)};
  Vec3 linDet  = {std::pow(cfg.detailColor.x, 2.2f), std::pow(cfg.detailColor.y, 2.2f), std::pow(cfg.detailColor.z, 2.2f)};

  auto shadeCore = [&](Vec3 wp, Vec3 wn, int part) -> Vec3 {
    Vec3 geomN = normalize(wn);
    Vec3 v = normalize(cfg.eye - wp);
    if (dot(geomN, v) < 0.0f) geomN = geomN * -1.0f;

    Vec3 base = (part == 1) ? linAcc : (part == 2) ? linDet : linBody;
    float rough = cfg.roughness;
    float metal = cfg.metalness;
    float clearcoat = 0.0f, coatRough = 0.05f, subsurface = 0.0f, sheen = 0.0f, anisotropy = 0.0f, bumpAmp = 0.08f;
    bool isGlass = false;

    if (matType == 4) {
      if (part == 1) {
        metal = 0.96f; rough = 0.18f; anisotropy = 0.55f; bumpAmp = 0.042f;
      } else {
        float rimN = 1.0f - std::max(0.0f, dot(geomN, v));
        base = lerp3(base * 0.58f, base * 1.35f, std::pow(rimN, 1.35f));
        metal = 0.06f; rough = 0.10f; clearcoat = 1.0f; coatRough = 0.03f; subsurface = 0.62f; isGlass = true; bumpAmp = 0.055f;
      }
    } else if (matType == 5) {
      if (part == 1) { metal = 0.95f; rough = 0.20f; anisotropy = 0.45f; bumpAmp = 0.014f; }
      else {
        float f1 = 0, cid = 0; voronoi3(wp * 24.0f, f1, cid);
        bool fleck = (cid < 0.20f && f1 < 0.25f);
        base = fleck ? base * 0.35f : base * (0.86f + 0.22f * fbm3(wp * 9.0f));
        metal = 0.0f; rough = clampf(cfg.roughness, 0.16f, 0.68f); clearcoat = 0.58f; coatRough = 0.08f; subsurface = 0.20f; bumpAmp = 0.034f;
      }
    } else if (matType == 3) {
      if (part == 2) { metal = 0.0f; rough = 0.58f; sheen = 0.72f; bumpAmp = 0.036f; }
      else if (part == 1) { metal = 0.96f; rough = 0.16f; anisotropy = 0.55f; bumpAmp = 0.014f; }
      else {
        float flake = hash31(static_cast<int>(wp.x * 160), static_cast<int>(wp.y * 160), static_cast<int>(wp.z * 160));
        base = base * (0.94f + 0.10f * flake);
        metal = clampf(cfg.metalness, 0.30f, 0.92f); rough = clampf(cfg.roughness, 0.16f, 0.52f); clearcoat = 0.35f; bumpAmp = 0.010f;
      }
    } else {
      if (part == 1) { metal = 0.97f; rough = clampf(cfg.roughness * 0.75f, 0.10f, 0.34f); anisotropy = 0.72f; clearcoat = 0.24f; bumpAmp = 0.014f; }
      else if (part == 2) {
        float g = 0.5f + 0.5f * std::sin(std::hypot(wp.x, wp.z) * 96.0f);
        base = base * (0.88f + 0.20f * g);
        metal = 0.25f; rough = 0.12f; clearcoat = 0.94f; coatRough = 0.025f; bumpAmp = 0.010f;
      } else {
        float st = fbm3({std::atan2(wp.x, wp.z) * 8.0f, wp.y * 46.0f, wp.z * 8.0f});
        base = base * (0.92f + 0.13f * st);
        anisotropy = metal > 0.45f ? 0.62f : 0.0f; clearcoat = metal < 0.45f ? 0.42f : 0.18f; bumpAmp = 0.014f;
      }
    }

    Vec3 n = perturbCoreNormal(wp, geomN, part, matType, bumpAmp);
    if (dot(n, v) < 0.0f) n = geomN;
    Vec3 upRef = std::fabs(n.y) < 0.96f ? Vec3(0, 1, 0) : Vec3(1, 0, 0);
    Vec3 tangent = normalize(cross(upRef, n));
    Vec3 bitangent = normalize(cross(n, tangent));
    Vec3 f0 = lerp3(Vec3(isGlass ? 0.045f : 0.04f, isGlass ? 0.045f : 0.04f, isGlass ? 0.045f : 0.04f), base, metal);

    auto evalL = [&](Vec3 lDir, Vec3 lCol) -> Vec3 {
      float rawNdl = dot(n, lDir);
      float ndl = std::max(0.0f, rawNdl);
      float ndv = std::max(0.001f, dot(n, v));
      Vec3 diffOut{0, 0, 0};
      if (subsurface > 0.01f) {
        float wrap = clampf((rawNdl + subsurface * 0.65f) / (1.0f + subsurface * 0.65f), 0.0f, 1.0f);
        diffOut = base * (wrap * (1.0f - metal) / PI) * lCol;
      } else if (ndl > 0.0f) {
        diffOut = base * ((1.0f - metal) / PI) * lCol * ndl;
      }
      if (ndl <= 0.0f) return diffOut;
      Vec3 h = normalize(lDir + v);
      float ndh = std::max(0.0f, dot(n, h)), vdh = std::max(0.0f, dot(v, h));
      float a = std::max(0.04f, rough * rough);
      float D = std::fabs(anisotropy) > 0.05f
        ? ggxAnisoDCore(n, h, tangent, bitangent, clampf(a * (1.0f + anisotropy * 0.72f), 0.015f, 0.95f), clampf(a * (1.0f - anisotropy * 0.72f), 0.015f, 0.95f))
        : ggxD(ndh, rough);
      float G = g1Core(ndv, rough) * g1Core(ndl, rough);
      Vec3 F = f0 + (Vec3(1, 1, 1) - f0) * std::pow(1.0f - vdh, 5.0f);
      Vec3 out = diffOut * (Vec3(1, 1, 1) - F) + F * ((D * G) / std::max(0.001f, 4.0f * ndv * ndl)) * lCol * ndl;
      if (clearcoat > 0.01f) {
        float cD = ggxD(ndh, coatRough);
        float cG = g1Core(ndv, coatRough) * g1Core(ndl, coatRough);
        float cF = 0.04f + 0.96f * std::pow(1.0f - vdh, 5.0f);
        out += lCol * ((cD * cG * cF) / std::max(0.001f, 4.0f * ndv * ndl) * ndl * clearcoat);
      }
      return out;
    };

    float ndv = std::max(0.0f, dot(n, v));
    Vec3 reflDir = n * (2.0f * ndv) - v;
    Vec3 envDiff = evalCoreStudioEnv(n, 0.85f, linTop, linBot, linAcc);
    Vec3 envSpec = evalCoreStudioEnv(reflDir, rough, linTop, linBot, linAcc);
    Vec3 coatEnv = evalCoreStudioEnv(reflDir, coatRough, linTop, linBot, linAcc);
    Vec3 out = envDiff * base * (1.0f - metal * 0.62f) * 0.45f;
    out += envSpec * lerp3(f0, base, metal * 0.85f) * (0.35f + 0.65f * std::pow(1.0f - ndv, 4.0f));
    if (clearcoat > 0.01f) out += coatEnv * ((0.04f + 0.96f * std::pow(1.0f - ndv, 5.0f)) * clearcoat * 0.85f);
    if (sheen > 0.01f) out += lerp3(base, Vec3(1, 1, 1), 0.6f) * (std::pow(1.0f - ndv, 3.2f) * sheen * 0.45f);
    if (isGlass) out += base * (std::pow(1.0f - ndv, 2.2f) * 0.38f + 0.14f);
    out += evalL(lKey, {3.5f, 3.3f, 2.95f});
    out += evalL(lFill, {0.95f, 1.15f, 1.50f});
    out += evalL(lRim, {2.10f, 1.88f, 1.55f});
    return out;
  };

  for (int i = 0; i < W * H; ++i) {
    if (hitPart[i] >= 0) color[i] = shadeCore(hitWp[i], hitWn[i], hitPart[i]);
  }

  std::ofstream out(outPath, std::ios::binary);
  out << "P6\n" << W << " " << H << "\n255\n";
  for (int i = 0; i < W * H; ++i) {
    Vec3 mapped = acesTonemap(color[i]);
    uint8_t r = static_cast<uint8_t>(clampf(std::pow(mapped.x, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
    uint8_t g = static_cast<uint8_t>(clampf(std::pow(mapped.y, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
    uint8_t b = static_cast<uint8_t>(clampf(std::pow(mapped.z, 1.0f / 2.2f), 0.0f, 1.0f) * 255.0f + 0.5f);
    out.put(static_cast<char>(r));
    out.put(static_cast<char>(g));
    out.put(static_cast<char>(b));
  }
}

int main(int argc, char** argv) {
  if (argc < 3) {
    std::cerr << "Usage: saql_renderer mesh <productId> <out.json>\n"
              << "       saql_renderer render <productId> <out.ppm> <w> <h> <ex> <ey> <ez> <tx> <ty> <tz> <fov> "
              << "<br> <bg> <bb> <ar> <ag> <ab> <dr> <dg> <db> <metal> <rough> <tgr> <tgg> <tgb> <bgr> <bgg> <bgb> [matType]\n";
    return 1;
  }
  std::string cmd = argv[1];
  std::string productId = argv[2];
  Mesh mesh = buildProductMesh(productId);

  if (cmd == "mesh") {
    exportMeshJson(mesh, argv[3]);
    std::cout << mesh.verts.size() << " " << mesh.tris.size() << "\n";
    return 0;
  }
  if (cmd == "render" && argc >= 30) {
    RenderConfig cfg;
    std::string outPath = argv[3];
    cfg.width = std::stoi(argv[4]);
    cfg.height = std::stoi(argv[5]);
    cfg.eye = {std::stof(argv[6]), std::stof(argv[7]), std::stof(argv[8])};
    cfg.target = {std::stof(argv[9]), std::stof(argv[10]), std::stof(argv[11])};
    cfg.fovDeg = std::stof(argv[12]);
    cfg.bodyColor = {std::stof(argv[13]), std::stof(argv[14]), std::stof(argv[15])};
    cfg.accentColor = {std::stof(argv[16]), std::stof(argv[17]), std::stof(argv[18])};
    cfg.detailColor = {std::stof(argv[19]), std::stof(argv[20]), std::stof(argv[21])};
    cfg.metalness = std::stof(argv[22]);
    cfg.roughness = std::stof(argv[23]);
    cfg.bgTop = {std::stof(argv[24]), std::stof(argv[25]), std::stof(argv[26])};
    cfg.bgBottom = {std::stof(argv[27]), std::stof(argv[28]), std::stof(argv[29])};
    if (argc >= 31) cfg.matType = std::stoi(argv[30]);
    int mt = inferCoreMatType(productId, cfg.metalness, cfg.matType);
    renderPpm(mesh, cfg, outPath, mt);
    return 0;
  }
  std::cerr << "Invalid arguments\n";
  return 1;
}
