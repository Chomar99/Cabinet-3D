// Sculpte le corps, les organes et le cœur (formes mathématiques -> maillages). node modeles.mjs -> modeles.gen.js
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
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
const out = {}, add = (k, f, lo, hi, s, col) => { const M = mesh(f, lo, hi, s); out[k] = pack(M, col); console.log(k, M.pos.length / 3, 'points'); };

/* ---------- Corps, en mètres. Face vers +z, gauche du patient vers +x ---------- */
const finger = (a, b, c, r) => path3([[...a, r], [...b, r * .95], [...c, r * .8]], .006);
const demi = U(.035,
  ell([0, 1.33, -.005], [.15, .2, .098]), cone([.03, 1.475, -.02], [.165, 1.425, -.015], .042, .056), ell([.066, 1.355, .062], [.078, .052, .034]), ell([.08, 1.32, -.06], [.075, .12, .038]),
  ell([0, 1.12, .002], [.122, .17, .085]), ell([0, .965, -.003], [.148, .1, .096]), ell([.068, .915, -.052], [.075, .082, .068]),
  cone([.182, 1.415, -.012], [.25, 1.15, -.022], .052, .037), ell([.222, 1.27, .004], [.036, .085, .037]), cone([.25, 1.15, -.022], [.298, .93, .02], .04, .024), ell([.264, 1.085, -.008], [.034, .07, .035]),
  cone([.085, .9, -.004], [.094, .52, .002], .083, .05), ell([.1, .73, .018], [.066, .16, .06]), ell([.092, .51, .02], [.043, .05, .042]),
  cone([.094, .5, -.002], [.096, .09, -.018], .047, .031), ell([.097, .36, -.034], [.046, .115, .046]));
const main = U(.012, cone([.298, .93, .02], [.306, .88, .028], .024, .023), ell([.314, .838, .032], [.019, .046, .036]),
  finger([.317, .81, .062], [.326, .772, .069], [.328, .738, .068], .0098), finger([.32, .802, .042], [.329, .758, .046], [.33, .72, .044], .0102), finger([.319, .803, .022], [.327, .763, .022], [.327, .728, .02], .0098), finger([.316, .81, .003], [.322, .78, .0], [.322, .753, -.002], .0088),
  finger([.306, .87, .052], [.302, .835, .079], [.303, .805, .087], .0115));
const pied = U(.03, cone([.096, .09, -.018], [.097, .045, -.03], .032, .034), cone([.097, .035, -.032], [.108, .026, .12], .033, .026), ell([.104, .055, .035], [.032, .035, .07]), ell([.11, .021, .145], [.04, .019, .035]));
const tete = U(.022, ell([0, 1.7, -.012], [.076, .095, .096]), ell([0, 1.642, .03], [.052, .06, .058]), ell([0, 1.604, .052], [.03, .02, .024]), cone([0, 1.705, .078], [0, 1.664, .099], .006, .0105), ell([.032, 1.655, .062], [.026, .022, .024]), ell([0, 1.722, .06], [.055, .016, .022]));
const cou = U(.05, cone([0, 1.46, -.026], [0, 1.6, -.012], .06, .054));
const oreille = ell([.079, 1.675, -.012], [.009, .031, .019]), orbite = ell([.03, 1.695, .096], [.016, .008, .011]), levre = U(.006, ell([0, 1.6285, .084], [.021, .0052, .009]), ell([0, 1.619, .083], [.018, .0058, .009])), oeil = ell([.03, 1.694, .072], [.0145, .0125, .0145]);
const corps = mirror((x, y, z) => {
  if (y > 1.56) { let d = smin(tete(x, y, z), cou(x, y, z), .03); d = smax(d, -orbite(x, y, z), .03); d = smin(d, oreille(x, y, z), .008); return smin(d, demi(x, y, z), .03); }
  let d = smin(demi(x, y, z), smin(cou(x, y, z), tete(x, y, z), .03), .05); if (y < 1.02 && x > .2) d = smin(d, main(x, y, z), .014); if (y < .2) d = smin(d, pied(x, y, z), .025);
  if (y > 1 && y < 1.5) d += .004 * Math.exp(-((x / .011) ** 2)) * (z > 0 ? 1 : 1.6) + .012 * Math.exp(-(x * x + (y - 1.105) ** 2) / .00006) * (z > 0); // sillon, nombril
  return d;
});
add('corps', corps, [-.38, -.02, -.17], [.38, 1.83, .2], .0076);

