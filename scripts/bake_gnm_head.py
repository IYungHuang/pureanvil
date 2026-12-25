#!/usr/bin/env python3
"""
Bake Google GNM Head v4 (Apache 2.0) into a lightweight (~3.3 MB) WebGL binary asset
for PureAnvil Free Face Sculpt Simulator (zero-upload, 100% browser-local 360° 3D head).

Outputs:
  - apps/face-sculpt/assets/gnm-head-v4.json
  - apps/face-sculpt/assets/gnm-head-v4.bin
"""

import json
import pathlib
import struct
import numpy as np

ROOT = pathlib.Path('/Users/appgongyong/pureanvil')
NPZ_PATH = ROOT / '.gnm-cache/weights/v4_0/gnm_head.npz'
DEMO_LM_PATH = ROOT / 'apps/makeup-ar/assets/demo-landmarks.json'
OUT_DIR = ROOT / 'apps/face-sculpt/assets'
OUT_JSON = OUT_DIR / 'gnm-head-v4.json'
OUT_BIN = OUT_DIR / 'gnm-head-v4.bin'

NUM_ID_BASIS = 24  # Captures 97.17% of all 3D head identity variance (~1.82 MB in Int16)
SCULPT_IDS = [
    'jawSlim',
    'jowlLift',
    'chinRatio',
    'templeSmooth',
    'tearTrough',
    'doubleEyelid',
    'eyeOpen',
    'eyeTilt',
    'browLift',
    'noseWing',
    'noseBridge',
    'noseTip',
    'nasolabial',
    'smileLift',
    'lipPlump',
]


def compute_vertex_normals(pos, tris):
    v0 = pos[tris[:, 0]]
    v1 = pos[tris[:, 1]]
    v2 = pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos)
    np.add.at(vn, tris[:, 0], fn)
    np.add.at(vn, tris[:, 1], fn)
    np.add.at(vn, tris[:, 2], fn)
    lens = np.linalg.norm(vn, axis=1, keepdims=True)
    return vn / np.maximum(lens, 1e-8)


def smooth_gaussian(pos, center, sigma):
    """Isotropic or anisotropic Gaussian weight in meters."""
    d = (pos - np.asarray(center, dtype=np.float32)) / np.asarray(sigma, dtype=np.float32)
    return np.exp(-0.5 * np.sum(d * d, axis=1)).astype(np.float32)


