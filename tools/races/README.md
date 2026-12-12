# Race soldiers

Turns the Ad-Nostra race models (`Assets/StreamingAssets/Models/<race>.glb` in the Ad-Nostra Unity repository) into this game's rank and file: `assets/chompy.js`, `chompyf.js`, `erisian.js`, `erisianf.js`, `grek.js` and `grekf.js`. Each one is about 3,000 triangles with a 512px copy of the model's own texture. The game rigs it when it loads (`js/rig.js`).

```
pip install numpy pillow
npm install meshoptimizer
mkdir w
python3 extract.py chompy.glb w/chompy chompy,chompy_beard        # the body and the parts to wear
python3 extract.py chompyf.glb w/chompyf chompyf
python3 extract.py erisian.glb w/erisian erisian,erisian_cape     # a part named *_cape is marked as cloth, so the rig hangs it from the hips
python3 extract.py erisianf.glb w/erisianf erisianf,erisianf_cape
python3 extract.py grek.glb w/grek grek,grek_beard
python3 extract.py grekf.glb w/grekf grekf
python3 -c "import numpy as np,sys;[np.load('w/%s_u.npy'%n).astype(np.float32).tofile('w/%s_u.bin'%n) for n in sys.argv[1:]]" chompy chompyf erisian erisianf grek grekf
for n in chompy chompyf grek grekf; do node simplify.mjs w/$n 3000 1; done
for n in erisian erisianf; do node simplify.mjs w/$n 3500 3; done   # the capes need a little more
python3 pack.py ../../assets chompy chompyf erisian erisianf grek grekf
```

`simplify.mjs` uses meshoptimizer's permissive mode, so it can simplify across texture seams while keeping every vertex's own texture coordinates.

Which commander gets which soldiers is `RACE_OF` in `js/battle.js`. A new Grek character needs one line there, for example `grekcaptain:'grek'`.