/* ---------- Organes ---------- */
const O = (k, f, c, h, s) => add(k, f, c.map((v, i) => v - h[i]), c.map((v, i) => v + h[i]), s);
const poumon = s => { const e = ell([s * .072, 1.33, -.012], [.056, .135, .068]), t = ell([s * .058, 1.41, -.01], [.04, .07, .05]), cut = ell([.018, 1.28, .035], [.062, .075, .06]), base = ell([s * .08, 1.165, -.01], [.09, .06, .09]); return (x, y, z) => smax(smax(smin(e(x, y, z), t(x, y, z), .03), -cut(x, y, z), .02), -base(x, y, z), .02); };
O('poumonD', poumon(-1), [-.075, 1.34, -.01], [.07, .16, .085], .0055); O('poumonG', poumon(1), [.075, 1.34, -.01], [.07, .16, .085], .0055);
O('foie', (x, y, z) => smax(U(.03, ell([-.06, 1.165, .012], [.068, .06, .062]), cone([-.03, 1.18, .025], [.045, 1.195, .035], .042, .018))(x, y, z), -ell([-.04, 1.08, -.01], [.1, .05, .07])(x, y, z), .02), [-.035, 1.165, .015], [.11, .08, .085], .005);
O('estomac', path3([[.03, 1.225, 0, .016], [.058, 1.2, .012, .034], [.062, 1.155, .025, .036], [.035, 1.115, .038, .026], [-.008, 1.115, .034, .015]], .03), [.035, 1.165, .02], [.075, .1, .07], .0045);
const rein = s => (x, y, z) => smax(ell([s * .058, 1.085, -.045], [.026, .05, .021])(x, y, z), -ell([s * .03, 1.085, -.04], [.016, .017, .022])(x, y, z), .012);
O('reinD', (x, y, z) => rein(-1)(x, y + .008, z), [-.058, 1.08, -.045], [.04, .07, .035], .004); O('reinG', rein(1), [.058, 1.085, -.045], [.04, .07, .035], .004);
O('vessie', ell([0, .935, .035], [.036, .03, .032]), [0, .935, .035], [.045, .04, .042], .0045);
O('cerveau', (x, y, z) => { const d = smax(ell([0, 1.722, -.014], [.06, .06, .078])(x, y, z), -(abs(x) - .0014) * -1 - 1, .01), w = sin(x * 190 + 2.2 * sin(y * 130)) * sin(y * 170 + 2 * sin(z * 120)) * sin(z * 150 + 1.8 * sin(x * 140)); return smin(d, ell([0, 1.675, -.062], [.034, .02, .025])(x, y, z), .01) + .0032 * w + .005 * Math.exp(-((x / .0035) ** 2)); }, [0, 1.712, -.015], [.075, .08, .095], .0036);
const cl2 = []; for (let i = 0; i <= 44; i++) { const t = i / 44, r = floor(t * 5), u = t * 5 - r, d = r % 2 ? 1 - u : u; cl2.push([-.045 + .09 * d, 1.085 - r * .021 - .01 * sin(u * PI), .036 + .014 * sin(i * 1.9), .0115]); }
O('intestin', U(.012, path3(cl2, .006), path3([[-.074, .985, .02, .017], [-.08, 1.075, .012, .018], [-.05, 1.105, .034, .016], [.04, 1.098, .038, .015], [.082, 1.11, .008, .016], [.08, .99, .012, .015], [.04, .958, .01, .014], [0, .945, -.02, .014]], .01)), [0, 1.03, .02], [.115, .11, .065], .0045);