def build_sculpt_basis(pos, normals, skin_mask, vg_map):
    """
    Build 15 smooth, symmetric, true 3D anatomical morph targets (in meters) at 100% slider strength.
    Coordinate system (GNM centered):
      +X = subject left (viewer right), +Y = up, +Z = forward (out of face).
    """
    V = len(pos)
    basis = np.zeros((len(SCULPT_IDS), V, 3), dtype=np.float32)
    skin_f = skin_mask.astype(np.float32)
    # Exclude inner mouth sock from exterior sculpts
    ext_f = vg_map['skin_exterior']

    # Key reference points on centered GNM head
    nose_idx = np.where(vg_map['nose_region'] > 0.5)[0]
    nose_tip = pos[nose_idx[np.argmax(pos[nose_idx, 2])]]
    chin_idx = np.where(vg_map['chin_region'] > 0.5)[0]
    chin_bot = pos[chin_idx[np.argmin(pos[chin_idx, 1])]]
    chin_front = pos[chin_idx[np.argmax(pos[chin_idx, 2])]]
    leye_center = pos[vg_map['left_eye'] > 0.5].mean(axis=0)
    reye_center = np.array([-leye_center[0], leye_center[1], leye_center[2]], dtype=np.float32)
    ulip_c = pos[vg_map['upper_lip'] > 0.5].mean(axis=0)
    llip_c = pos[vg_map['lower_lip'] > 0.5].mean(axis=0)
    mouth_c = 0.5 * (ulip_c + llip_c)
    mouth_half_w = float(np.max(pos[vg_map['upper_lip'] > 0.5, 0]))

    def sym_gaussian(x_abs, y, z, sig):
        wl = smooth_gaussian(pos, [+x_abs, y, z], sig)
        wr = smooth_gaussian(pos, [-x_abs, y, z], sig)
        return wl, wr

    def set_morph(name, disp):
        idx = SCULPT_IDS.index(name)
        basis[idx] = disp * ext_f[:, None]

    # 1. jawSlim: inward 3D contour centered directly on true masseter / parotid region [±0.063, -0.036, +0.022]
    # (avoids pinching lower front chin while leaving upper masseter wide!)
    wl, wr = sym_gaussian(0.063, -0.036, 0.022, [0.024, 0.029, 0.036])
    d = np.zeros_like(pos)
    d[:, 0] = (-wl + wr) * 0.0092
    d[:, 1] = (wl + wr) * 0.0012
    set_morph('jawSlim', d)

    # 2. jowlLift: lifts lower cheek / jowl upward & gently inward along jawline
    wl, wr = sym_gaussian(0.044, chin_bot[1] + 0.022, chin_bot[2] - 0.006, [0.022, 0.024, 0.028])
    d = np.zeros_like(pos)
    d[:, 0] = (-wl + wr) * 0.0055
    d[:, 1] = (wl + wr) * 0.0092
    d[:, 2] = -(wl + wr) * 0.0024
    set_morph('jowlLift', d)

    # 3. chinRatio (bipolar -100..+100): + extends chin downward & forward (E-line!), - softens/shortens
    w = smooth_gaussian(pos, [0.0, chin_bot[1] + 0.008, chin_front[2] - 0.004], [0.028, 0.023, 0.028])
    d = np.zeros_like(pos)
    d[:, 1] = -w * 0.0082
    d[:, 2] = w * 0.0102
    set_morph('chinRatio', d)

    # 4. templeSmooth: fills temple hollows outward + gently smooths outer zygoma
    wl_t, wr_t = sym_gaussian(0.068, leye_center[1] + 0.015, leye_center[2] - 0.020, [0.021, 0.027, 0.028])
    wl_z, wr_z = sym_gaussian(0.068, leye_center[1] - 0.024, leye_center[2] - 0.012, [0.019, 0.023, 0.025])
    d = np.zeros_like(pos)
    d[:, 0] = (wl_t - wr_t) * 0.0066 + (-wl_z + wr_z) * 0.0048
    d[:, 2] = (wl_t + wr_t) * 0.0026
    set_morph('templeSmooth', d)

    # 5. tearTrough: 3D forward volume fill along infraorbital tear-trough groove + gentle apple-cheek support
    wl, wr = sym_gaussian(0.026, leye_center[1] - 0.018, leye_center[2] + 0.015, [0.016, 0.011, 0.017])
    d = np.zeros_like(pos)
    d[:, 2] = (wl + wr) * 0.0060
    d[:, 1] = (wl + wr) * 0.0014
    set_morph('tearTrough', d)

    # 6. doubleEyelid: subtle 3D upper eyelid supratarsal crease depth & brow-bone contour
    wl, wr = sym_gaussian(leye_center[0], leye_center[1] + 0.009, leye_center[2] + 0.014, [0.013, 0.0045, 0.013])
    wl_u, wr_u = sym_gaussian(leye_center[0], leye_center[1] + 0.004, leye_center[2] + 0.016, [0.012, 0.0035, 0.011])
    d = np.zeros_like(pos)
    d[:, 2] = -(wl + wr) * 0.0032 + (wl_u + wr_u) * 0.0018
    set_morph('doubleEyelid', d)

    # 7. eyeOpen: widens palpebral fissure with smooth half-space separation so upper/lower lids never cancel!
    eye_skin = (1.0 - np.clip(vg_map['eye_exteriors'], 0.0, 1.0))
    up_eye_gate = 1.0 / (1.0 + np.exp(np.clip(-(pos[:, 1] - (leye_center[1] + 0.0005)) / 0.0018, -30.0, 30.0)))
    lo_eye_gate = 1.0 - up_eye_gate
    wl_up, wr_up = sym_gaussian(leye_center[0], leye_center[1] + 0.0065, leye_center[2] + 0.014, [0.014, 0.0065, 0.015])
    wl_lo, wr_lo = sym_gaussian(leye_center[0], leye_center[1] - 0.0070, leye_center[2] + 0.014, [0.013, 0.0055, 0.015])
    d = np.zeros_like(pos)
    d[:, 1] = ((wl_up + wr_up) * up_eye_gate * 0.0048 - (wl_lo + wr_lo) * lo_eye_gate * 0.0026) * eye_skin
    set_morph('eyeOpen', d)

    # 8. eyeTilt (bipolar): lifts (+) or softens (-) outer eye corners
    wl, wr = sym_gaussian(leye_center[0] + 0.014, leye_center[1], leye_center[2] + 0.009, [0.013, 0.011, 0.015])
    d = np.zeros_like(pos)
    d[:, 1] = (wl + wr) * 0.0060 * eye_skin
    d[:, 0] = (wl - wr) * 0.0016 * eye_skin
    set_morph('eyeTilt', d)

    # 9. browLift: elevates brow arch & outer tail cleanly
    wl, wr = sym_gaussian(leye_center[0] + 0.006, leye_center[1] + 0.022, leye_center[2] + 0.013, [0.023, 0.012, 0.019])
    d = np.zeros_like(pos)
    d[:, 1] = (wl + wr) * 0.0072
    d[:, 2] = (wl + wr) * 0.0016
    set_morph('browLift', d)

    # 10. noseWing: strictly localized to outer lower alar flare [±0.0215, -0.0075, 0.0885] (no mid-bridge pinch!)
    wl, wr = sym_gaussian(0.0215, -0.0075, 0.0885, [0.0100, 0.0085, 0.0145])
    d = np.zeros_like(pos)
    d[:, 0] = (-wl + wr) * 0.0054
    d[:, 1] = (wl + wr) * 0.0009
    d[:, 2] = -(wl + wr) * 0.0008
    set_morph('noseWing', d)

    # 11. noseBridge: natural rounded anatomical radix (山根) + upper/mid dorsum elevation (wide enough sigma_x for smooth bone dome, zero sharp tent crease!)
    w_radix = smooth_gaussian(pos, [0.0, 0.0355, 0.0910], [0.0150, 0.0145, 0.0190])
    w_mid = smooth_gaussian(pos, [0.0, 0.0200, 0.1005], [0.0142, 0.0125, 0.0180])
    d = np.zeros_like(pos)
    d[:, 2] = w_radix * 0.0074 + w_mid * 0.0046
    # Gentle upper nasal-bone base narrowing (wide smooth falloff so dorsal ridge stays smoothly rounded)
    w_side_l, w_side_r = sym_gaussian(0.0155, 0.0245, 0.0930, [0.0105, 0.0165, 0.0165])
    d[:, 0] = (-w_side_l + w_side_r) * 0.0022
    set_morph('noseBridge', d)

    # 12. noseTip: natural refined nasal tip projection + subtle upward rotation (gated above nostril floor so zero columella fold)
    tip_gate = 1.0 / (1.0 + np.exp(np.clip(-(pos[:, 1] - (-0.0105)) / 0.0022, -30.0, 30.0)))
    w_tip = smooth_gaussian(pos, [0.0, nose_tip[1] + 0.0015, nose_tip[2] - 0.001], [0.0110, 0.0095, 0.0135]) * tip_gate
    w_bulb_l, w_bulb_r = sym_gaussian(0.0112, nose_tip[1] + 0.0010, nose_tip[2] - 0.006, [0.0070, 0.0080, 0.0115])
    d = np.zeros_like(pos)
    d[:, 2] = w_tip * 0.0058
    d[:, 1] = w_tip * 0.0033
    d[:, 0] = (-w_bulb_l + w_bulb_r) * tip_gate * 0.0023
    set_morph('noseTip', d)

    # 13. nasolabial: 3D forward volume fill along paranasal/nasolabial fold & canine fossa
    wl, wr = sym_gaussian(0.0235, mouth_c[1] + 0.016, mouth_c[2] - 0.005, [0.012, 0.019, 0.016])
    d = np.zeros_like(pos)
    d[:, 2] = (wl + wr) * 0.0064
    set_morph('nasolabial', d)

    # 14. smileLift: elevates mouth commissures upward & slightly outward
    wl, wr = sym_gaussian(mouth_half_w + 0.0015, mouth_c[1], mouth_c[2] - 0.007, [0.0115, 0.011, 0.015])
    d = np.zeros_like(pos)
    d[:, 1] = (wl + wr) * 0.0064
    d[:, 0] = (wl - wr) * 0.0018
    set_morph('smileLift', d)

    # 15. lipPlump: half-space gated upper vs lower vermilion so they NEVER cancel out!
    lip_split_y = 0.5 * (ulip_c[1] + llip_c[1])
    up_lip_gate = 1.0 / (1.0 + np.exp(np.clip(-(pos[:, 1] - lip_split_y) / 0.0014, -30.0, 30.0)))
    lo_lip_gate = 1.0 - up_lip_gate
    w_ul = smooth_gaussian(pos, [0.0, ulip_c[1] + 0.0015, ulip_c[2] + 0.003], [0.019, 0.0070, 0.015]) * up_lip_gate
    w_ll = smooth_gaussian(pos, [0.0, llip_c[1] - 0.0015, llip_c[2] + 0.003], [0.019, 0.0075, 0.015]) * lo_lip_gate
    d = np.zeros_like(pos)
    d[:, 2] = (w_ul + w_ll) * 0.0066
    d[:, 1] = w_ul * 0.0042 - w_ll * 0.0038
    set_morph('lipPlump', d)

    return basis


