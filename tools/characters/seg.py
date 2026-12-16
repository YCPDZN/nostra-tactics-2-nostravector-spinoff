"""Segmenting a welded, atlas-textured character: per-triangle facts (centroid, normal, mean texel colour) and painting
triangle classes into texture space, so each texel knows which part of the body it is on."""
import numpy as np, cv2


def tri_info(c):
    P = c.P.reshape(-1, 3, 3)
    cen = P.mean(1)
    nrm = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    uv = c.UV.reshape(-1, 3, 2)
    h, w = c.tex.shape[:2]
    # mean colour: the three corners pulled a little towards the middle, and the middle
    pts = []
    m = uv.mean(1)
    for k in range(3):
        pts.append(uv[:, k] * .7 + m * .3)
    pts.append(m)
    col = np.zeros((len(P), 3))
    for q in pts:
        x = np.clip((q[:, 0] * w).astype(int), 0, w - 1); y = np.clip((q[:, 1] * h).astype(int), 0, h - 1)
        col += c.tex[y, x]
    col /= len(pts)
    return cen, nrm, col, uv


def paint(c, cls, n_classes, grow=6):
    """texel -> class of the triangle it belongs to (-1 where no triangle); then grown outwards into the gaps"""
    h, w = c.tex.shape[:2]
    lab = np.full((h, w), -1, np.int32)
    uv = c.UV.reshape(-1, 3, 2)
    px = np.round(uv * [w, h] - .5).astype(np.int32)
    # draw larger triangles first so small ones (details) win on shared texels
    a, b = uv[:, 1] - uv[:, 0], uv[:, 2] - uv[:, 0]
    area = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])
    order = np.argsort(-area)
    for t in order:
        cv2.fillConvexPoly(lab, px[t], int(cls[t]))
    # grow labels into unlabelled texels (seams and margins) by nearest labelled texel
    if grow:
        known = lab >= 0
        d, idx = cv2.distanceTransformWithLabels((~known).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        ys, xs = np.nonzero(known)
        lut = np.zeros(idx.max() + 1, np.int32) - 1
        # labels of the known pixels, in the order distanceTransform numbered them (scan order of zero pixels)
        lut[idx[known]] = lab[known]
        lab = np.where(known, lab, lut[idx])
    return lab


PAL = np.array([[60, 60, 60], [40, 200, 255], [255, 120, 40], [80, 220, 80], [200, 80, 255], [40, 40, 230], [255, 255, 255], [0, 160, 160], [160, 0, 160], [200, 200, 0]], np.uint8)


def debug_tex(c, lab, alpha=.75):
    col = PAL[np.clip(lab, 0, len(PAL) - 1)]
    col[lab < 0] = 0
    return (c.tex * (1 - alpha) + col * alpha).astype(np.uint8)


def hsv(img):
    h = cv2.cvtColor(img, cv2.COLOR_BGR2HSV_FULL).astype(np.float32)
    return h[..., 0] * 360 / 255, h[..., 1] / 255, h[..., 2] / 255


def lum(img):
    f = img.astype(np.float32)
    return f[..., 2] * .3 + f[..., 1] * .59 + f[..., 0] * .11


def tint_keep_shading(img, mask, rgb, ref=None, gamma=1.0, keep=1.0):
    """recolour masked texels to rgb, keeping their light and dark (luminance relative to the mask's median)"""
    L = lum(img)
    ref = ref if ref is not None else max(np.median(L[mask]), 1)
    k = (L / ref) ** gamma
    k = 1 + (k - 1) * keep
    out = img.astype(np.float32)
    tgt = np.array(rgb[::-1], np.float32)
    rec = np.clip(tgt[None, None, :] * k[..., None], 0, 255)
    out[mask] = rec[mask]
    return out.astype(np.uint8)


def uvpos(c, tris):
    """per texel: 3D position (barycentric in its triangle's uv footprint, clamped onto the triangle) and triangle id, for the
    given triangles; every texel the footprint touches counts, so even slivers thinner than a texel get theirs"""
    h, w = c.tex.shape[:2]
    P = c.P.reshape(-1, 3, 3); UV = c.UV.reshape(-1, 3, 2)
    pos = np.full((h, w, 3), np.nan, np.float32); tid = np.full((h, w), -1, np.int32)
    # larger footprints first, so that where footprints overlap (stretched triangles lie across whole atlases in some models) the small
    # triangle that really owns the texels has the last word, as in paint()
    # (every triangle takes part in deciding who owns a texel; only the asked-for ones' texels are returned)
    want = np.zeros(len(P), bool); want[np.asarray(tris, int)] = True
    allt = np.nonzero(~stretched(c))[0]
    a, b = UV[allt, 1] - UV[allt, 0], UV[allt, 2] - UV[allt, 0]
    allt = allt[np.argsort(-np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]))]
    near = np.zeros(len(P), bool)
    lo, hi = UV[want].reshape(-1, 2).min(0) - .01, UV[want].reshape(-1, 2).max(0) + .01
    near[allt] = ((UV[allt].max(1) >= lo) & (UV[allt].min(1) <= hi)).all(1)
    for t in allt[near[allt]]:
        xs, ys = UV[t, :, 0] * w - .5, UV[t, :, 1] * h - .5
        a0, a1 = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), w - 1))
        b0, b1 = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), h - 1))
        m = np.zeros((b1 - b0 + 1, a1 - a0 + 1), np.uint8)
        pts = np.round(np.stack([UV[t, :, 0] * w - .5 - a0, UV[t, :, 1] * h - .5 - b0], 1)).astype(np.int32)
        cv2.fillConvexPoly(m, pts, 1)
        gx, gy = np.meshgrid(np.arange(a0, a1 + 1), np.arange(b0, b1 + 1))
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-9:
            l0 = np.full(gx.shape, 1 / 3); l1 = l0.copy()
        else:
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
            l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
        l2 = 1 - l0 - l1
        ins = (m > 0) | ((l0 >= -.02) & (l1 >= -.02) & (l2 >= -.02))
        if not ins.any(): continue
        L = np.clip(np.stack([l0, l1, l2], -1), 0, None); L /= L.sum(-1, keepdims=True) + 1e-12
        p = L[..., 0:1] * P[t, 0] + L[..., 1:2] * P[t, 1] + L[..., 2:3] * P[t, 2]
        pos[b0:b1 + 1, a0:a1 + 1][ins] = p[ins]
        tid[b0:b1 + 1, a0:a1 + 1][ins] = t
    keep = (tid >= 0) & want[np.maximum(tid, 0)]
    pos[~keep] = np.nan; tid[~keep] = -1
    return pos, tid