/* ---------- Cœur, en cm ---------- */
const R = [178, 42, 46], Bl = [74, 104, 170], VG = cone([.9, .9, -1.2], [3.3, -4.1, .8], 2.65, 1), VD = U(1, cone([-1, -.5, 1.1], [2.5, -3.7, 1.4], 2.15, .9), ell([0, 1.6, 1.5], [1.35, 1.7, 1.2]));
const OD = U(.8, ell([-2.9, .9, -.2], [1.7, 2.2, 1.8]), ell([-1.7, 2.2, 1.1], [1.1, .8, .8])), OG = U(.8, ell([.5, 2.3, -2.4], [2.5, 1.5, 1.5]), ell([2.7, 2.1, -.5], [.8, .8, 1.1]));
const A = path3([[-.4, 1.5, 0, 1.15], [-.9, 3.6, .2, 1.2], [-.7, 5.4, -.1, 1.12], [.2, 6.6, -.8, 1.05], [1.4, 6.6, -1.8, 1], [2.1, 5.4, -2.6, .92], [2.1, 2, -3.7, .85], [1.8, -4.8, -3.7, .78]], .8);
const AO = U(.45, A, cone([-.5, 6.3, -.3], [-1.3, 8.3, -.3], .52, .45), cone([.3, 7, -.9], [.1, 8.6, -.9], .4, .36), cone([1.2, 7, -1.6], [1.7, 8.6, -1.6], .42, .38));
const AP = U(.6, path3([[.1, 1.9, 1.8, 1.05], [.9, 3.7, 1.35, 1], [1.4, 4.6, -.1, .95]], .6), path3([[1.4, 4.6, -.1, .85], [-.8, 4.5, -1.5, .7], [-3.6, 4.2, -1.6, .55]], .5), path3([[1.4, 4.6, -.1, .8], [2.9, 4.9, -1.1, .68], [4.4, 4.7, -1.5, .55]], .5));
const VC = U(.6, cone([-2.7, 2.2, -.3], [-2.8, 6.9, -.3], .85, .8), cone([-2.9, -.6, -.6], [-2.7, -4.3, -1], .95, .9)), VP = U(.4, cone([2.2, 2.7, -2.8], [4.5, 3.1, -3], .45, .38), cone([2.2, 1.8, -2.9], [4.4, 1.3, -3.2], .45, .38), cone([-1.2, 2.6, -2.9], [-4.4, 2.9, -2.9], .45, .38), cone([-1.2, 1.8, -3], [-4.3, 1.2, -3.2], .45, .38));
const muscle = (f, c, c2) => (x, y, z) => { const n = .5 + .5 * sin(x * 2.1 + y * 1.3 + 1.7 * sin(z * 1.4 + x)), fat = cl(.9 - abs(sin(x * 1.1 - y * .7) * 2) - n * .4, 0, 1) * .13, k = n * .28; return [0, 1, 2].map(i => cl(c[i] * (1 - k) + c2[i] * k + ([226, 186, 128][i] - c[i]) * fat, 0, 255)); };
const partie = (k, f, lo, hi, s, a, b) => add(k, f, lo, hi, s, muscle(f, a, b)); const uni = c => (x, y) => { const k = .94 + .06 * sin(y * 5); return c.map(v => v * k); };
partie('c_vg', (x, y, z) => smin(VG(x, y, z), 9, 1) + .03 * sin(x * 3 + y * 2), [-2.2, -5.5, -4.3], [4.7, 4, 2.4], .15, [170, 48, 46], [120, 24, 30]);
partie('c_vd', VD, [-3.6, -5, -1.6], [3.8, 3.8, 3.7], .15, [184, 66, 58], [138, 34, 38]);
partie('c_od', OD, [-5, -1.8, -2.4], [-.2, 3.6, 2.3], .14, [168, 78, 84], [122, 44, 60]); partie('c_og', OG, [-2.4, .4, -4.2], [3.8, 4, .9], .14, [186, 84, 76], [142, 46, 48]);
add('c_aorte', AO, [-2, -5.8, -4.8], [3.3, 9.3, 1.7], .15, uni([206, 62, 56])); add('c_ap', AP, [-4.4, .6, -2.6], [5.2, 5.9, 3], .14, uni([92, 118, 178])); add('c_vc', VC, [-4, -5.4, -2.2], [-1.6, 7.9, .8], .15, uni(Bl)); add('c_vp', VP, [-5, .6, -3.8], [5.1, 3.7, -2.1], .13, uni([200, 88, 82]));
// Coupe schématique : les quatre cavités dans un même plan
const cLV = cone([1.75, -.7, 0], [2.75, -3.5, 0], 1.3, .45), cRV = cone([-1.35, -.8, 0], [1.05, -3.7, 0], 1.25, .4), cRA = ell([-2.35, 2.3, 0], [1.4, 1.35, 1.4]), cLA = ell([2.05, 2.55, 0], [1.45, 1.05, 1.3]), cAo = path3([[1.1, -.3, 0, .55], [.35, 1, 0, .58], [-.1, 3, 0, .62], [-.1, 5, 0, .62], [.6, 6, 0, .6], [1.8, 6.1, 0, .56], [2.6, 5.2, 0, .52], [2.9, 4.1, 0, .5]], .3);
const cT = cone([-2.1, 1.6, 0], [-1.6, -.2, 0], .78), cM = cone([1.95, 2, 0], [1.8, -.1, 0], .72), cVC = U(.3, cone([-2.6, 3, 0], [-2.7, 6.6, 0], .58), cone([-2.8, 1.6, 0], [-3.7, -2.6, 0], .5));
const cuv = (x, y, z) => min(U(.35, cLV, cM, cLA)(x, y, z), U(.35, cRV, cT, cRA, cVC)(x, y, z), cAo(x, y, z)), hors = U(.5, cone([1.7, -.7, 0], [2.9, -3.7, 0], 2.3, 1.35), cone([-1.4, -.8, 0], [1.2, -3.9, 0], 1.75, .9), ell([-2.35, 2.3, 0], [1.75, 1.7, 1.7]), ell([2.05, 2.55, 0], [1.8, 1.4, 1.6]), ell([-.2, .6, -.3], [2, 1.6, 1.2])), tub = (x, y, z) => min(cAo(x, y, z), cVC(x, y, z)) - .26;
add('c_coupe', (x, y, z) => smax(smax(smin(hors(x, y, z), tub(x, y, z), .25), -cuv(x, y, z), .1), z - .0, .06), [-4.7, -5.6, -2.7], [4.7, 7.4, .3], .125, (x, y, z) => {
  const g = min(cLV(x, y, z), cM(x, y, z), cLA(x, y, z), cAo(x, y, z)), d = min(cRV(x, y, z), cT(x, y, z), cRA(x, y, z), cVC(x, y, z)), c = min(g, d);
  if (z > -.1 && c > .07) return tub(x, y, z) < .05 && hors(x, y, z) > -.25 ? [226, 178, 160] : [206, 112, 98]; return c < .1 ? (g < d ? [170, 34, 38] : [66, 88, 156]) : [168, 52, 50]; });
