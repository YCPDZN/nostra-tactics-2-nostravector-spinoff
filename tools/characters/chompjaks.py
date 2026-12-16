"""The Chompjaks of the Sevirrus years, rebuilt from this game's own models. Run from tools/characters: python3 chompjaks.py [id ...]
(all seven when none is named); it reads and writes ../../assets (or $ASSETS, writing to $OUT).
   hanaxa, aniz      Vishara Erisconos's model (vishara.js) with blue Chompy skin: Hanaxa in a dark blue gown with grey hair, still holding
                     the staff (the Banner of Kesh); Aniz in a grey gown with black hair, the staff taken away (she fights with knives)
   jakal, jazmak     modern Hak's model (hak.js) without his dark glasses: the lenses are laid back onto the face and Sevirrus's eyes painted
                     in. Both bearded. Jakal crowned, his hair dark, his coat and shirt purple; Jazmak all in black with a black cape, grey
                     hair and beard, the crown laid down as a balding head
   arixal, damix     the Chompy soldier (chompy.js) in black plate, amber lights for Arixal, blue for Damix. The soldier's head is mostly
                     streaks (triangles stretched across its atlas), so it gets texels of its own and is painted afresh: long black hair,
                     a clean-shaven face from Sevirrus's (mirrored and set a little wider for Damix)
   hakP              Sevirrus's model (sevirrus.js) with the crimson of the armour, the heart on his chest included, made blue: Hak in 1826
Each stands as tall as before (Jazmak's height is set for his head without the crown), so the cutscenes framed for them still fit.
   pip install numpy opencv-python"""
import sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castlib import Cast
from seg import tri_info, paint, hsv, tint_keep_shading, uvpos, laplace_fill, ortho, poskey, bleed_margins, stretched, tri_texels

A = os.environ.get('ASSETS', '../../assets/')
OUT = os.environ.get('OUT', A)
SKIN = (128, 140, 178)  # Chompy skin, as on Hak's face


def load(id):
    return Cast(os.path.join(A, id + '.js'))