def stretched(c, k=4.0):
    """triangles whose footprint in the texture is far larger than their size calls for (streaks across the atlas)"""
    P = c.P.reshape(-1, 3, 3); UV = c.UV.reshape(-1, 3, 2)
    a, b = UV[:, 1] - UV[:, 0], UV[:, 2] - UV[:, 0]
    A = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])
    A3 = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
    r = A / (A3 + 1e-12)
    return r > k * np.median(r)


def _across(D, hole):
    """each hole pixel interpolated between the nearest known pixels before and after it along its row; returns the value and the gap's
    length (inf where the row has no known pixel on either side)"""
    out = np.zeros(D.shape, np.float32); gap = np.full(D.shape, np.inf, np.float32)
    idx = np.arange(D.shape[1])
    for r in range(D.shape[0]):
        h = hole[r]
        if not h.any() or h.all(): continue
        prv = np.maximum.accumulate(np.where(~h, idx, -1)); nxt = np.minimum.accumulate(np.where(~h, idx, D.shape[1])[::-1])[::-1]
        a = np.where(prv >= 0, prv, nxt); b = np.where(nxt < D.shape[1], nxt, prv)
        t = np.where(b > a, (idx - a) / np.maximum(b - a, 1), 0)
        out[r] = D[r, a] * (1 - t) + D[r, b] * t
        gap[r] = np.where(h & (prv >= 0) & (nxt < D.shape[1]), b - a, np.inf)
    return out, gap


def laplace_fill(D, hole, iters=2000, init='mean'):
    """fill D inside the hole smoothly from its edge (D outside the hole is kept). The fill starts from the mean of D outside the hole,
    or with init='lines' from the hole's edge (each pixel interpolated across its row and its column, the shorter gap weighing more),
    which needs far fewer iterations to settle and does not leave a pit in a wide hole"""
    D = D.copy().astype(np.float32)
    if init == 'lines':
        h, gh = _across(D, hole); v, gv = _across(D.T, hole.T); v, gv = v.T, gv.T
        wh, wv = 1 / gh, 1 / gv
        D[hole] = ((h * wh + v * wv) / np.maximum(wh + wv, 1e-12))[hole]
    else:
        D[hole] = D[~hole].mean() if (~hole).any() else 0
    for _ in range(iters):
        A = cv2.blur(D, (3, 3))
        D[hole] = A[hole]
    return D