def map_mediapipe_landmarks(pos, vg_map, mirror_remap):
    """
    Build ~52 clean, anatomically-aligned (mpIdx -> gnmSubIdx) correspondences
    by aligning demo-landmarks.json to GNM's template head and snapping to exterior skin.
    """
    demo = json.loads(DEMO_LM_PATH.read_text())
    mp = np.array([[p['x'], p['y'], p['z']] for p in demo['landmarks']], dtype=np.float64)
    # Convert MediaPipe image coords (x right, y down, z toward camera negative) to GNM coords
    # In MediaPipe frontal photo: image x right = subject left (+X in GNM), y down -> -Y, z negative front -> -Z
    # Aspect ratio of demo-bareface.jpg is 3:4 (width 768, height 1024)
    mp_3d = np.stack([
        (mp[:, 0] - 0.5) * 0.75,
        -(mp[:, 1] - 0.5) * 1.0,
        -mp[:, 2] * 0.75,
    ], axis=1)

    ext_indices = np.where(vg_map['skin_exterior'] > 0.5)[0]
    ext_pos = pos[ext_indices]

    # Compute exact GNM anchor coordinates
    nose_idx = np.where(vg_map['nose_region'] > 0.5)[0]
    g_nose = pos[nose_idx[np.argmax(pos[nose_idx, 2])]]
    chin_idx = np.where(vg_map['chin_region'] > 0.5)[0]
    g_chin = pos[chin_idx[np.argmin(pos[chin_idx, 1])]]
    g_leye = pos[vg_map['left_eye'] > 0.5].mean(axis=0)
    g_reye = np.array([-g_leye[0], g_leye[1], g_leye[2]])
    g_ulip = pos[vg_map['upper_lip'] > 0.5].mean(axis=0)
    g_llip = pos[vg_map['lower_lip'] > 0.5].mean(axis=0)
    g_mouth = 0.5 * (g_ulip + g_llip)

    # Corresponding MediaPipe anchors (note: in demo photo, MP 263/362/386 is viewer-right = subject-left = +X)
    m_nose = mp_3d[4]
    m_chin = mp_3d[152]
    m_leye = 0.5 * (mp_3d[386] + mp_3d[374])
    m_reye = 0.5 * (mp_3d[159] + mp_3d[145])
    m_mouth = 0.5 * (mp_3d[13] + mp_3d[14])

    # Solve similarity transform (scale + translation) from MP anchors to GNM anchors
    src_a = np.stack([m_nose, m_chin, m_leye, m_reye, m_mouth])
    dst_a = np.stack([g_nose, g_chin, g_leye, g_reye, g_mouth])
    src_mean = src_a.mean(axis=0)
    dst_mean = dst_a.mean(axis=0)
    scale = np.linalg.norm(dst_a - dst_mean) / np.linalg.norm(src_a - src_mean)
    mp_aligned = (mp_3d - src_mean) * scale + dst_mean

    # Curated symmetric landmark pairs (subject-right MP, subject-left MP) + midline MP landmarks
    midline_mps = [10, 151, 9, 168, 6, 197, 195, 5, 4, 2, 0, 13, 14, 17, 152]
    # Pairs: (viewer-left / subject-right, viewer-right / subject-left)
    sym_pairs = [
        # Jawline & cheek silhouette
        (234, 454), (93, 323), (58, 288), (172, 397), (136, 365), (150, 379), (149, 378), (148, 377),
        # Temples & forehead sides
        (162, 389), (54, 284), (67, 297),
        # Brows
        (70, 300), (105, 334), (107, 336),
        # Eyes
        (33, 263), (133, 362), (159, 386), (145, 374),
        # Nose wings & cheeks
        (129, 358), (49, 279), (119, 348), (205, 425),
        # Mouth corners
        (61, 291),
    ]

    pairs = []
    # Midline: snap to exterior vertex with small |x|
    mid_ext = ext_indices[np.abs(ext_pos[:, 0]) < 0.008]
    mid_ext_pos = pos[mid_ext]
    for mp_i in midline_mps:
        target = mp_aligned[mp_i]
        # Weight XY strongly, Z moderately so front surface matches cleanly
        diff = (mid_ext_pos - target) * np.array([1.2, 1.2, 0.65])
        best = int(mid_ext[np.argmin(np.sum(diff * diff, axis=1))])
        pairs.append([mp_i, best])

    # Symmetric pairs: snap left (+X) side, then mirror via GNM's exact mirror_indices!
    left_ext = ext_indices[ext_pos[:, 0] >= -0.002]
    left_ext_pos = pos[left_ext]
    for mp_r, mp_l in sym_pairs:
        target_l = mp_aligned[mp_l]
        diff = (left_ext_pos - target_l) * np.array([1.2, 1.2, 0.55])
        gnm_l = int(left_ext[np.argmin(np.sum(diff * diff, axis=1))])
        gnm_r = int(mirror_remap[gnm_l])
        if gnm_r < 0:
            # Fallback nearest on right side
            target_r = np.array([-pos[gnm_l, 0], pos[gnm_l, 1], pos[gnm_l, 2]])
            gnm_r = int(ext_indices[np.argmin(np.sum((ext_pos - target_r) ** 2, axis=1))])
        pairs.append([mp_r, gnm_r])
        pairs.append([mp_l, gnm_l])

    # Special E-line reference indices on GNM mesh
    e_line = {
        'noseTip': int(nose_idx[np.argmax(pos[nose_idx, 2])]),
        'lipFront': int(np.where(vg_map['lower_lip'] > 0.5)[0][np.argmax(pos[vg_map['lower_lip'] > 0.5, 2])]),
        'chinFront': int(chin_idx[np.argmax(pos[chin_idx, 2])]),
    }
    return pairs, e_line