// Coronaires posées sur la surface
const ext = (x, y, z) => min(VG(x, y, z), VD(x, y, z)), poser = P => P.map(p => { let q = [...p]; for (let n = 0; n < 40; n++) { const d = ext(...q) - .05, e = .01, g = [0, 1, 2].map(i => { const a = [...q], b = [...q]; a[i] += e; b[i] -= e; return ext(...a) - ext(...b); }), l = hypot(...g) || 1; q = q.map((v, i) => v - g[i] / l * d); } return q.map(v => +v.toFixed(3)); });
const fin = P => { const r = []; for (let i = 0; i < P.length - 1; i++) for (let t = 0; t < 6; t++) r.push(P[i].map((v, k) => v + (P[i + 1][k] - v) * t / 6)); r.push(P.at(-1)); return poser(r); };
out.coronaires = [[fin([[2.2, 1.6, 1.6], [2.4, .2, 2.2], [2.7, -1.4, 2.4], [3.2, -3, 2.4], [3.8, -4.6, 1.6]]), .15], [fin([[2.45, -.1, 2.2], [3.5, -1, 1.4], [4.1, -2.2, .8]]), .09], [fin([[2.65, -1.4, 2.4], [1.9, -2.4, 3], [1.6, -3.4, 3]]), .08], [fin([[-1.2, 1.4, 2.6], [-2.6, .2, 2], [-3, -1.4, 1.6], [-1.8, -2.9, 1.2], [.2, -4, .8]]), .15], [fin([[-2.95, -1.2, 1.7], [-1.6, -1.9, 3], [.2, -2.6, 3.2]]), .08]];
fs.writeFileSync(path.join(dir, 'modeles.gen.js'), 'export default ' + JSON.stringify(out)); console.log(Math.round(fs.statSync(path.join(dir, 'modeles.gen.js')).size / 1024) + ' Ko');
