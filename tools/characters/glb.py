"""Read a GLB into one triangle list in world space: positions, normals, uv, per-vertex colour, and a per-vertex material texture id.
   Textured materials keep their uv and an image; flat materials (and COLOR_0) give a colour."""
import json, struct, io
import numpy as np
from PIL import Image

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def load(path):
    b = open(path, 'rb').read()
    L = struct.unpack('<I', b[12:16])[0]
    J = json.loads(b[20:20 + L])
    off = 20 + L
    BL = struct.unpack('<I', b[off:off + 4])[0]
    return J, b[off + 8:off + 8 + BL]


def acc(J, B, i):
    a = J['accessors'][i]
    bv = J['bufferViews'][a['bufferView']]
    dt = CT[a['componentType']]
    n = NC[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', 0)
    isz = np.dtype(dt).itemsize * n
    if stride and stride != isz:
        raw = np.frombuffer(B, np.uint8, count=stride * a['count'], offset=start).reshape(a['count'], stride)[:, :isz]
        out = np.frombuffer(raw.tobytes(), dt).reshape(a['count'], n)
    else:
        out = np.frombuffer(B, dt, count=a['count'] * n, offset=start).reshape(a['count'], n)
    if a.get('normalized') or (dt in (np.uint8, np.uint16) and n == 4 and False):
        out = out.astype(np.float32) / np.iinfo(dt).max
    return out


def mat_of(node):
    if 'matrix' in node:
        return np.array(node['matrix'], np.float64).reshape(4, 4).T
    T = np.eye(4)
    t = node.get('translation', [0, 0, 0]); r = node.get('rotation', [0, 0, 0, 1]); s = node.get('scale', [1, 1, 1])
    x, y, z, w = r
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    T[:3, :3] = R * np.array(s)[None, :]
    T[:3, 3] = t
    return T


def image(J, B, ti):
    img = J['images'][J['textures'][ti]['source']]
    bv = J['bufferViews'][img['bufferView']]
    return Image.open(io.BytesIO(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')


def read(path, skip=()):
    """returns dict: P (n,3), N, U, C (n,3 0..1 colour multiplier), T (n, texture index or -1), imgs, names (per vertex mesh name), tri-soup (non-indexed)"""
    J, B = load(path)
    imgs, timap = [], {}
    out = {k: [] for k in 'PNUCTM'}
    names = []

    def walk(ni, W):
        nd = J['nodes'][ni]
        W = W @ mat_of(nd)
        if 'mesh' in nd:
            me = J['meshes'][nd['mesh']]
            skinned = 'skin' in nd
            M = np.eye(4) if skinned else W
            for p in me['primitives']:
                if p.get('mode', 4) != 4:
                    continue
                if any(s in (me.get('name') or '') for s in skip):
                    continue
                a = p['attributes']
                pos = acc(J, B, a['POSITION']).astype(np.float64)
                nrm = acc(J, B, a['NORMAL']).astype(np.float64) if 'NORMAL' in a else np.zeros_like(pos)
                idx = acc(J, B, p['indices']).astype(np.int64).ravel() if 'indices' in p else np.arange(len(pos))
                pos = (np.c_[pos, np.ones(len(pos))] @ M.T)[:, :3]
                R = M[:3, :3]
                nrm = nrm @ np.linalg.inv(R).T if np.linalg.det(R) != 0 else nrm
                m = J['materials'][p['material']] if 'material' in p else {}
                pbr = m.get('pbrMetallicRoughness', {})
                base = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1]), np.float64)[:3]
                col = np.tile(base, (len(pos), 1))
                if 'COLOR_0' in a:
                    c = acc(J, B, a['COLOR_0'])
                    if c.dtype != np.float32 and c.dtype != np.float64:
                        c = c.astype(np.float64) / np.iinfo(c.dtype).max
                    col = col * c[:, :3]
                tex = -1
                uv = np.zeros((len(pos), 2))
                if 'baseColorTexture' in pbr and 'TEXCOORD_0' in a:
                    ti = pbr['baseColorTexture']['index']
                    if ti not in timap:
                        timap[ti] = len(imgs); imgs.append(image(J, B, ti))
                    tex = timap[ti]
                    uv = acc(J, B, a['TEXCOORD_0']).astype(np.float64)
                if np.linalg.det(M[:3, :3]) < 0:
                    idx = idx.reshape(-1, 3)[:, ::-1].ravel()
                out['P'].append(pos[idx]); out['N'].append(nrm[idx]); out['U'].append(uv[idx]); out['C'].append(col[idx])
                out['T'].append(np.full(len(idx), tex)); out['M'].append(np.full(len(idx), len(names)))
                names.append(me.get('name') or m.get('name') or '')
        for c in nd.get('children', []):
            walk(c, W)

    sc = J['scenes'][J.get('scene', 0)]
    for r in sc['nodes']:
        walk(r, np.eye(4))
    o = {k: np.concatenate(v) for k, v in out.items()}
    o['imgs'] = imgs; o['names'] = names
    return o