def main():
    d = np.load(NPZ_PATH, allow_pickle=False)
    full_pos = d['template_vertex_positions'].astype(np.float32)
    full_tris = d['triangles'].astype(np.int32)
    full_vg = d['vertex_groups'].astype(np.float32)
    vgn = list(d['vertex_group_names'])
    full_mirror = d['mirror_indices'].astype(np.int32)
    full_id = d['vertex_identity_basis'][:NUM_ID_BASIS].astype(np.float32)

    skin_mask_full = full_vg[vgn.index('skin')] > 0.5
    eye_ext_full = full_vg[vgn.index('eye_exteriors')] > 0.5
    keep_full = skin_mask_full | eye_ext_full

    old_to_new = np.full(len(full_pos), -1, dtype=np.int32)
    kept_old = np.where(keep_full)[0]
    old_to_new[kept_old] = np.arange(len(kept_old), dtype=np.int32)

    # Filter & remap triangles
    tri_keep = keep_full[full_tris].all(axis=1)
    tris = old_to_new[full_tris[tri_keep]].astype(np.uint16)

    # Center vertices around head pivot (keeps camera orbit natural)
    pos = full_pos[kept_old].copy()
    pivot = np.array([0.0, 0.268, 0.032], dtype=np.float32)
    pos -= pivot

    # Remap vertex groups & mirror indices
    vg_map = {name: full_vg[i, kept_old] for i, name in enumerate(vgn)}
    mirror_remap = np.array([old_to_new[full_mirror[o]] for o in kept_old], dtype=np.int32)

    # Part IDs for studio shading (0=skin, 1=sclera, 2=iris, 3=pupil, 4=mouth_sock)
    part_id = np.zeros(len(pos), dtype=np.uint8)
    part_id[vg_map['mouth_sock'] > 0.5] = 4
    part_id[vg_map['scleras'] > 0.5] = 1
    part_id[vg_map['irises'] > 0.5] = 2
    part_id[vg_map['pupils'] > 0.5] = 3

    normals = compute_vertex_normals(pos, tris)
    id_basis = full_id[:, kept_old, :]  # (K, V, 3)
    sculpt_basis = build_sculpt_basis(pos, normals, vg_map['skin'] > 0.5, vg_map)
    lm_pairs, e_line = map_mediapipe_landmarks(pos, vg_map, mirror_remap)

    # Quantize identity & sculpt bases to Int16 with per-component scale
    def quantize_basis(arr):
        scales = np.max(np.abs(arr), axis=(1, 2)).astype(np.float32)
        scales = np.maximum(scales, 1e-7)
        q = np.round(arr / scales[:, None, None] * 32767.0).clip(-32767, 32767).astype(np.int16)
        return q, [float(s) for s in scales]

    id_q, id_scales = quantize_basis(id_basis)
    sc_q, sc_scales = quantize_basis(sculpt_basis)

    # Pack single binary buffer with 4-byte aligned sections
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sections = {}
    chunks = []
    offset = 0

    def add_section(name, arr):
        nonlocal offset
        raw = np.ascontiguousarray(arr).tobytes()
        pad = (4 - (len(raw) % 4)) % 4
        sections[name] = {'offset': offset, 'bytes': len(raw), 'dtype': str(arr.dtype), 'count': int(arr.size)}
        chunks.append(raw)
        if pad:
            chunks.append(b'\x00' * pad)
        offset += len(raw) + pad

    add_section('positions', pos.astype(np.float32))
    add_section('indices', tris.astype(np.uint16))
    add_section('partId', part_id.astype(np.uint8))
    add_section('identityBasis', id_q)
    add_section('sculptBasis', sc_q)

    OUT_BIN.write_bytes(b''.join(chunks))

    meta = {
        'source': 'Google GNM Head v4 (Apache 2.0)',
        'vertexCount': int(len(pos)),
        'triangleCount': int(len(tris)),
        'pivot': [float(x) for x in pivot],
        'numIdentityBasis': NUM_ID_BASIS,
        'identityScales': id_scales,
        'sculptNames': SCULPT_IDS,
        'sculptScales': sc_scales,
        'landmarkPairs': lm_pairs,
        'eLine': e_line,
        'sections': sections,
    }
    OUT_JSON.write_text(json.dumps(meta, separators=(',', ':')))

    print(f"Baked successfully!")
    print(f"  JSON: {OUT_JSON} ({OUT_JSON.stat().st_size / 1024:.1f} KB)")
    print(f"  BIN:  {OUT_BIN} ({OUT_BIN.stat().st_size / 1048576:.2f} MB)")
    print(f"  Vertices: {len(pos)}, Triangles: {len(tris)}, Landmarks mapped: {len(lm_pairs)}")


if __name__ == '__main__':
    main()
