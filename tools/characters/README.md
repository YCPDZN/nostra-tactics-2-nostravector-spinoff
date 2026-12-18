# Characters for Hak Chompjak V's campaign

How the new people of `js/hak.js` were made. Each is one `assets/<id>.js`, like every other character: about 11,500 triangles, one texture, rigged by the game when it loads (`js/rig.js`).

```
pip install numpy pillow opencv-python
npm install meshoptimizer
```

| File | From | How |
|---|---|---|
| `sevirrus.js` | `sevirrus.glb` (5 million triangles, one texture) | `python3 sev_big.py`, `node simplify.mjs /tmp/conv_sevirrus 11500 2`, `python3 pack_sev.py` |
| `hanaxa.js`, `aniz.js` | this game's `vishara.js` | `python3 chompjaks.py hanaxa aniz`: blue Chompy skin; Hanaxa in a dark blue gown with grey hair and the staff, Aniz in a grey gown with black hair and no staff |
| `jakal.js`, `jazmak.js` | this game's `hak.js` (and `sevirrus.js` for the eyes) | `python3 chompjaks.py jakal jazmak`: the dark glasses laid back onto the face and Sevirrus's eyes painted in; Jakal crowned and in purple, Jazmak in black with grey hair and the crown laid down as a balding head |
| `arixal.js`, `damix.js` | this game's `chompy.js` (and `sevirrus.js` for the face) | `python3 chompjaks.py arixal damix`: black plate with amber (Arixal) or blue (Damix) lights; the head given texels of its own and painted afresh, long black hair and clean-shaven |
| `hakP.js` (Hak in 1826) | this game's `sevirrus.js` | `python3 chompjaks.py hakP`: the crimson of the armour, the heart on his chest included, made blue |
| `timpur.js` (Timpur IV) | NOSTRAVECTOR Remastered's `assets/models/characters/timpur_iv.glb` | `conv.py` |
| `tared.js` (Timpur Soldier) | Remastered's `taredesiban.glb`, 3,500 triangles | `conv.py ... --recolor "Cape 0|Cape 1|Cape 2=0.05,0.34,0.36"` (the sheer cape made teal) |
| `cultist.js`, `cultistf.js` | this game's `chompy.js` and `chompyf.js` | `python3 cultist.py`: purple plate to slate black, cyan to crimson |
| `tyrotaronus.js` (Tyrotaronus, Darius Ancin's Carax and its coda, `js/tyrotaronus.js`) | Remastered's `assets/models/vectors/tyrotaronus.glb` (flat colours only) | `conv.py tyrotaronus tyrotaronus.glb 11500 1024 2.95 "..." --em .9`, then shine 0.2; rigged with `RIG_FIX.tyrotaronus={noWeap:1}` so his head, horns and crest are not taken for a weapon |
| `apolinothanatus.js` (Apolinothanatus, the Siege of Archiostal in Croxian's and Darius Ancin's campaigns, `js/apolinothanatus.js`) | Remastered's `assets/models/vectors/apolinothanatus.glb` (flat colours only) | `conv.py apolinothanatus apolinothanatus.glb 11500 1024 3.0 "..." --em .9`, then shine 0.2; rigged with `RIG_FIX.apolinothanatus={noWeap:1}` |
| `darius.js` (Darius Ancin): his hair | his own grey-haired model | `python3 darius_hair.py ../../assets/darius.js ../../assets/darius.js`, run once: the grey hair made black, as he is in his forties (the scalp chosen by a hairline round the head and by colour; the texture's shading kept) |

`conv.py id file.glb triangles texture-size height "comment" [--cloth meshnames] [--uvw 4]` reads the model with its node transforms, keeps its textures and puts its flat colours in a palette in the same atlas, welds it, simplifies it with meshoptimizer keeping the texture coordinates, and packs it as the game's 14-byte vertices (height 1, facing +z).

`chompjaks.py` (with `castlib.py`, which reads and writes `assets/<id>.js`, and `seg.py`, which finds the parts of a model by where its triangles are and what colour their texels are) rebuilds the seven Chompjaks of the Sevirrus years from the game's own models, so they stand beside the Chompy soldiers in the same, realistic proportions; until then they were the prequel's models (`conv.py`), drawn with big heads. Every texel it changes is chosen by the 3D position of the triangle it is drawn on, and every piece it lays onto a face or a head (the glasses, the crown) is turned to face outwards, because the game draws the back of a triangle at a fifth of its light (a coat's lining); `vishara.js`, `hak.js`, `chompy.js` and `sevirrus.js` are only read. The build is deterministic: run again, it writes the same files.

The prequel's recorded lines are in `assets/voice/sev_N.mp3`, where N is the prequel's clip number (its `vo(N+1).mp3`); Jakal's speech, `sev_17`, is cut in two at its pause (`sev_17a`, `sev_17b`) so each half fits on screen.
