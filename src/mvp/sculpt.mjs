// Outils de sculpture partagés : formes mathématiques -> maillages compacts
const { hypot, min, max, abs, sqrt, floor, ceil, sin, cos, PI } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (c, r) => (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const k0 = hypot(x / r[0], y / r[1], z / r[2]), k1 = hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return k1 < 1e-9 ? -min(...r) : k0 * (k0 - 1) / k1; };
const cone = (a, b, r1, r2 = r1) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], bb = bx * bx + by * by + bz * bz; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], h = cl((px * bx + py * by + pz * bz) / bb, 0, 1); return hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h); }; };
const path3 = (P, k = .02) => { const f = P.slice(1).map((p, i) => cone(P[i], p, P[i][3], p[3])); return (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d; }; };
const U = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d; };
const mirror = f => (x, y, z) => f(abs(x), y, z);

// Surface nets, avec saut des blocs vides
function mesh(f, lo, hi, s) {
  const n = [0, 1, 2].map(i => ceil((hi[i] - lo[i]) / s) + 1), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), V = new Float32Array(nx * ny * nz).fill(1), B = 6;
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
    const m = f(lo[0] + (a + B / 2) * s, lo[1] + (b + B / 2) * s, lo[2] + (c + B / 2) * s), far = abs(m) > B * s * 1.6;
    for (let k = c; k < min(nz, c + B); k++) for (let j = b; j < min(ny, b + B); j++) for (let i = a; i < min(nx, a + B); i++) V[at(i, j, k)] = far ? m : f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  }
  const id = new Int32Array(V.length).fill(-1), pos = [], idx = [], E = []; for (let i = 0; i < 8; i++) for (const d of [1, 2, 4]) if (!(i & d)) E.push([i, i | d]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let neg = 0; for (let q = 0; q < 8; q++) { const w = V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(w); neg += w < 0; } if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + t * ((b & 1) - (a & 1)); y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); c++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s);
  }
  const quad = (a, b, c, d, r) => r ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v);
    if (v !== V[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v);
    if (v !== V[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v);
  }
  return { pos, idx };
}
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
function pack({ pos, idx }, col) {
  let m = 0; for (const v of pos) m = max(m, abs(v)); const n = pos.length / 3, P = Int16Array.from(pos, v => Math.round(v / m * 32767));
  if (n > 65535) throw Error('trop de points ' + n);
  const o = { m, p: b64(P), i: b64(Uint16Array.from(idx)) };
  if (col) { const c = new Uint8Array(n * 3); for (let i = 0; i < n; i++) c.set(col(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), i * 3); o.c = b64(c); }
  return o;
}
export { ell, cone, path3, U, mirror, smin, smax, cl, mesh, pack };
