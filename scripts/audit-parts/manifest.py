#!/usr/bin/env python3
"""Regenerate docs/qa/demo-audit/asset-manifest.json from the files on disk.

Constants below mirror ASSET-GENERATION-RECORD.md v2 (the record wins on
disagreement). Run after every re-render / GLB optimization:
    python3 scripts/audit-parts/manifest.py
"""
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/qa/demo-audit/asset-manifest.json"


def sha256(p: pathlib.Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


PALETTE = {
    "brass": {"hex": "#c9a24b", "metalness": 0.85, "roughness": 0.38},
    "gold": {"hex": "#d8af5e", "metalness": 0.95, "roughness": 0.28},
    "steel": {"hex": "#b9bdc6", "metalness": 0.90, "roughness": 0.32},
    "bluedSteel": {"hex": "#2b4fd8", "metalness": 0.85, "roughness": 0.35},
    "pinionSteel": {"hex": "#6d7fb8", "metalness": 0.85, "roughness": 0.35},
    "ruby": {"hex": "#d81e3c", "metalness": 0.10, "roughness": 0.20},
    "plate": {"hex": "#8f97a8", "metalness": 0.60, "roughness": 0.55},
    "bridge": {"hex": "#9aa0ad", "metalness": 0.85, "roughness": 0.45},
    "dialBlue": {"hex": "#1d2a52", "metalness": 0.40, "roughness": 0.50},
    "dialBlack": {"hex": "#111114", "metalness": 0.30, "roughness": 0.60},
    "black": {"hex": "#17171c", "metalness": 0.40, "roughness": 0.60},
}

pngs = sorted((ROOT / "docs/qa/demo-audit/parts").glob("*.png"))
glbs = sorted((ROOT / "public/assets/parts").glob("*.glb"))
ids = [p.stem for p in pngs]
assert ids == [p.stem for p in glbs], "png/glb id mismatch"

manifest = {
    "record": "docs/qa/demo-audit/ASSET-GENERATION-RECORD.md",
    "version": 2,
    "three_version_pinned": "0.188.0 (package.json; renderer defaults are version-specific)",
    "units": "mm",
    "axes": "origin at arbor centre, extrusion +z from 0, gear tooth gap centred on angle 0",
    "sources": [
        "src/render/part-assets.ts", "src/render/geometry.ts", "src/data/parts.ts",
        "scripts/audit-parts/gallery.ts", "scripts/audit-parts/gallery.html",
        "scripts/audit-parts/shoot.mjs", "scripts/audit-parts/manifest.py",
        "scripts/audit-parts/vite.config.mjs", "src/render/renderer.ts",
    ],
    "palette_gallery_canonical": PALETTE,
    "palette_note": (
        "Hex values are sRGB as authored; three converts to linear working "
        "space and the gallery renders through NeutralToneMapping (v2), so "
        "hex + pipeline together define displayed colour. Simulator exceptions: "
        "plate #2d2942/0.35/0.75, ruby #b01e32/0.10/0.25 emissive #30040a, "
        "pinion = pinionSteel; simulator sets no tone mapping (default)."
    ),
    "material_type": "MeshStandardMaterial",
    "colour_pipeline": {
        "color_management_enabled": True,
        "output_color_space": "SRGBColorSpace (explicit)",
        "tone_mapping": "NeutralToneMapping (explicit; ?tone=aces|none only for A/B reviews)",
        "tone_mapping_exposure": 1.0,
        "environment_intensity": 1.0,
    },
    "lighting": {
        "background_hex": "#17142b", "ambient": {"hex": "#ffffff", "intensity": 0.55},
        "key": {"hex": "#fff1d6", "intensity": 2.2, "position": [18, 24, 40]},
        "fill": {"hex": "#bfd4ff", "intensity": 0.9, "position": [-24, -10, 30]},
        "shadows": "none",
        "environment": "PMREM procedural scene, sigma 0.04; BackSide sphere #3a3560 r=10; planes 6x3: #fff2d8@(0,8,0), #bfd4ff@(-8,2,4), #ffd9a0@(8,3,-2), all lookAt origin; no external HDR",
    },
    "screenshot": {
        "canvas_px": [1800, 1800],
        "note": "1800px master = 2x supersample of 900px display size, MSAA antialias on; lossless PNG (never JPEG)",
        "antialias": True, "preserveDrawingBuffer": True, "pixelRatio": 1,
        "camera": "orthographic; half=max(size.x,size.y,1)*0.68 from asset Box3; near 0.1 far 500; position=centre+(0.30*half,-0.65*half,2.2*half); lookAt box centre",
    },
    "geometry_rules": {
        "addendum_factor_module": 0.85, "dedendum_factor_module": 1.15, "club_lean_fraction_pitch": 0.18,
        "crossings": "tapered arc-sampled holes; half-width 0.29*sector at hub to 0.34*sector at rim; inner radius 0.22*rootRadius; going wheels 5, escape 4, pinions 0",
        "extrusion_bevel_mm_assets": 0.015, "extrusion_bevel_mm_geometry_ts": 0.01, "bevel_segments": 1,
        "curve_segments_assets": 36, "curve_segments_geometry_ts": 24,
        "max_components_per_asset": 5,
    },
    "glb_pipeline": {
        "steps": "validate (official glTF validator, nonzero on error) -> weld -> prune -> meshopt (LAST; consumers need MeshoptDecoder from three/addons)",
        "tool": "@gltf-transform/cli (npx, unpinned dev tool; record the version validate prints)",
        "extensions_required": ["EXT_meshopt_compression", "KHR_mesh_quantization"],
    },
    "regeneration_commands": [
        "npm ci --ignore-scripts",
        "npx vitest run src/render/__tests__/part-assets.test.ts src/render/__tests__/geometry.test.ts src/render/__tests__/budgets.test.ts",
        "npx vite --config scripts/audit-parts/vite.config.mjs",
        "node scripts/audit-parts/shoot.mjs",
        # NOTE: temp outputs MUST end in .glb — extensionless names make
        # gltf-transform emit glTF JSON + an external .bin instead of a
        # standalone binary GLB (the original pipeline bug).
        "for f in public/assets/parts/*.glb; do npx -y @gltf-transform/cli validate \"$f\" && npx -y @gltf-transform/cli weld \"$f\" \"$f.w.glb\" && npx -y @gltf-transform/cli prune \"$f.w.glb\" \"$f.p.glb\" && npx -y @gltf-transform/cli meshopt \"$f.p.glb\" \"$f.o.glb\" && mv \"$f.o.glb\" \"$f\" && rm -f \"$f.w.glb\" \"$f.p.glb\" || exit 1; done",
        "python3 scripts/audit-parts/manifest.py",
    ],
    "skills_consulted_v2": [
        "cloudai-x/threejs-skills@threejs-fundamentals (50K installs, r188: pixelRatio cap, tone mapping options, sRGB default)",
        "cloudai-x/threejs-skills@threejs-asset-pipeline (28.8K: gltf-transform inspect/validate/optimize, meshopt last, decoder wiring)",
        "roble3/cc-blender-skill@blender-rendering (4.8K: AgX/Filmic over Standard, supersample-then-downscale, lossless PNG masters)",
    ],
    "asset_count": len(ids),
    "assets": [
        {
            "id": i,
            "png": f"docs/qa/demo-audit/parts/{i}.png",
            "png_sha256": sha256(ROOT / f"docs/qa/demo-audit/parts/{i}.png"),
            "png_px": [1800, 1800],
            "glb": f"public/assets/parts/{i}.glb",
            "glb_sha256": sha256(ROOT / f"public/assets/parts/{i}.glb"),
            "glb_bytes": (ROOT / f"public/assets/parts/{i}.glb").stat().st_size,
        }
        for i in ids
    ],
}
OUT.write_text(json.dumps(manifest, indent=2) + "\n")
print(f"wrote {OUT.relative_to(ROOT)} assets={len(ids)}")
