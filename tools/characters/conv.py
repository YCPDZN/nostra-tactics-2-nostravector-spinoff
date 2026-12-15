"""Turn a character GLB into this game's assets/<id>.js: one texture atlas (the model's own textures, then a palette of its flat colours),
   welded, simplified with meshoptimizer (keeping uv), packed as 14-byte vertices (int16 pos, int8 normal, u8 mask, u16 uv), height 1, facing +z.
   usage: conv.py id file.glb tris texsize height "comment" [shine] [tint r,g,b] [--cloth meshname,...] [--skip meshname,...]"""
import sys, json, base64, io, subprocess, os, argparse
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from glb import read

ap = argparse.ArgumentParser()
ap.add_argument('id'); ap.add_argument('glb'); ap.add_argument('tris', type=int); ap.add_argument('tex', type=int); ap.add_argument('height', type=float)
ap.add_argument('comment'); ap.add_argument('--shine', type=float, default=.25); ap.add_argument('--tint', default='1,1,1'); ap.add_argument('--em', type=float, default=0)
ap.add_argument('--cloth', default=''); ap.add_argument('--skip', default=''); ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets'))
ap.add_argument('--recolor', default='');ap.add_argument('--uvw', type=float, default=1.0); ap.add_argument('--bright', type=float, default=1.0); ap.add_argument('--jq', type=int, default=84)
a = ap.parse_args()

o = read(a.glb, skip=tuple(s for s in a.skip.split(',') if s))
P, N, U, C, T, M = o['P'], o['N'], o['U'], o['C'], o['T'], o['M']
n = len(P)
for rc in [r for r in a.recolor.split(';') if r]:
    nm, cc = rc.split('=')
    cc = np.array([float(x) for x in cc.split(',')])
    for mi, mn in enumerate(o['names']):
        if any(mn == x.strip() for x in nm.split('|')):
            C[M == mi] = cc
cloth = set(s for s in a.cloth.split(',') if s)
K = np.array([1 if any(c.lower() in o['names'][m].lower() for c in cloth) else 0 for m in range(len(o['names']))], np.uint8)[M] if cloth else np.zeros(n, np.uint8)

