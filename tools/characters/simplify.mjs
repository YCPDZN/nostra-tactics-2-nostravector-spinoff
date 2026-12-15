import fs from 'fs';
import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready;
const [,, base, tris, wuv] = process.argv;
const rd = (f, T) => { const b = fs.readFileSync(f); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const pos = rd(base + '_p.bin', Float32Array), idx = rd(base + '_i.bin', Uint32Array), uv = rd(base + '_u.bin', Float32Array);
const [out, err] = S.simplifyWithAttributes(idx, pos, 3, uv, 2, [+wuv || 1, +wuv || 1], null, (+tris) * 3, 1, ['Permissive', 'Prune']);
console.log(base, 'from', idx.length / 3, 'to', out.length / 3, 'err', err.toFixed(4));
fs.writeFileSync(base + '_s.bin', Buffer.from(out.buffer, out.byteOffset, out.byteLength));