def ortho(c, box, scale, tris=None):
    """the model seen from the front (camera on +z, orthographic): colour from its texture, triangle id and depth per pixel.
    box = (x0, x1, y0, y1) in model units, scale = pixels per unit"""
    P = c.P.reshape(-1, 3, 3); UV = c.UV.reshape(-1, 3, 2)
    X, Y, Z = P[..., 0], P[..., 1], P[..., 2]
    x0, x1, y0, y1 = box
    W = int((x1 - x0) * scale); Hh = int((y1 - y0) * scale)
    img = np.zeros((Hh, W, 3), np.uint8); tid = np.full((Hh, W), -1, np.int32); zb = np.full((Hh, W), -1e9, np.float32)
    th, tw = c.tex.shape[:2]
    px = (X - x0) * scale; py = (y1 - Y) * scale
    for t in (range(len(P)) if tris is None else tris):
        xs, ys = px[t], py[t]
        if xs.max() < 0 or xs.min() >= W or ys.max() < 0 or ys.min() >= Hh: continue
        a0, a1 = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), W - 1))
        b0, b1 = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), Hh - 1))
        gx, gy = np.meshgrid(np.arange(a0, a1 + 1) + .5, np.arange(b0, b1 + 1) + .5)
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-12: continue
        l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
        l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
        l2 = 1 - l0 - l1
        ins = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
        if not ins.any(): continue
        z = l0 * Z[t, 0] + l1 * Z[t, 1] + l2 * Z[t, 2]
        sub = zb[b0:b1 + 1, a0:a1 + 1]
        upd = ins & (z > sub)
        if not upd.any(): continue
        u = l0 * UV[t, 0, 0] + l1 * UV[t, 1, 0] + l2 * UV[t, 2, 0]
        v = l0 * UV[t, 0, 1] + l1 * UV[t, 1, 1] + l2 * UV[t, 2, 1]
        cx = np.clip((u * tw).astype(int), 0, tw - 1); cy = np.clip((v * th).astype(int), 0, th - 1)
        sub[upd] = z[upd]
        img[b0:b1 + 1, a0:a1 + 1][upd] = c.tex[cy, cx][upd]
        tid[b0:b1 + 1, a0:a1 + 1][upd] = t
    return img, tid, zb


def poskey(c):
    """one number per corner position: copies of a corner (the mesh is welded by position) share it"""
    K = c.v['p'].astype(np.int64)
    return (K[:, 0] + 40000) * 80001 * 80001 + (K[:, 1] + 40000) * 80001 + (K[:, 2] + 40000)


def tri_texels(c, tris):
    """every texel the triangles cover, whichever triangle owns it (see uvpos), with what filtering reads within half a texel of an
    edge: its row, its column, the triangle and the model position there"""
    th, tw = c.tex.shape[:2]
    UV = c.UV.reshape(-1, 3, 2) * [tw, th]; P = c.P.reshape(-1, 3, 3)
    R, K, T, X = [], [], [], []
    for t in tris:
        u = UV[t]
        a = np.floor(u.min(0) - .5).astype(int); b = np.ceil(u.max(0) + .5).astype(int)
        gy, gx = np.mgrid[max(a[1], 0):min(b[1], th), max(a[0], 0):min(b[0], tw)]
        if gy.size == 0: continue
        q = np.stack([gx.ravel() + .5, gy.ravel() + .5], 1)
        m = np.array([u[1] - u[0], u[2] - u[0]]).T
        area2 = abs(np.linalg.det(m))
        if area2 < 1e-9: continue
        l = np.linalg.solve(m, (q - u[0]).T).T
        bc = np.c_[1 - l.sum(1), l]
        alt = area2 / (np.linalg.norm(u[[2, 0, 1]] - u[[1, 2, 0]], axis=1) + 1e-12)   # each corner's height over the far edge
        ok = (bc * alt[None]).min(1) > -.5
        if not ok.any(): continue
        b2 = np.clip(bc[ok], 0, 1); b2 /= b2.sum(1, keepdims=True)
        R.append(gy.ravel()[ok]); K.append(gx.ravel()[ok]); T.append(np.full(ok.sum(), t)); X.append(b2 @ P[t])
    if not R: return np.zeros(0, int), np.zeros(0, int), np.zeros(0, int), np.zeros((0, 3))
    return np.concatenate(R), np.concatenate(K), np.concatenate(T), np.concatenate(X)


def bleed_margins(c, changed, reach=5):
    """texels outside every triangle (the margins that filtering reads) near changed texels take the colour of the nearest texel inside"""
    cover = paint(c, np.zeros(len(c.v) // 3, int), 1, grow=0) >= 0
    near = cv2.dilate(changed.astype(np.uint8), np.ones((2 * reach + 1, 2 * reach + 1), np.uint8)).astype(bool) & ~cover
    d, idx = cv2.distanceTransformWithLabels((~cover).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(cover)
    lut_y = np.zeros(idx.max() + 1, np.int32); lut_x = np.zeros(idx.max() + 1, np.int32)
    lut_y[idx[cover]] = ys; lut_x[idx[cover]] = xs
    c.tex[near] = c.tex[lut_y[idx[near]], lut_x[idx[near]]]