S = a.tex
atlas = Image.new('RGB', (S, S), (0, 0, 0))
UV = np.zeros((n, 2))
imgs = o['imgs']
flat = T < 0
# textured part: images side by side in the top band
nt = len(imgs)
if nt:
    band = S if not flat.any() else (S * 3) // 4
    cols = int(np.ceil(np.sqrt(nt))); cw = S // cols; rows = int(np.ceil(nt / cols)); ch = band // rows
    for k, im in enumerate(imgs):
        x0, y0 = (k % cols) * cw, (k // cols) * ch
        atlas.paste(im.resize((cw - 4, ch - 4), Image.LANCZOS), (x0 + 2, y0 + 2))
        sel = T == k
        u = U[sel] % 1.0
        # multiply in the material colour when it is not white (bake into texture is impossible per-vertex; keep texture as is)
        UV[sel, 0] = (x0 + 2 + u[:, 0] * (cw - 4)) / S
        UV[sel, 1] = (y0 + 2 + u[:, 1] * (ch - 4)) / S
    top = band
else:
    top = 0
# flat part: a palette of the distinct colours, in cells
if flat.any():
    q = np.round(np.clip(C[flat] * a.bright, 0, 1) * 255).astype(np.int32)
    keys = q[:, 0] * 65536 + q[:, 1] * 256 + q[:, 2]
    uk, inv = np.unique(keys, return_inverse=True)
    if len(uk) > 1024:
        # too many: quantize to 5 bits per channel
        q = (q // 8) * 8 + 4
        keys = q[:, 0] * 65536 + q[:, 1] * 256 + q[:, 2]
        uk, inv = np.unique(keys, return_inverse=True)
    avail = S - top
    cell = 8
    while True:
        per = S // cell; rows = avail // cell
        if per * rows >= len(uk) or cell <= 2:
            break
        cell //= 2
    # biggest cell that fits
    for c in (32, 24, 16, 12, 8, 6, 4, 2):
        if (S // c) * (avail // c) >= len(uk):
            cell = c; break
    per = S // cell
    pal = np.array(atlas)
    for i, k in enumerate(uk):
        cx, cy = (i % per) * cell, top + (i // per) * cell
        pal[cy:cy + cell, cx:cx + cell] = [(k >> 16) & 255, (k >> 8) & 255, k & 255]
    atlas = Image.fromarray(pal)
    idx = np.where(flat)[0]
    UV[idx, 0] = ((inv % per) * cell + cell / 2) / S
    UV[idx, 1] = (top + (inv // per) * cell + cell / 2) / S
    print('palette', len(uk), 'colours, cell', cell)

# weld identical (pos, uv, mask) corners into an indexed mesh
key = np.c_[np.round(P * 1e5), np.round(UV * 1e5), K]
uk, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
inv = inv.ravel()
VP, VU, VN, VK = P[first].astype(np.float32), UV[first].astype(np.float32), np.zeros((len(first), 3)), K[first]
np.add.at(VN, inv, N)
VN /= np.linalg.norm(VN, axis=1, keepdims=True) + 1e-12
I = inv.astype(np.uint32)
print(a.id, 'tris', n // 3, 'verts', len(first))
w = '/tmp/conv_' + a.id
VP.tofile(w + '_p.bin'); I.tofile(w + '_i.bin'); VU.tofile(w + '_u.bin')
if n // 3 > a.tris:
    subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'simplify.mjs'), w, str(a.tris), str(a.uvw)], check=True)
    Sx = np.fromfile(w + '_s.bin', np.uint32)
else:
    Sx = I
# recompute normals per simplified vertex (smooth), from the simplified triangles
tri = Sx.reshape(-1, 3)
fn = np.cross(VP[tri[:, 1]] - VP[tri[:, 0]], VP[tri[:, 2]] - VP[tri[:, 0]])
SN = np.zeros_like(VN)
for k in range(3):
    np.add.at(SN, tri[:, k], fn)
SN /= np.linalg.norm(SN, axis=1, keepdims=True) + 1e-12
# keep the original smooth normal where it agrees (hard edges stay crisp in flat models)
NN = np.where((np.sum(SN * VN, 1) > .5)[:, None], VN, SN)
Pp, Nn, Uu, Kk = VP[Sx].astype(np.float64), NN[Sx], VU[Sx], VK[Sx]
Pp[:, 1] -= Pp[:, 1].min()
H = Pp[:, 1].max(); Pp /= H
unit = float(np.abs(Pp).max()) * 1.001
rec = np.zeros(len(Pp), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2)])
rec['p'] = np.round(Pp / unit * 32767); rec['n'] = np.round(Nn * 127); rec['m'] = Kk * 255; rec['u'] = np.round(np.clip(Uu, 0, 1) * 65535)
mesh = base64.b64encode(rec.tobytes()).decode()
jb = io.BytesIO(); atlas.save(jb, 'JPEG', quality=a.jq, optimize=True)
atlas.save('/tmp/conv_%s_atlas.png' % a.id)
tex = 'data:image/jpeg;base64,' + base64.b64encode(jb.getvalue()).decode()
head = {"height": a.height, "shine": a.shine, "em": a.em, "tint": [float(x) for x in a.tint.split(',')], "unit": unit, "light": None, "view": [0, 0, 0],
        "rig": {"neck": [0.81, 0.85], "half": [0.085, 0.105], "pivot": 0, "yaw": 0, "comm": None}}
txt = '/* %s %d triangles; one %dpx texture. unit = packed position scale; em = how strongly saturated lights glow; view = Codex camera nudge. */\n' % (a.comment, len(Pp) // 3, S)
txt += 'CASTDATA.%s=Object.assign(%s,{mesh:\'%s\',tex:\'%s\'});\n' % (a.id, json.dumps(head), mesh, tex)
open('%s/%s.js' % (a.out, a.id), 'w').write(txt)
np.save('/tmp/conv_%s_soup.npy' % a.id, np.c_[Pp, Uu])
print(a.id, 'out tris', len(Pp) // 3, 'bytes', len(txt))
