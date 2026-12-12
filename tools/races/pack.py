"""Pack a simplified race model as assets/<id>.js: 14-byte vertices (int16 pos, int8 normal, u8 cloth mask, u16 uv),
   height 1 with the feet at 0, facing +z, plus a 512px JPEG of its own texture."""
import base64, io, json, sys
import numpy as np
from PIL import Image

NAMES = {'chompy': 'Chompy soldier', 'chompyf': 'Chompy soldier (female sculpt)', 'erisian': 'Erisian soldier', 'erisianf': 'Erisian soldier (female sculpt)',
         'grek': 'Grek soldier', 'grekf': 'Grek soldier (female sculpt)'}


def pack(n, out_dir):
    b = 'w/' + n
    P = np.load(b + '_p.npy'); N = np.load(b + '_n.npy'); U = np.load(b + '_u.npy'); K = np.load(b + '_k.npy')
    S = np.fromfile(b + '_s.bin', np.uint32)
    P, N, U, K = P[S].astype(np.float64), N[S], U[S], K[S]
    P[:, 1] -= P[:, 1].min()
    H = P[:, 1].max()
    P /= H
    unit = float(np.abs(P).max()) * 1.001
    N = N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
    buf = bytearray()
    q = np.round(P / unit * 32767).astype('<i2')
    nn = np.round(N * 127).astype('i1')
    uu = np.round(np.clip(U, 0, 1) * 65535).astype('<u2')
    mk = (K * 255).astype('u1')
    rec = np.zeros(len(P), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2)])
    rec['p'] = q; rec['n'] = nn; rec['m'] = mk; rec['u'] = uu
    assert rec.dtype.itemsize == 14
    mesh = base64.b64encode(rec.tobytes()).decode()
    im = Image.open(b + '_tex.png').convert('RGB').resize((512, 512), Image.LANCZOS)
    jb = io.BytesIO(); im.save(jb, 'JPEG', quality=82, optimize=True)
    tex = 'data:image/jpeg;base64,' + base64.b64encode(jb.getvalue()).decode()
    head = {"height": round(float(H), 3), "shine": 0.25, "em": 0, "tint": [1, 1, 1], "unit": unit, "light": None, "view": [0, 0, 0],
            "rig": {"neck": [0.81, 0.85], "half": [0.085, 0.105], "pivot": 0, "yaw": 0, "comm": None}}
    txt = ('/* %s: %d triangles and one 512px texture, reduced from the Ad-Nostra race model %s.glb keeping its own texture layout. '
           'Rank and file for this race. unit = packed position scale; em = how strongly saturated lights glow; view = Codex camera nudge. */\n'
           % (NAMES[n], len(P) // 3, n))
    txt += 'CASTDATA.%s=Object.assign(%s,{mesh:\'%s\',tex:\'%s\'});\n' % (n, json.dumps(head), mesh, tex)
    open('%s/%s.js' % (out_dir, n), 'w').write(txt)
    print(n, 'tris', len(P) // 3, 'height', round(H, 3), 'unit', round(unit, 4), 'bytes', len(txt))


if __name__ == '__main__':
    for n in sys.argv[2:]:
        pack(n, sys.argv[1])
