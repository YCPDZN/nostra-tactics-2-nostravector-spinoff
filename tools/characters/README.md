# Characters for Hak Chompjak V's campaign

How the new people of `js/hak.js` were made. Each is one `assets/<id>.js`, like every other character: about 11,500 triangles, one texture, rigged by the game when it loads (`js/rig.js`).

```
pip install numpy pillow opencv-python
npm install meshoptimizer
```

| File | From | How |
|---|---|---|
| `sevirrus.js` | `sevirrus.glb` (5 million triangles, one texture) | `python3 sev_big.py`, `node simplify.mjs /tmp/conv_sevirrus 11500 2`, `python3 pack_sev.py` |
| `hakP.js` (Hak in 1826) | the SEVIRRUS prequel's `models/SEVIRRUS_Pre_Emperor_Hak.glb` | `conv.py` |
| `jakal.js`, `damix.js`, `arixal.js`, `hanaxa.js`, `aniz.js`, `jazmak.js` | the prequel's `models/*_rigged.glb` | `conv.py` (their flat colours are baked into a palette) |
| `timpur.js` (Timpur IV) | NOSTRAVECTOR Remastered's `assets/models/characters/timpur_iv.glb` | `conv.py` |
| `tared.js` (Timpur Soldier) | Remastered's `taredesiban.glb`, 3,500 triangles | `conv.py ... --recolor "Cape 0|Cape 1|Cape 2=0.05,0.34,0.36"` (the sheer cape made teal) |
| `cultist.js`, `cultistf.js` | this game's `chompy.js` and `chompyf.js` | `python3 cultist.py`: purple plate to slate black, cyan to crimson |

`conv.py id file.glb triangles texture-size height "comment" [--cloth meshnames] [--uvw 4]` reads the model with its node transforms, keeps its textures and puts its flat colours in a palette in the same atlas, welds it, simplifies it with meshoptimizer keeping the texture coordinates, and packs it as the game's 14-byte vertices (height 1, facing +z).

The prequel's recorded lines are in `assets/voice/sev_N.mp3`, where N is the prequel's clip number (its `vo(N+1).mp3`); Jakal's speech, `sev_17`, is cut in two at its pause (`sev_17a`, `sev_17b`) so each half fits on screen.
