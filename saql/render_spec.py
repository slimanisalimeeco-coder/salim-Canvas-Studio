#!/usr/bin/env python3
"""
Saql (صَقْل) On-Demand Parallel C++17 Parametric Renderer Wrapper
Reads a validated product specification JSON, generates a safe line-oriented .cad file,
runs the compiled native C++17 binary (saql/build/saql_synth) in parallel workers to produce
the exact WebGL 2 triangle mesh (.json) + 2x supersampled GGX PBR studio renders (lossless .png),
and prints the resulting metadata JSON with SHA-256 hashes to stdout.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import struct
import subprocess
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAQL_DIR = ROOT / "saql"
BIN_DIR = SAQL_DIR / "build"
BIN_PATH = BIN_DIR / "saql_synth"
GEN_ROOT = SAQL_DIR / "generated"
GEN_MESHES = GEN_ROOT / "meshes"
GEN_ASSETS = GEN_ROOT / "assets"
GEN_SPECS = GEN_ROOT / "specs"


def ppm_to_png(ppm_path: Path, png_path: Path) -> tuple[int, int, str, int]:
    raw = ppm_path.read_bytes()
    tokens = []
    i = 0
    while len(tokens) < 4 and i < len(raw):
        if raw[i:i+1] == b"#":
            i = raw.find(b"\n", i) + 1
            continue
        if raw[i] in (32, 9, 10, 13):
            i += 1
            continue
        j = i
        while j < len(raw) and raw[j] not in (32, 9, 10, 13):
            j += 1
        tokens.append(raw[i:j].decode("ascii"))
        i = j
    header_end = i + 1
    if tokens[0] != "P6":
        raise ValueError(f"Unsupported PPM format: {tokens[0]}")
    w, h = int(tokens[1]), int(tokens[2])
    rgb = raw[header_end:header_end + w * h * 3]

    stride = w * 3
    scanlines = bytearray()
    for y in range(h):
        scanlines.append(0)
        scanlines.extend(rgb[y * stride:(y + 1) * stride])

    def chunk(ctype: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(ctype + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + ctype + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(scanlines), level=6)
    png_bytes = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    png_path.write_bytes(png_bytes)
    sha = hashlib.sha256(png_bytes).hexdigest()
    return w, h, sha, len(png_bytes)


def num(v, lo=-10.0, hi=10.0, default=0.0) -> str:
    try:
        f = float(v)
    except (TypeError, ValueError):
        f = default
    f = max(lo, min(hi, f))
    return f"{f:.4f}"


def part_idx(v) -> int:
    try:
        return max(0, min(3, int(v)))
    except (TypeError, ValueError):
        return 0


def build_cad_lines(primitives: list[dict], mat_type: int = -1) -> list[str]:
    lines = ["# Generated safely for Saql native C++17 synthesizer"]
    if mat_type >= 0:
        lines.append(f"# MATTYPE {int(mat_type)}")
    for prim in primitives[:40]:
        ptype = str(prim.get("type", "")).upper()
        part = part_idx(prim.get("part", 0))
        pos = prim.get("pos", [0, 0, 0])
        rot = prim.get("rot", [0, 0, 0])
        px, py, pz = num(pos[0]), num(pos[1]), num(pos[2])
        rx, ry, rz = num(rot[0], -360, 360), num(rot[1], -360, 360), num(rot[2], -360, 360)

        if ptype == "LATHE":
            prof = prim.get("profile", [])[:24]
            if len(prof) < 2:
                continue
            segs = max(12, min(72, int(prim.get("segs", 40))))
            coords = " ".join(f"{num(p[0], 0, 4)} {num(p[1], -4, 4)}" for p in prof)
            lines.append(f"LATHE {part} {px} {py} {pz} {rx} {ry} {rz} {segs} {len(prof)} {coords}")
        elif ptype == "BBOX":
            h = prim.get("half", [0.3, 0.3, 0.3])
            bv = num(prim.get("bevel", 0.06), 0.005, 0.5, 0.06)
            lines.append(f"BBOX {part} {px} {py} {pz} {rx} {ry} {rz} {num(h[0], 0.01, 4)} {num(h[1], 0.01, 4)} {num(h[2], 0.01, 4)} {bv}")
        elif ptype == "BOX":
            h = prim.get("half", [0.3, 0.3, 0.3])
            lines.append(f"BOX {part} {px} {py} {pz} {rx} {ry} {rz} {num(h[0], 0.01, 4)} {num(h[1], 0.01, 4)} {num(h[2], 0.01, 4)}")
        elif ptype == "CYL":
            p0 = prim.get("p0", [0, 0, 0])
            p1 = prim.get("p1", [0, 1, 0])
            r0 = num(prim.get("r0", 0.2), 0.0, 4, 0.2)
            r1 = num(prim.get("r1", 0.2), 0.0, 4, 0.2)
            segs = max(12, min(64, int(prim.get("segs", 32))))
            lines.append(
                f"CYL {part} {px} {py} {pz} {rx} {ry} {rz} "
                f"{num(p0[0])} {num(p0[1])} {num(p0[2])} {num(p1[0])} {num(p1[1])} {num(p1[2])} {r0} {r1} {segs}"
            )
        elif ptype == "SPHERE":
            rad = prim.get("radii", [0.3, 0.3, 0.3])
            stacks = max(10, min(32, int(prim.get("stacks", 18))))
            slices = max(16, min(48, int(prim.get("slices", 32))))
            lines.append(
                f"SPHERE {part} {px} {py} {pz} {rx} {ry} {rz} "
                f"{num(rad[0], 0.02, 4)} {num(rad[1], 0.02, 4)} {num(rad[2], 0.02, 4)} {stacks} {slices}"
            )
        elif ptype == "TORUS":
            majR = num(prim.get("majorR", 0.4), 0.03, 4, 0.4)
            minR = num(prim.get("minorR", 0.06), 0.008, 1.5, 0.06)
            arc = num(prim.get("arcDeg", 360), 20, 360, 360)
            majS = max(12, min(64, int(prim.get("majorSegs", 40))))
            minS = max(8, min(28, int(prim.get("minorSegs", 16))))
            lines.append(f"TORUS {part} {px} {py} {pz} {rx} {ry} {rz} {majR} {minR} {arc} {majS} {minS}")
        elif ptype == "TUBE":
            pts = prim.get("points", [])[:12]
            if len(pts) < 2:
                continue
            r0 = num(prim.get("r0", 0.05), 0.008, 1.5, 0.05)
            r1 = num(prim.get("r1", 0.04), 0.008, 1.5, 0.04)
            segs = max(12, min(48, int(prim.get("segs", 28))))
            rings = max(8, min(24, int(prim.get("rings", 14))))
            coords = " ".join(f"{num(p[0])} {num(p[1])} {num(p[2])}" for p in pts)
            lines.append(f"TUBE {part} {px} {py} {pz} {rx} {ry} {rz} {r0} {r1} {segs} {rings} {len(pts)} {coords}")
        elif ptype == "SQUIRCLE":
            rxS = num(prim.get("rx", 0.4), 0.05, 4, 0.4)
            ryS = num(prim.get("ry", 0.3), 0.05, 4, 0.3)
            tube = num(prim.get("tube", 0.05), 0.008, 1.0, 0.05)
            pwr = num(prim.get("power", 0.72), 0.25, 1.5, 0.72)
            segs = max(16, min(56, int(prim.get("segs", 36))))
            rings = max(8, min(20, int(prim.get("rings", 12))))
            lines.append(f"SQUIRCLE {part} {px} {py} {pz} {rx} {ry} {rz} {rxS} {ryS} {tube} {pwr} {segs} {rings}")
        elif ptype == "SHOE":
            lines.append(f"SHOE {part} {px} {py} {pz} {rx} {ry} {rz}")
    return lines


def ensure_binary():
    src_path = SAQL_DIR / "ai_synth.cpp"
    need_build = not BIN_PATH.exists() or (
        src_path.exists() and src_path.stat().st_mtime > BIN_PATH.stat().st_mtime
    )
    if need_build:
        BIN_DIR.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["g++", "-O3", "-std=c++17", str(src_path), "-o", str(BIN_PATH)],
            check=True,
        )


def render_one_view(pid: str, cad_path: Path, fin: dict, fid: str, view: dict, emissive: float, mat_type: int = -1) -> dict:
    vid = view["id"]
    png_name = f"{pid}__{fid}__{vid}.png"
    png_path = GEN_ASSETS / png_name
    tmp_ppm = BIN_DIR / f"tmp_{pid}_{fid}_{vid}.ppm"
    try:
        fin_mat = int(fin.get("matType", mat_type)) if fin.get("matType") is not None else int(mat_type)
        cmd = [
            str(BIN_PATH), "render", str(cad_path), str(tmp_ppm),
            str(view["width"]), str(view["height"]),
            str(view["dir"][0]), str(view["dir"][1]), str(view["dir"][2]),
            str(view["distScale"]), str(view["fov"]),
            str(fin["bodyColor"][0]), str(fin["bodyColor"][1]), str(fin["bodyColor"][2]),
            str(fin["accentColor"][0]), str(fin["accentColor"][1]), str(fin["accentColor"][2]),
            str(fin["detailColor"][0]), str(fin["detailColor"][1]), str(fin["detailColor"][2]),
            str(fin["metalness"]), str(fin["roughness"]),
            str(fin["bgTop"][0]), str(fin["bgTop"][1]), str(fin["bgTop"][2]),
            str(fin["bgBottom"][0]), str(fin["bgBottom"][1]), str(fin["bgBottom"][2]),
            str(emissive),
            str(fin_mat),
        ]
        subprocess.run(cmd, check=True)
        w, h, sha, nbytes = ppm_to_png(tmp_ppm, png_path)
    finally:
        if tmp_ppm.exists():
            tmp_ppm.unlink()
    url = f"/api/saql/media/assets/{png_name}"
    return {
        "productId": pid,
        "finishId": fid,
        "viewId": vid,
        "url": url,
        "source": f"saql/ai_synth.cpp::{pid}",
        "width": w,
        "height": h,
        "bytes": nbytes,
        "sha256": sha[:16],
    }


def main():
    if len(sys.argv) < 2:
        raise SystemExit("Usage: render_spec.py <product_spec.json>")
    ensure_binary()
    for d in (GEN_MESHES, GEN_ASSETS, GEN_SPECS):
        d.mkdir(parents=True, exist_ok=True)

    spec_file = Path(sys.argv[1]).resolve()
    spec = json.loads(spec_file.read_text(encoding="utf-8"))
    pid = "".join(c for c in str(spec["id"]).lower() if c.isalnum() or c in ("_", "-"))[:48]
    if not pid:
        raise ValueError("Invalid product id")

    mat_type = int(spec.get("matType", -1)) if spec.get("matType") is not None else -1
    cad_path = GEN_SPECS / f"{pid}.cad"
    cad_lines = build_cad_lines(spec.get("primitives", []), mat_type)
    cad_path.write_text("\n".join(cad_lines) + "\n", encoding="utf-8")

    mesh_path = GEN_MESHES / f"{pid}.json"
    res = subprocess.run(
        [str(BIN_PATH), "mesh", str(cad_path), str(mesh_path)],
        check=True,
        capture_output=True,
        text=True,
    )
    vcount, tcount = map(int, res.stdout.strip().split())
    mesh_sha = hashlib.sha256(mesh_path.read_bytes()).hexdigest()[:16]

    views = [
        {"id": "hero", "width": 640, "height": 420, "dir": [0.58, 0.34, 0.74], "distScale": 1.04, "fov": 34},
        {"id": "detail", "width": 640, "height": 420, "dir": [-0.62, 0.44, 0.65], "distScale": 0.90, "fov": 32},
        {"id": "profile", "width": 640, "height": 420, "dir": [0.96, 0.16, 0.22], "distScale": 1.08, "fov": 34},
        {"id": "thumb", "width": 320, "height": 240, "dir": [0.56, 0.34, 0.75], "distScale": 1.02, "fov": 35},
    ]

    emissive = float(spec.get("emissiveStrength", 0.35))
    rendered_views = {}
    tasks = []
    for fin in spec["finishes"]:
        fid = "".join(c for c in str(fin["id"]).lower() if c.isalnum() or c in ("_", "-"))[:32]
        rendered_views[fid] = {}
        for v in views:
            tasks.append((fin, fid, v))

    asset_records = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = [pool.submit(render_one_view, pid, cad_path, fin, fid, v, emissive, mat_type) for (fin, fid, v) in tasks]
        for fut in as_completed(futs):
            rec = fut.result()
            rendered_views[rec["finishId"]][rec["viewId"]] = rec["url"]
            asset_records.append(rec)

    out = {
        "id": pid,
        "meshUrl": f"/api/saql/media/meshes/{pid}.json",
        "vertexCount": vcount,
        "triangleCount": tcount,
        "meshSha256": mesh_sha,
        "renderedViews": rendered_views,
        "assets": asset_records,
    }
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