def save(c, id, height, comment, tint=None):
    c.meta['height'] = height
    if tint: c.meta['tint'] = tint
    c.save(os.path.join(OUT, id + '.js'), id=id, comment=comment)
    print('wrote', id, len(c.v) // 3, 'triangles')


# ---------------- Hanaxa and Aniz: Vishara's model ----------------
def erisconos_parts():
    v, ny = load('vishara'), load('nyrexia')
    # the gown and cape: what Nyrexia's recolouring changed
    cloth = (np.abs(v.tex.astype(int) - ny.tex.astype(int)).sum(2) > 40)
    cloth = cv2.morphologyEx(cloth.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
    cen, nrm, col, uv = tri_info(v)
    reg = np.zeros(len(cen), int)
    reg[cen[:, 1] > .80] = 1                                                     # the head
    face = (cen[:, 1] > .835) & (cen[:, 1] < .925) & (cen[:, 2] > .055) & (np.abs(cen[:, 0]) < .045)
    reg[face] = 3                                                                # eyes and brows: left as they are
    reg[face & (cen[:, 1] < .885)] = 4                                           # the mouth
    front = (cen[:, 1] > .33) & (cen[:, 1] < .86) & (cen[:, 2] > .04) & (np.abs(cen[:, 0]) > .03) & (np.abs(cen[:, 0]) < .13)
    reg[front & (reg == 0)] = 5                                                  # down her front, where her two braids hang
    # the staff: a thin rod from the floor to above her head, held in her left hand. Its axis is fitted to the bare stretch between knee and hip;
    # every small triangle close to that line is staff, and so is the crystal at its head
    rod = (cen[:, 1] > .25) & (cen[:, 1] < .55) & (cen[:, 0] > .13) & (cen[:, 0] < .18) & (cen[:, 2] > .225)
    q = cen[rod]; m0 = q.mean(0); _, _, vt = np.linalg.svd(q - m0); ax = vt[0]
    d = cen - m0; along = d @ ax; dist = np.linalg.norm(d - np.outer(along, ax), axis=1)
    T = v.P.reshape(-1, 3, 3); size = (T.max(1) - T.min(1)).max(1)
    staff = ((dist < .016) & ((size < .04) | (cen[:, 1] > .645))) | ((cen[:, 0] > .13) & (cen[:, 0] < .24) & (cen[:, 2] > .16) & (cen[:, 2] < .32) & (cen[:, 1] > .78))
    reg[staff] = 2
    lab = paint(v, reg, 6)
    H, S, V = hsv(v.tex)
    f = v.tex.astype(int)
    skin = (((H > 3) & (H < 45)) | (H > 320)) & (S > .16) & (V > .2) & ~cloth
    head = (lab == 1) & ~cloth & ~skin
    crown = head & ((f[..., 0] - f[..., 2]) > 3)   # the crown's ice is cool; her hair is warm
    hair = head & ~crown
    # in front of the face: wisps of hair at the temples (pale and warm) are hair; the lips take the skin's colour; eyes stay
    fb = ((lab == 3) | (lab == 4)) & ~cloth & ~skin
    wisp = fb & ((f[..., 0] - f[..., 2]) < -4) & (S < .25) & (V > .45)
    hair |= wisp
    # the braids: Nyrexia's recolouring took them for cords of the gown; they are her hair, warm cream against the gown's cool white
    braid = cloth & (lab == 5) & ((f[..., 0] - f[..., 2]) < -6)
    hair |= braid
    cloth = cloth & ~braid
    skin = skin | (fb & ~wisp & (lab == 4))
    return v, dict(cloth=cloth & (lab != 2), skin=skin, hair=hair, crown=crown, staff=staff, lab=lab)


def erisconos(id, gown, hair_rgb, keep_staff, height, comment):
    v, p = erisconos_parts()
    t = v.tex
    t = tint_keep_shading(t, p['skin'], SKIN, keep=.85)
    t = tint_keep_shading(t, p['cloth'], gown)
    t = tint_keep_shading(t, p['hair'], hair_rgb, keep=.9)
    v.tex = t
    if not keep_staff:
        v.tri_keep(~p['staff'])
    save(v, id, height, comment, tint=[.9, .9, .95])


def hanaxa():
    erisconos('hanaxa', (26, 38, 92), (132, 135, 146), True, 1.76,
              "Hanaxa Chompjak, Hak's mother: Vishara Erisconos's model (assets/vishara.js) with blue Chompy skin, grey hair and a dark blue gown, "
              "still holding the staff (the Banner of Kesh). Built by tools/characters/chompjaks.py")


def aniz():
    erisconos('aniz', (118, 120, 128), (30, 28, 36), False, 1.72,
              "Aniz Chompjak, Hak's sister: Vishara Erisconos's model (assets/vishara.js) with blue Chompy skin, black hair and a grey gown, "
              "the staff taken away (she fights with knives). Built by tools/characters/chompjaks.py")


# ---------------- Jakal and Jazmak: modern Hak's model ----------------
SC = 3000                       # pixels per model unit in the face pictures below
HBOX = (-.11, .11, .80, 1.0)    # Hak's head, seen from the front


def grid(box):
    X0, X1, Y0, Y1 = box
    gy, gx = np.mgrid[0:int((Y1 - Y0) * SC), 0:int((X1 - X0) * SC)]
    return X0 + (gx + .5) / SC, Y1 - (gy + .5) / SC


def sample(img, box, x, y):
    """colours of a front picture (see ortho) at model positions x, y (any shape)"""
    X0, X1, Y0, Y1 = box
    shape = np.shape(x); n = int(np.prod(shape)); w = 1024; rows = -(-n // w)
    pad = lambda a: np.pad(np.ravel(a).astype(np.float32), (0, rows * w - n)).reshape(rows, w)
    mx = pad((np.asarray(x) - X0) * SC - .5); my = pad((Y1 - np.asarray(y)) * SC - .5)
    out = cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out.reshape(rows * w, -1)[:n].reshape(*shape, -1)


def set_normals(c, sel, n):
    n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    c.v['n'][sel] = np.clip(np.round(n * 127), -127, 127).astype('i1')


def face_out(c, sel):
    """triangles in sel whose winding faces against their corners' normals are turned round: the game draws the back of a triangle
    at a fifth of its light (the lining of a coat), so a piece laid onto the face or the head must face out"""
    v = c.v.reshape(-1, 3); P = c.P.reshape(-1, 3, 3)
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    vn = v['n'].astype(np.float32).sum(1)
    flip = sel & ((fn * vn).sum(1) < 0)
    v[flip, 1], v[flip, 2] = v[flip, 2].copy(), v[flip, 1].copy()
    return flip


def deglass(c, socket=.0035):
    """take off Hak's dark glasses: the lenses (two-sided shells standing off the face), hinges and arms are laid back onto a smooth
    face drawn under them; returns the lens triangles and all the glasses' triangles"""
    P = c.P; T0 = P.reshape(-1, 3, 3).copy(); cen = T0.mean(1)
    head = cen[:, 1] > .80
    I, T, D = ortho(c, HBOX, SC, tris=np.nonzero(head)[0])
    xx, yy = grid(HBOX)
    H, S, V = hsv(I)
    box = (xx > -.056) & (xx < .052) & (yy > .846) & (yy < .893)
    dark = cv2.morphologyEx((box & (V < .3) & (D > .04)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    hole0 = cv2.dilate(dark, np.ones((15, 15), np.uint8)).astype(bool) & box
    F0 = laplace_fill(np.where(D > -1, D, 0), hole0)
    pix = lambda x, y: (np.clip(((x - HBOX[0]) * SC).astype(int), 0, D.shape[1] - 1), np.clip(((HBOX[3] - y) * SC).astype(int), 0, D.shape[0] - 1))
    cx, cy = pix(cen[:, 0], cen[:, 1])
    # the lenses: whatever stands off the face over the eyes
    lens = (cen[:, 0] > -.056) & (cen[:, 0] < .052) & (cen[:, 1] > .846) & (cen[:, 1] < .893) & (cen[:, 2] > .03) & (cen[:, 2] > F0[cy, cx] + .002)
    # the hinges and arms: thin slivers, not skin-coloured, joined to the lenses
    _, _, col, _ = tri_info(c)
    e = np.linalg.norm(T0[:, [1, 2, 0]] - T0, axis=2)
    alt = np.linalg.norm(np.cross(T0[:, 1] - T0[:, 0], T0[:, 2] - T0[:, 0]), axis=1) / (e.max(1) + 1e-12)
    cand = (np.abs(cen[:, 0] + .005) < .058) & (cen[:, 1] > .86) & (cen[:, 1] < .897) & (alt < .004) & (col[:, 0] - col[:, 2] < 20)
    K = poskey(c).reshape(-1, 3)
    G = lens.copy()
    for _ in range(8):
        add = np.isin(K, K[G]).any(1) & cand & ~G
        if not add.any(): break
        G |= add
    # the face without them, smoothed over where they were, the eyes set a little deeper
    _, _, D1 = ortho(c, HBOX, SC, tris=np.nonzero(head & ~G)[0])
    hole = cv2.dilate(np.isin(T, np.nonzero(G)[0]).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & (yy > .84) & (yy < .9)
    F = laplace_fill(np.where(D1 > -1, D1, 0), hole | ((D1 < -1) & box), init='lines')
    F = F - sum(np.exp(-(((xx - ex) / .011) ** 2 + ((yy - .875) / .007) ** 2)) for ex in (-.0316, .0096)) * socket
    F = cv2.GaussianBlur(F.astype(np.float32), (0, 0), 3)
    # every corner of the glasses (with all its copies) goes back onto that face, facing the way the face does
    Kv = poskey(c)
    px, py = pix(P[:, 0], P[:, 1])
    fz = F[py, px]
    moved = np.isin(Kv, Kv[np.repeat(G, 3)]) & ((D1[py, px] > -1) | hole[py, px]) & (fz < P[:, 2])
    P[moved, 2] = fz[moved]
    c.set_P(P, unit=c.meta['unit'])
    gy_, gx_ = np.gradient(F, 1 / SC)
    set_normals(c, moved, np.stack([-gx_[py, px], gy_[py, px], np.ones(len(px))], 1)[moved])
    # the backs of the lenses and of the frame, facing into the head, would only lie on the new face twice over
    fz0 = np.cross(T0[:, 1] - T0[:, 0], T0[:, 2] - T0[:, 0])
    fz1 = np.cross(P.reshape(-1, 3, 3)[:, 1] - P.reshape(-1, 3, 3)[:, 0], P.reshape(-1, 3, 3)[:, 2] - P.reshape(-1, 3, 3)[:, 0])
    nz = lambda f: f[:, 2] / (np.linalg.norm(f, axis=1) + 1e-12)
    back = (lens & (nz(fz0) < -.6)) | (G & (nz(fz1) < -.6))
    c.tri_keep(~back)
    face_out(c, G[~back])
    return lens[~back], G[~back]


def clean_front(c, ymin):
    """the head seen from the front without its streaks: the stretched triangles are left out and what they covered is filled in
    from around it (they hide hair at the back of the head, not face)"""
    cen = c.P.reshape(-1, 3, 3).mean(1)
    head = cen[:, 1] > ymin
    _, _, Dall = ortho(c, HBOX, SC, tris=np.nonzero(head)[0])
    I, T, D = ortho(c, HBOX, SC, tris=np.nonzero(head & ~stretched(c))[0])
    hole = (Dall > D + .004) & (Dall > -1)
    hole = cv2.dilate(hole.astype(np.uint8), np.ones((3, 3), np.uint8))
    return cv2.inpaint(I, hole, 5, cv2.INPAINT_TELEA)


def sevirrus_face():
    """Sevirrus's face from the front; his eyes are put where Hak's glasses were, his face on the cousins"""
    return clean_front(load('sevirrus'), .82)


def paint_eyes(c, lens, G, zone=(-.054, .036, .849, .894), feather=.004):
    E = sevirrus_face()
    # Hak's eyes sit .052 lower than Sevirrus's and his face is a little wider
    hx, dx, k, dy = -.011, -.010, 1.03, .052
    xx, yy = grid(HBOX)
    I0, _, _ = ortho(c, HBOX, SC, tris=np.nonzero(c.P.reshape(-1, 3, 3).mean(1)[:, 1] > .80)[0])
    H, S, V = hsv(I0)
    hs = (((xx > -.04) & (xx < .02) & (yy > .888) & (yy < .897)) | ((xx > -.045) & (xx < .025) & (yy > .838) & (yy < .85))) & (V > .45) & (H > 200) & (H < 260)
    H2, S2, V2 = hsv(E)
    ds = (xx > -.05) & (xx < .03) & (yy > .9) & (yy < .945) & (V2 > .5) & (S2 < .35)
    # his skin made Hak's: lightness scaled, colour shifted (in Lab)
    lh = cv2.cvtColor(I0, cv2.COLOR_BGR2LAB).astype(np.float32)[hs].mean(0)
    L = cv2.cvtColor(E, cv2.COLOR_BGR2LAB).astype(np.float32)
    ld = L[ds].mean(0)
    L[..., 0] *= lh[0] / ld[0]; L[..., 1] += lh[1] - ld[1]; L[..., 2] += lh[2] - ld[2]
    E = cv2.cvtColor(np.clip(L, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    P = c.P.reshape(-1, 3, 3); cen = P.mean(1)
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12
    x0, x1, y0, y1 = zone
    near = (cen[:, 0] > x0 - .01) & (cen[:, 0] < x1 + .01) & (cen[:, 1] > y0 - .01) & (cen[:, 1] < y1 + .01) & (cen[:, 2] > .025)
    pos, tid = uvpos(c, np.nonzero(near | G)[0])
    have = tid >= 0
    px, py, t = pos[..., 0][have], pos[..., 1][have], tid[have]
    # all of it inside the zone, fading out over `feather` around it; the far side of the head left alone; the old lenses always
    w = np.clip(1 - np.hypot(np.maximum(np.maximum(x0 - px, px - x1), 0), np.maximum(np.maximum(y0 - py, py - y1), 0)) / feather, 0, 1)
    w[(fn[t, 2] < .15) & ~G[t]] = 0
    w[lens[t]] = 1
    col = sample(E, HBOX, ((px - hx) / k + dx)[None], (py + dy)[None])[0].astype(np.float32)
    tx = c.tex.astype(np.float32)
    tx[have] = tx[have] * (1 - w[:, None]) + col * w[:, None]
    c.tex = np.clip(tx, 0, 255).astype(np.uint8)
    changed = np.zeros(have.shape, bool); changed[have] = w > 0
    bleed_margins(c, changed)


def hak_parts(c):
    """texel classes of Hak's model: velvet robe, gold (trim, sash, chain, sceptre and the robe's tan lining), ermine, pale blue shirt,
    navy waistcoat, trousers, skin, hair and beard, lips, and the crown (by triangle)"""
    cen, nrm, col, uv = tri_info(c)
    reg = np.zeros(len(cen), int)
    head = (cen[:, 1] > .80) & (np.abs(cen[:, 0] + .008) < .085) & (cen[:, 2] > -.1)
    reg[head] = 1
    reg[head & (cen[:, 1] > .897)] = 2                                                          # the crown
    reg[(cen[:, 1] > .745) & (cen[:, 1] <= .80) & (np.abs(cen[:, 0] + .005) < .085) & (cen[:, 2] < .02)] = 7       # the back of his neck
    reg[(cen[:, 1] > .38) & (cen[:, 1] < .485) & (np.abs(cen[:, 0]) > .10) & (np.abs(cen[:, 0]) < .20)] = 3  # hands
    reg[(cen[:, 1] > .62) & (cen[:, 1] <= .80) & (np.abs(cen[:, 0]) < .13) & (cen[:, 2] > -.03)] = 4    # chest, where his hair falls
    reg[(cen[:, 1] < .42) & (np.abs(cen[:, 0]) < .10) & (cen[:, 2] > -.07)] = 5                  # legs
    reg[(cen[:, 1] < .115) & (np.abs(cen[:, 0]) < .10)] = 6                                       # boots
    lab = paint(c, reg, 8)
    H, S, V = hsv(c.tex)
    K = {}
    K['velvet'] = (H > 250) & (H < 320) & (S > .18) & (V < .55) & (lab != 1)
    K['gold'] = (H > 22) & (H < 62) & (S > .3) & (V > .38) & (lab != 1) & (lab != 2)
    K['fur'] = (S < .2) & (V > .55) & (lab != 1)
    blue = (H > 200) & (H < 250) & (S > .12)
    body = (lab == 0) | (lab == 4)
    K['shirt'] = blue & (V > .5) & body
    K['vest'] = blue & (V <= .5) & (S > .35) & body
    K['skin'] = blue & (V > .3) & ((lab == 1) | (lab == 3))
    K['trousers'] = (lab == 5) & ~K['velvet'] & ~K['gold']
    mauve = (H >= 250) & (H < 345)
    K['lips'] = (lab == 1) & mauve & (S > .08) & ~K['skin']
    # hair and beard: on the head everything that is neither blue skin nor mauve lips; on the chest the long brown strands
    K['hair'] = ((lab == 1) & ~blue & ~mauve) | ((lab == 1) & (V < .2)) | ((lab == 4) & (H < 45) & (S > .25) & (V < .42))
    K['hair'] &= ~K['skin']
    # the strip of forehead under the crown's band, in its shadow (taken for skin when the crown comes off)
    reg2 = reg.copy(); reg2[:] = 0
    reg2[head & (cen[:, 1] > .887) & (cen[:, 1] <= .897) & (cen[:, 2] > .035) & (np.abs(cen[:, 0] + .005) < .052)] = 1
    K['brow'] = (paint(c, reg2, 2) == 1) & ~blue
    # behind his head the velvet the photograph caught is taken for his hair falling down his back
    K['backhair'] = ((lab == 1) | (lab == 7)) & (H > 250) & (H < 320) & (S > .18) & (V < .55)
    # the face above the mouth has no lips and no hair down the back (mauve shading on the temples), and the painted eyes are not
    # hair: every texel a triangle there shows is left out of those
    th, tw = c.tex.shape[:2]; UV = c.UV.reshape(-1, 3, 2) * [tw, th]
    def shown(sel):
        m = np.zeros((th, tw), np.uint8)
        for t in np.nonzero(sel)[0]: cv2.fillConvexPoly(m, np.round(UV[t] * 16).astype(np.int32), 1, cv2.LINE_8, 4)
        return m.astype(bool)
    upper = shown(head & (cen[:, 1] > .855) & (cen[:, 1] < .9) & (cen[:, 2] > .03) & (np.abs(cen[:, 0] + .005) < .065))
    eyes = shown(head & (np.min([((cen[:, 0] - ex) / .02) ** 2 + ((cen[:, 1] - .874) / .009) ** 2 for ex in (-.0316, .0096)], 0) < 1)
                 & (cen[:, 2] > .03))
    K['backhair'] &= ~upper; K['lips'] &= ~upper; K['hair'] &= ~eyes
    K['head'] = (lab == 1) | (lab == 2)
    K['crown'] = lab == 2
    return K, reg


def strands(c, mask, tris, rgb, centre=(-.002, .895, .010), seed=3, amount=.2, at=None):
    """paint hair over the masked texels: streaks running down from the top of the head (noise drawn out along the strands);
    at=(rows, columns, positions) paints those texels instead"""
    if at is None:
        pos, tid = uvpos(c, np.nonzero(tris)[0])
        m = mask & (tid >= 0)
        p = pos[m]
    else:
        m = (at[0], at[1]); p = at[2]
    th = np.arctan2(p[:, 0] - centre[0], p[:, 2] - centre[2])                        # round the head
    r = np.hypot(p[:, 0] - centre[0], p[:, 2] - centre[2])
    ph = np.arctan2(r, p[:, 1] - centre[1])                                           # down from the top
    rng = np.random.default_rng(seed)
    N = rng.normal(0, 1, (240, 1440)).astype(np.float32)
    N = cv2.GaussianBlur(np.hstack([N[:, -40:], N, N[:, :40]]), (0, 0), sigmaX=1.6, sigmaY=18, borderType=cv2.BORDER_REFLECT)[:, 40:-40]
    N /= N.std()
    gi = np.clip(ph / np.pi * 239, 0, 239).astype(int); gj = ((th + np.pi) / (2 * np.pi) * 1440).astype(int) % 1440
    shade = np.clip(1 + amount * N[gi, gj] - .12 * np.clip(ph - 1.2, 0, None), .35, 1.4)
    c.tex[m] = np.clip(np.array(rgb[::-1], np.float32)[None] * shade[:, None], 0, 255).astype(np.uint8)
    return m


def uncrown(c, crown_tris, head_tris, skinlike, hair_rgb, dome=((-.002, .895, .010), (.056, .05, .054))):
    """take off Hak's crown: its corners go onto a dome over the top of the head (a balding man's: skin in front, hair behind). The
    crown is worn low, on his brows: the skin of the dome is the skin between his brows, and the band's edge fades into it"""
    (cx, cy, cz), (rx, ry, rz) = dome
    P = c.P
    K = poskey(c)
    sel = np.isin(K, K[np.repeat(crown_tris, 3)])
    d = (P[sel] - [cx, cy, cz]) / [rx, ry, rz]
    # above the dome's middle each corner goes straight out onto it; the band's lower edge, below it, is drawn in level onto the head
    up = d[:, 1] > 0
    d[up] /= np.linalg.norm(d[up], axis=1, keepdims=True) + 1e-9
    dy = np.clip(d[~up, 1], -.95, 0); hz = np.hypot(d[~up, 0], d[~up, 2]) + 1e-9
    d[~up, 0] *= np.sqrt(1 - dy ** 2) / hz; d[~up, 2] *= np.sqrt(1 - dy ** 2) / hz; d[~up, 1] = dy
    P[sel] = [cx, cy, cz] + d * [rx, ry, rz]
    c.set_P(P, unit=c.meta['unit'])
    nrm = d / [rx, ry, rz]
    # the band's edge faces level, like the brow under it, not down (where it would catch the ground's light in a stripe)
    nrm[~up, 1] = .08 * np.hypot(nrm[~up, 0], nrm[~up, 2])
    set_normals(c, sel, nrm)
    face_out(c, crown_tris)
    # the skin between and over his brows
    pos, own = uvpos(c, np.arange(len(crown_tris)))
    hp = pos[(own >= 0) & head_tris[np.maximum(own, 0)] & skinlike]
    near = (hp[:, 1] > .872) & (hp[:, 1] < .892) & (np.abs(hp[:, 0] - cx) < .03) & (hp[:, 2] > .04)
    skin_bgr = np.median(c.tex[(own >= 0) & head_tris[np.maximum(own, 0)] & skinlike][near], 0).astype(np.float32)
    rng = np.random.default_rng(5)
    def bald(p):
        """how much of a point (model position) is skin, and the skin's colour there"""
        q = (p - [cx, cy, cz]) / [rx, ry, rz]
        q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-9
        # the hairline: an arch over the forehead, higher at the temples (an old man's), a little ragged
        ax = np.abs(q[:, 0]) / .9
        hl = .68 + .14 * ax ** 2 + .025 * np.sin(q[:, 0] * 40) + .015 * rng.normal(0, 1, len(q))
        inside = (ax < 1) & (q[:, 2] > 0)
        w = np.clip((hl * np.sqrt(np.clip(1 - ax ** 8, 0, 1)) - q[:, 1]) / .07, 0, 1) * inside
        col = skin_bgr[None] * (1 + rng.normal(0, .025, len(q)))[:, None] * (1 + .08 * np.clip(q[:, 1:2], 0, 1))
        return w, col
    # every texel of the crown (its few stretched triangles' too, and the few it shares with the head under its band): hair, then the
    # bald front
    r, k, t, p = tri_texels(c, np.nonzero(crown_tris)[0])
    strands(c, None, None, hair_rgb, centre=(cx, cy, cz), at=(r, k, p))
    w, col = bald(p)
    cur = c.tex[r, k].astype(np.float32)
    c.tex[r, k] = np.clip(cur * (1 - w[:, None]) + col * w[:, None], 0, 255).astype(np.uint8)
    changed = np.zeros(c.tex.shape[:2], bool); changed[r, k] = True
    # the head's own skin under the band's edge goes over into the dome's
    band = (own >= 0) & head_tris[np.maximum(own, 0)] & skinlike
    bp = pos[band]
    wb, colb = bald(bp)
    f = np.clip((bp[:, 1] - .879) / (.893 - .879), 0, 1) * wb * (bp[:, 2] > cz)
    cur = c.tex[band].astype(np.float32)
    c.tex[band] = np.clip(cur * (1 - f[:, None]) + colb * f[:, None], 0, 255).astype(np.uint8)
    changed[band] |= f > 0
    bleed_margins(c, changed)


def hak_base():
    c = load('hak')
    lens, G = deglass(c)
    paint_eyes(c, lens, G)
    K, reg = hak_parts(c)
    return c, K, reg


def recolour(c, K, colours):
    t = c.tex
    for k, (rgb, keep) in colours.items():
        t = tint_keep_shading(t, K[k], rgb, keep=keep)
    c.tex = t


def jakal():
    c, K, reg = hak_base()
    HAIR = (48, 38, 34)
    recolour(c, K, {'shirt': ((112, 66, 158), .9), 'vest': ((58, 30, 88), .9), 'trousers': ((44, 34, 56), .9),
                    'hair': (HAIR, .85), 'backhair': (HAIR, .6)})
    strands(c, K['backhair'], (reg == 1) | (reg == 7), HAIR)
    save(c, 'jakal', 2.0,
         "Jakal Chompjak XVI, Emperor of the Chompy Empire until 1790: modern Hak's model (assets/hak.js) without the dark glasses (Sevirrus's "
         "eyes painted in, assets/sevirrus.js), bearded and crowned, his hair dark and his coat and shirt purple. Built by tools/characters/chompjaks.py")


def jazmak():
    c, K, reg = hak_base()
    HAIR = (172, 172, 180)
    skin = tuple(int(v) for v in np.median(c.tex[K['skin'] & K['head']], 0)[::-1])
    # all he wears is black: everything but his skin, hair and lips (the gold of his trim and sceptre a dark iron)
    worn = ~(K['skin'] | K['hair'] | K['lips'] | K['backhair'] | K['head'])
    parts = ['velvet', 'gold', 'fur', 'shirt', 'vest', 'trousers']
    K['rest'] = worn & ~np.any([K[k] for k in parts], 0)
    recolour(c, K, {'velvet': ((30, 30, 34), .9), 'gold': ((66, 66, 72), .9), 'fur': ((40, 40, 44), .8), 'shirt': ((30, 30, 34), .9),
                    'vest': ((26, 26, 30), .9), 'trousers': ((28, 28, 32), .9), 'rest': ((30, 30, 34), .9), 'lips': ((126, 112, 150), .5)})
    c.tex = tint_keep_shading(c.tex, K['hair'] & ~K['brow'], HAIR, gamma=.5, keep=.9)
    c.tex = tint_keep_shading(c.tex, K['brow'], skin, gamma=.5, keep=.6)
    strands(c, K['backhair'], (reg == 1) | (reg == 7), HAIR)
    uncrown(c, reg == 2, reg == 1, K['skin'] | K['brow'], HAIR)
    top = float(c.P[:, 1].max())
    # without the crown his head ends lower: the height is set so that he still stands 1.8 tall
    save(c, 'jazmak', round(1.8 / top, 3),
         "Jazmak Chompjak, Jakal's brother and Damix's father: modern Hak's model (assets/hak.js) without the dark glasses (Sevirrus's eyes "
         "painted in, assets/sevirrus.js) or the crown (laid down as a balding head), bearded and grey, all in black with a black cape. "
         "Built by tools/characters/chompjaks.py")


# ---------------- Arixal and Damix: the Chompy soldier ----------------
def chompy_parts(c):
    """texel classes of the Chompy soldier: face (left as it is), beard, hair, armour, and the armour's glowing lines"""
    cen, nrm, col, uv = tri_info(c)
    reg = np.zeros(len(cen), int)
    reg[((cen[:, 1] > .835) & (np.abs(cen[:, 0]) < .08)) | ((cen[:, 1] > .815) & (np.abs(cen[:, 0]) < .065) & (cen[:, 2] > -.02))] = 1
    reg[(cen[:, 1] > .815) & (cen[:, 1] < .893) & (np.abs(cen[:, 0]) < .052) & (cen[:, 2] > 0)] = 2      # jaw and chin: the beard
    reg[(cen[:, 1] >= .893) & (cen[:, 1] < .96) & (np.abs(cen[:, 0]) < .046) & (cen[:, 2] > .04)] = 3     # brow, eyes and nose
    # the armour's collar comes up under the chin: plate-coloured triangles there are the body's
    Hc, Sc, Vc = [a[0] for a in hsv(col[None].astype(np.uint8))]
    plate = ((Hc > 240) & (Hc < 320) | (Hc > 170) & (Hc < 205)) & (Sc > .15)
    reg[(reg >= 1) & (cen[:, 1] < .85) & plate & ~stretched(c)] = 0
    lab = paint(c, reg, 4)
    H, S, V = hsv(c.tex)
    body = lab == 0
    K = dict(face=lab == 3, beard=lab == 2, hair=lab == 1, lines=body & (H > 170) & (H < 205) & (S > .35))
    K['plate'] = body & ~K['lines']
    return K, reg


def tuck_chin(c):
    """without the beard the chin sits a little higher and further back. The chin was the beard's underside: its corners face down,
    and lit from above the lower face went as dark as stubble; the front of the face from the mouth down faces forwards again"""
    P = c.P
    t = np.clip((.86 - P[:, 1]) / .03, 0, 1) * np.clip((P[:, 2] - .02) / .04, 0, 1) * (P[:, 1] > .812) * (np.abs(P[:, 0]) < .06)
    P[:, 2] -= .012 * t; P[:, 1] += .006 * t
    c.set_P(P, unit=c.meta['unit'])
    cen = c.P.reshape(-1, 3, 3).mean(1)
    _, T, _ = ortho(c, HBOX, SC, tris=np.nonzero(cen[:, 1] > .78)[0])
    seen = np.zeros(len(cen), bool); seen[np.unique(T[T >= 0])] = True
    front = seen & (cen[:, 1] > .83) & (cen[:, 1] < .878) & (np.abs(cen[:, 0] - .002) < .042) & (cen[:, 2] > .03)
    K = poskey(c)
    sel = np.isin(K, K[np.repeat(front, 3)]) & (c.P[:, 2] > .02)
    n = c.v['n'][sel].astype(np.float32) / 127
    y = c.P[sel, 1]
    k = np.clip((.878 - y) / .014, 0, 1)[:, None]
    fwd = np.stack([n[:, 0] * .6, np.full(len(n), -.15), np.ones(len(n))], 1)
    fwd /= np.linalg.norm(fwd, axis=1, keepdims=True)
    set_normals(c, sel, n * (1 - k) + fwd * k)


def reatlas(c, tris, size=512, gutter=2):
    """give the chosen triangles texels of their own: the texture is widened by a size x size block (the old atlas keeps its texels,
    squeezed into the left part of the new u range) and each triangle is laid flat in it, area for area, on a shelf.
    Returns, for that block, every texel's 3D position and smooth normal (nan where none) and its triangle."""
    h, w = c.tex.shape[:2]
    assert h == size
    tris = np.nonzero(tris)[0]
    P = c.P.reshape(-1, 3, 3)[tris]; N = c.v['n'].reshape(-1, 3, 3)[tris].astype(np.float32) / 127
    # each triangle flat: A at the origin, its longest edge along x
    e = np.linalg.norm(P[:, [1, 2, 0]] - P, axis=2); k = e.argmax(1)
    order = np.stack([k, (k + 1) % 3, (k + 2) % 3], 1)
    Q = np.take_along_axis(P, order[..., None], 1); NQ = np.take_along_axis(N, order[..., None], 1)
    ab = Q[:, 1] - Q[:, 0]; ac = Q[:, 2] - Q[:, 0]
    L = np.linalg.norm(ab, axis=1); ex = ab / (L[:, None] + 1e-12)
    cx = (ac * ex).sum(1); cy = np.linalg.norm(ac - cx[:, None] * ex, axis=1)
    flat = np.stack([np.zeros((len(Q), 2)), np.stack([L, np.zeros(len(Q))], 1), np.stack([cx, cy], 1)], 1)
    def pack(s):
        W = flat[..., 0].max(1) * s + 2 * gutter + 1; Hh = flat[..., 1].max(1) * s + 2 * gutter + 1
        idx = np.argsort(-Hh); x = y = rowh = 0; at = np.zeros((len(Q), 2))
        for i in idx:
            if x + W[i] > size: x = 0; y += rowh; rowh = 0
            at[i] = (x, y); x += W[i]; rowh = max(rowh, Hh[i])
        return y + rowh <= size, at
    lo, hi = 10., 20000.
    for _ in range(30):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if pack(mid)[0] else (lo, mid)
    s = lo; at = pack(s)[1]
    pix = flat * s + at[:, None, :] + gutter + .5        # pixel coordinates in the block
    # new uvs: old ones squeezed left, the chosen triangles' in the block on the right
    W2 = w + size
    uv = c.v['uv'].astype(np.float64) / 65535
    uv[:, 0] *= w / W2
    vi = (tris[:, None] * 3 + order).ravel()
    uv[vi, 0] = (w + pix[..., 0].ravel()) / W2; uv[vi, 1] = pix[..., 1].ravel() / size
    c.v['uv'] = np.clip(np.round(uv * 65535), 0, 65535).astype('<u2')
    c.tex = np.hstack([c.tex, np.zeros((size, size, 3), np.uint8)])
    # texels of the block: position and normal by (clamped) barycentric coordinates
    pos = np.full((size, size, 3), np.nan, np.float32); nrm = np.zeros((size, size, 3), np.float32); tid = np.full((size, size), -1, np.int32)
    for i in range(len(Q)):
        xs, ys = pix[i, :, 0] - .5, pix[i, :, 1] - .5
        a0, a1 = int(max(np.floor(xs.min()) - gutter, 0)), int(min(np.ceil(xs.max()) + gutter, size - 1))
        b0, b1 = int(max(np.floor(ys.min()) - gutter, 0)), int(min(np.ceil(ys.max()) + gutter, size - 1))
        gx, gy = np.meshgrid(np.arange(a0, a1 + 1), np.arange(b0, b1 + 1))
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-9: l0 = np.full(gx.shape, 1 / 3); l1 = l0.copy()
        else:
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
            l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
        Lb = np.clip(np.stack([l0, l1, 1 - l0 - l1], -1), 0, None); Lb /= Lb.sum(-1, keepdims=True)
        free = tid[b0:b1 + 1, a0:a1 + 1] < 0
        inside = (np.stack([l0, l1, 1 - l0 - l1], -1).min(-1) >= -1e-3)
        m = free | inside
        pos[b0:b1 + 1, a0:a1 + 1][m] = (Lb @ Q[i])[m]
        nrm[b0:b1 + 1, a0:a1 + 1][m] = (Lb @ NQ[i])[m]
        tid[b0:b1 + 1, a0:a1 + 1][m] = tris[i]
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9
    return pos, nrm, tid


def hair_shade(p, centre=(0, .9, 0), seed=3, amount=.3):
    """streaks running down from the top of the head, for hair painted from nothing"""
    th = np.arctan2(p[..., 0] - centre[0], p[..., 2] - centre[2])
    ph = np.arctan2(np.hypot(p[..., 0] - centre[0], p[..., 2] - centre[2]), p[..., 1] - centre[1])
    rng = np.random.default_rng(seed)
    N = rng.normal(0, 1, (240, 1440)).astype(np.float32)
    N = cv2.GaussianBlur(np.hstack([N[:, -40:], N, N[:, :40]]), (0, 0), sigmaX=1.6, sigmaY=18, borderType=cv2.BORDER_REFLECT)[:, 40:-40]
    N /= N.std()
    gi = np.clip(ph / np.pi * 239, 0, 239).astype(int); gj = ((th + np.pi) / (2 * np.pi) * 1440).astype(int) % 1440
    return np.clip(1 + amount * N[gi, gj], .4, 1.6)


def matched_to(E, ref_lab, sel):
    """a picture's skin made another's: lightness scaled, colour shifted (in Lab), judged on the selected pixels"""
    L = cv2.cvtColor(E, cv2.COLOR_BGR2LAB).astype(np.float32)
    ld = L[sel].mean(0)
    L[..., 0] *= ref_lab[0] / ld[0]; L[..., 1] += ref_lab[1] - ld[1]; L[..., 2] += ref_lab[2] - ld[2]
    return cv2.cvtColor(np.clip(L, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def soldier_face(c, mirrored):
    """the face to paint on the soldier, seen from the front (in HBOX), with how much of each pixel is hair: Sevirrus's, moved onto the
    soldier's features (.011 to the soldier's left, .017 lower); mirrored, and set a little wider and shorter, for a cousin who only
    looks like him"""
    xx, yy = grid(HBOX)
    S0 = clean_front(c, .78)
    Hs, Ss, Vs = hsv(S0)
    oval = ((xx - .002) / .03) ** 2 + ((yy - .905) / .03) ** 2 < 1
    own = cv2.cvtColor(S0, cv2.COLOR_BGR2LAB).astype(np.float32)[oval & (Vs > .5) & (Ss < .35)].mean(0)
    E = sevirrus_face()
    He, Se, Ve = hsv(E)
    E = matched_to(E, own, (xx > -.05) & (xx < .03) & (yy > .87) & (yy < .945) & (Ve > .5) & (Se < .35))
    hair = ((He > 8) & (He < 60) & (Se > .22) & (Ve < .75)) | (Ve < .12)        # Sevirrus's brown hair at the edges of his face
    hair = cv2.morphologyEx(hair.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    hair = cv2.GaussianBlur(hair.astype(np.float32), (0, 0), 3)
    if mirrored:
        dx = (xx - .002) / 1.06; dy = (yy - .905) / .96
        sx, sy = -.01 - dx, .922 + dy
    else:
        sx, sy = xx - .011, yy + .017
    F = sample(E, HBOX, sx, sy).astype(np.float32)
    Fh = sample(hair[..., None], HBOX, sx, sy)[..., 0]
    return F, Fh, own


def head_paint(c, pos, nrm, F, Fh, own_lab, hair_rgb=(26, 24, 30)):
    """colour every texel of the new head block: the face from the front picture inside the face's oval, skin under the chin, hair elsewhere"""
    m = ~np.isnan(pos[..., 0])
    p = pos[m]; n = nrm[m]
    skin = cv2.cvtColor(np.uint8([[own_lab]]), cv2.COLOR_LAB2BGR)[0, 0].astype(np.float32)
    face = sample(F, HBOX, p[:, 0], p[:, 1]).astype(np.float32)
    fh = sample(Fh[..., None], HBOX, p[:, 0], p[:, 1])[:, 0]
    r = (((p[:, 0] - .002) / .045) ** 4 + ((p[:, 1] - .89) / .07) ** 4) ** .25
    wf = np.clip((1 - r) / .12, 0, 1) * np.clip((n[:, 2] - .15) / .3, 0, 1) * np.clip((p[:, 2] - .025) / .02, 0, 1) * (1 - fh)
    # the neck and under the chin, the ears' sides
    wn = np.clip((.855 - p[:, 1]) / .02, 0, 1) * np.clip((p[:, 2] + .01) / .03, 0, 1) * (np.abs(p[:, 0]) < .055)
    hair = np.array(hair_rgb[::-1], np.float32)[None] * hair_shade(p)[:, None]
    shade = (.45 + .25 * np.clip(n[:, 2] * .6 + n[:, 1] * .4 + .4, 0, 1))[:, None]
    under = skin[None] * shade
    base = hair * (1 - wn[:, None]) + under * wn[:, None]
    col = base * (1 - wf[:, None]) + face * wf[:, None]
    blk = c.tex[:, -pos.shape[1]:]
    blk[m] = np.clip(col, 0, 255).astype(np.uint8)


def soldier(id, lines_rgb, height, comment, mirrored):
    c = load('chompy')
    K, reg = chompy_parts(c)
    F, Fh, own = soldier_face(c, mirrored)
    tuck_chin(c)
    t = c.tex
    t = tint_keep_shading(t, K['plate'], (40, 40, 46), gamma=.4, keep=.8)
    t = tint_keep_shading(t, K['lines'], lines_rgb, keep=.8)
    c.tex = t
    pos, nrm, tid = reatlas(c, reg >= 1)
    head_paint(c, pos, nrm, F, Fh, own)
    save(c, id, height, comment)


def arixal():
    soldier('arixal', (255, 150, 40), 1.88, mirrored=False, comment=
            "Arixal Chompjak, Hak's cousin: the Chompy soldier's model (assets/chompy.js) in black plate with amber lights, his long hair black, "
            "clean-shaven: his head painted afresh with Sevirrus's face (assets/sevirrus.js). Built by tools/characters/chompjaks.py")


def damix():
    soldier('damix', (60, 130, 255), 1.8, mirrored=True, comment=
            "Damix Chompjak, Hak's cousin: the Chompy soldier's model (assets/chompy.js) in black plate with blue lights, his long hair black, "
            "clean-shaven: his head painted afresh with Sevirrus's face (assets/sevirrus.js), mirrored and set a little wider. "
            "Built by tools/characters/chompjaks.py")


# ---------------- Hak in 1826: Sevirrus's model, blue for red ----------------
def hakP():
    c = load('sevirrus')
    cen, nrm, col, uv = tri_info(c)
    Hc, Sc, Vc = [a[0] for a in hsv(col[None].astype(np.uint8))]
    # his hair (the head, and the brown locks down his back) keeps its colour: only the armour turns
    hair = (cen[:, 1] > .82) | ((cen[:, 1] > .6) & (cen[:, 2] < -.02) & (np.abs(cen[:, 0]) < .13) & (Hc > 12) & (Hc < 50))
    lab = paint(c, hair.astype(int), 2)
    H, S, V = hsv(c.tex)
    redh = (H < 20) | (H > 325)
    crest = redh & (S > .3) & (V > .12) & (lab == 0)                 # the heart, the pauldrons, vambraces, knees and lines
    pale = redh & (S > .05) & (S <= .3) & (V > .35) & (lab == 0)      # the breastplate's pinkish white
    hsvf = cv2.cvtColor(c.tex, cv2.COLOR_BGR2HSV_FULL)
    hsvf[..., 0][crest | pale] = int(round(215 / 360 * 255))
    c.tex = cv2.cvtColor(hsvf, cv2.COLOR_HSV2BGR_FULL)
    save(c, 'hakP', 1.86,
         "Hak Chompjak in 1826, out of the Sevirrus armour and not yet Emperor: Sevirrus's model (assets/sevirrus.js) with the crimson of "
         "the armour, the heart on his chest included, made blue. Built by tools/characters/chompjaks.py")


if __name__ == '__main__':
    for n in sys.argv[1:] or ['hanaxa', 'aniz', 'jakal', 'jazmak', 'arixal', 'damix', 'hakP']:
        globals()[n]()
