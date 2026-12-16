"""Read and write the game's character assets (assets/<id>.js): a JSON header, a mesh of 14-byte vertices
(int16 position x3 scaled by `unit`, int8 normal x3, u8 cloth mask, u16 uv x2; plain triangle list) and one texture."""
import re, json, base64, numpy as np, cv2

VT = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('uv', '<u2', 2)])


class Cast:
    def __init__(self, path):
        s = open(path, encoding='utf-8').read()
        self.comment = re.match(r'\s*/\*(.*?)\*/', s, re.S).group(1).strip()
        m = re.search(r'CASTDATA\.(\w+)=Object\.assign\(', s)
        self.id = m.group(1)
        i = m.end()
        d = 0
        for j, c in enumerate(s[i:]):
            if c == '{': d += 1
            elif c == '}':
                d -= 1
                if d == 0: break
        self.meta = json.loads(s[i:i + j + 1])
        mm = re.search(r"mesh:'([^']+)'", s)
        self.v = np.frombuffer(base64.b64decode(mm.group(1)), VT).copy()
        tm = re.search(r"tex:'data:image/(\w+);base64,([^']+)'", s)
        self.tex = cv2.imdecode(np.frombuffer(base64.b64decode(tm.group(2)), np.uint8), cv2.IMREAD_COLOR)

    # positions in model units (height ~1)
    @property
    def P(self):
        return self.v['p'].astype(np.float32) / 32767 * self.meta['unit']

    def set_P(self, P, unit=None):
        """pack float positions back, choosing a unit that fits them"""
        if unit is None:
            unit = float(np.abs(P).max()) * 1.0005
        self.meta['unit'] = unit
        self.v['p'] = np.clip(np.round(P / unit * 32767), -32767, 32767).astype('<i2')

    @property
    def UV(self):
        return self.v['uv'].astype(np.float32) / 65535

    def save(self, path, id=None, comment=None, quality=88):
        id = id or self.id
        comment = comment or self.comment
        enc = cv2.imencode('.jpg', self.tex, [cv2.IMWRITE_JPEG_QUALITY, quality])[1]
        mesh = base64.b64encode(self.v.tobytes()).decode()
        tex = base64.b64encode(enc.tobytes()).decode()
        hdr = json.dumps(self.meta)
        open(path, 'w', encoding='utf-8').write(
            "/* %s */\nCASTDATA.%s=Object.assign(%s,{mesh:'%s',tex:'data:image/jpeg;base64,%s'});\n" % (comment, id, hdr, mesh, tex))

    # connected pieces: vertices sharing a position are one piece (as js/rig.js reads them)
    def islands(self):
        P = self.v['p'].astype(np.int64)
        key = (P[:, 0] + 40000) * 80001 * 80001 + (P[:, 1] + 40000) * 80001 + (P[:, 2] + 40000)
        uk, inv = np.unique(key, return_inverse=True)
        par = np.arange(len(uk))

        def f(a):
            while par[a] != a:
                par[a] = par[par[a]]
                a = par[a]
            return a
        t = inv.reshape(-1, 3)
        for a, b, c in t:
            ra, rb, rc = f(a), f(b), f(c)
            par[rb] = ra
            par[f(rc)] = ra
        root = np.array([f(a) for a in range(len(uk))])
        isl = root[inv]
        _, lab = np.unique(isl, return_inverse=True)
        return lab  # per vertex island label

    def tri_keep(self, keep_tri):
        """keep only the triangles where keep_tri is True"""
        k = np.repeat(keep_tri, 3)
        self.v = self.v[k]

    def texel(self, uv=None):
        """pixel coordinates of each vertex's uv"""
        uv = self.UV if uv is None else uv
        h, w = self.tex.shape[:2]
        return np.clip((uv[:, 0] * w).astype(int), 0, w - 1), np.clip((uv[:, 1] * h).astype(int), 0, h - 1)
