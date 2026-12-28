#!/usr/bin/env python3
"""
Saql (صَقْل) Build Pipeline
Compiles native C++17 renderer (saql/product.cpp), exports exact WebGL 2 meshes,
renders every static product/finish/view image from C++ into lossless PNG (pure Python zlib),
and emits public/saql/manifest.json with SHA-256 verification.
"""
import hashlib
import json
import os
import struct
import subprocess
import sys
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAQL_DIR = ROOT / "saql"
VIEWS_JSON = SAQL_DIR / "views.json"
CPP_SRC = SAQL_DIR / "product.cpp"
BIN_DIR = SAQL_DIR / "build"
BIN_PATH = BIN_DIR / "saql_renderer"
OUT_PUBLIC = ROOT / "public" / "saql"
OUT_MESHES = OUT_PUBLIC / "meshes"
OUT_ASSETS = OUT_PUBLIC / "assets"
TMP_PPM = BIN_DIR / "tmp_render.ppm"


def ppm_to_png(ppm_path: Path, png_path: Path) -> tuple[int, int, str, int]:
    raw = ppm_path.read_bytes()
    header_end = 0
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
    assert tokens[0] == "P6", f"Unsupported PPM format: {tokens[0]}"
    w, h = int(tokens[1]), int(tokens[2])
    rgb = raw[header_end:header_end + w * h * 3]

    # Build PNG scanlines (filter byte 0 per row)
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


def main():
    BIN_DIR.mkdir(parents=True, exist_ok=True)
    OUT_MESHES.mkdir(parents=True, exist_ok=True)
    OUT_ASSETS.mkdir(parents=True, exist_ok=True)

    print("[saql] Compiling C++17 renderer...")
    subprocess.run(
        ["g++", "-O3", "-std=c++17", str(CPP_SRC), "-o", str(BIN_PATH)],
        check=True,
    )

    spec = json.loads(VIEWS_JSON.read_text(encoding="utf-8"))
    manifest = {
        "studio": spec["studio"],
        "renderer": spec["renderer"],
        "buildCommand": "python3 saql/build.py",
        "sourceFiles": ["saql/product.cpp", "saql/views.json", "saql/build.py"],
        "imageGeneratorsUsed": 0,
        "views": spec["views"],
        "products": [],
        "assets": [],
    }

    total_pngs = 0
    for prod in spec["products"]:
        pid = prod["id"]
        mesh_path = OUT_MESHES / f"{pid}.json"
        res = subprocess.run(
            [str(BIN_PATH), "mesh", pid, str(mesh_path)],
            check=True,
            capture_output=True,
            text=True,
        )
        vcount, tcount = map(int, res.stdout.strip().split())
        mesh_bytes = mesh_path.read_bytes()
        mesh_sha = hashlib.sha256(mesh_bytes).hexdigest()
        print(f"[saql] Mesh {pid}: {vcount} verts, {tcount} tris -> {mesh_path.name}")

        prod_entry = {
            **prod,
            "meshUrl": f"/saql/meshes/{pid}.json",
            "vertexCount": vcount,
            "triangleCount": tcount,
            "meshSha256": mesh_sha[:16],
            "renderedViews": {},
        }

        for fin in prod["finishes"]:
            fid = fin["id"]
            prod_entry["renderedViews"][fid] = {}
            for view in spec["views"]:
                vid = view["id"]
                png_name = f"{pid}__{fid}__{vid}.png"
                png_path = OUT_ASSETS / png_name
                cmd = [
                    str(BIN_PATH),
                    "render",
                    pid,
                    str(TMP_PPM),
                    str(view["width"]),
                    str(view["height"]),
                    str(view["eye"][0]), str(view["eye"][1]), str(view["eye"][2]),
                    str(view["target"][0]), str(view["target"][1]), str(view["target"][2]),
                    str(view["fovDeg"]),
                    str(fin["bodyColor"][0]), str(fin["bodyColor"][1]), str(fin["bodyColor"][2]),
                    str(fin["accentColor"][0]), str(fin["accentColor"][1]), str(fin["accentColor"][2]),
                    str(fin["detailColor"][0]), str(fin["detailColor"][1]), str(fin["detailColor"][2]),
                    str(fin["metalness"]),
                    str(fin["roughness"]),
                    str(fin["bgTop"][0]), str(fin["bgTop"][1]), str(fin["bgTop"][2]),
                    str(fin["bgBottom"][0]), str(fin["bgBottom"][1]), str(fin["bgBottom"][2]),
                ]
                subprocess.run(cmd, check=True)
                w, h, sha, nbytes = ppm_to_png(TMP_PPM, png_path)
                url = f"/saql/assets/{png_name}"
                prod_entry["renderedViews"][fid][vid] = url
                manifest["assets"].append({
                    "productId": pid,
                    "finishId": fid,
                    "viewId": vid,
                    "url": url,
                    "source": f"saql/product.cpp::{pid}",
                    "width": w,
                    "height": h,
                    "bytes": nbytes,
                    "sha256": sha[:16],
                })
                total_pngs += 1

        manifest["products"].append(prod_entry)

    if TMP_PPM.exists():
        TMP_PPM.unlink()

    manifest_path = OUT_PUBLIC / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[saql] Done! Generated {len(spec['products'])} meshes + {total_pngs} native C++ PNG renders.")
    print(f"[saql] Manifest -> {manifest_path}")


if __name__ == "__main__":
    main()
