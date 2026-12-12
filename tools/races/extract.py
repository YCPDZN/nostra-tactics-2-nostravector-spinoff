"""Pull the chosen parts of an Ad-Nostra race model out of its GLB: one indexed mesh (pos, normal, uv) and the base colour texture."""
import json, struct, sys, io
import numpy as np
from PIL import Image

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def load(path):
    b = open(path, 'rb').read()
    L = struct.unpack('<I', b[12:16])[0]
    J = json.loads(b[20:20 + L])
    off = 20 + L
    BL = struct.unpack('<I', b[off:off + 4])[0]
    bin_ = b[off + 8:off + 8 + BL]
    return J, bin_


def acc(J, bin_, i):
    a = J['accessors'][i]
    bv = J['bufferViews'][a['bufferView']]
    dt = CT[a['componentType']]
    n = NC[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', 0)
    isz = np.dtype(dt).itemsize * n
    if stride and stride != isz:
        raw = np.frombuffer(bin_, np.uint8, count=stride * a['count'], offset=start).reshape(a['count'], stride)[:, :isz]
        out = np.frombuffer(raw.tobytes(), dt).reshape(a['count'], n)
    else:
        out = np.frombuffer(bin_, dt, count=a['count'] * n, offset=start).reshape(a['count'], n)
    if a.get('normalized'):
        out = out.astype(np.float32) / np.iinfo(dt).max
    return out


def extract(path, parts, out):
    J, bin_ = load(path)
    P, N, U, I, K = [], [], [], [], []
    base = 0
    for me in J['meshes']:
        if me['name'] not in parts:
            continue
        for p in me['primitives']:
            a = p['attributes']
            if 'TEXCOORD_0' not in a:
                continue
            pos = acc(J, bin_, a['POSITION']).astype(np.float32)
            P.append(pos)
            K.append(np.full(len(pos), 1 if me['name'].endswith('_cape') else 0, np.uint8))
            N.append(acc(J, bin_, a['NORMAL']).astype(np.float32))
            U.append(acc(J, bin_, a['TEXCOORD_0']).astype(np.float32))
            I.append(acc(J, bin_, p['indices']).astype(np.uint32).ravel() + base)
            base += len(pos)
    P, N, U, I, K = map(np.concatenate, (P, N, U, I, K))
    np.save(out + '_k.npy', K)
    np.save(out + '_p.npy', P); np.save(out + '_n.npy', N); np.save(out + '_u.npy', U); np.save(out + '_i.npy', I)
    P.tofile(out + '_p.bin'); I.tofile(out + '_i.bin')
    mat = J['materials'][0]
    img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
    bv = J['bufferViews'][img['bufferView']]
    im = Image.open(io.BytesIO(bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')
    im.save(out + '_tex.png')
    print(path, 'verts', len(P), 'tris', len(I) // 3, 'tex', im.size, 'y', P[:, 1].min(), P[:, 1].max(), 'z', P[:, 2].min(), P[:, 2].max())


if __name__ == '__main__':
    extract(sys.argv[1], sys.argv[3].split(','), sys.argv[2])
