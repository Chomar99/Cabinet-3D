// Scène 3D commune au corps et au cœur : attach, vue, setState, select, screen
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import M from './modeles.gen.js';
const bin = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
function geo(k) {
  const o = M[k], g = new THREE.BufferGeometry(), q = new Int16Array(bin(o.p).buffer), p = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p[i] = q[i] / 32767 * o.m;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin(o.i).buffer), 1));
  if (o.c) { const c = bin(o.c), f = new Float32Array(c.length), t = new THREE.Color(); for (let i = 0; i < c.length; i += 3) { t.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace); f.set([t.r, t.g, t.b], i); } g.setAttribute('color', new THREE.BufferAttribute(f, 3)); }
  g.computeVertexNormals(); return g;
}
// Zone de la peau à partir d'un point. Gauche du patient : x > 0
export function zonePeau({ x, y, z }) {
  const c = x > 0 ? 'G' : 'D', a = Math.abs(x);
  if (y > 1.56) return z > .03 && y < 1.735 && a < .07 ? 'visage' : y < 1.6 ? 'cou' : 'tete'; if (y > 1.485 && a < .1) return 'cou';
  const bras = .15 + (1.45 - y) * .1; if (y > .7 && a > bras && y < 1.5) return (y > 1.36 ? 'epaule' : y > 1.2 ? 'bras' : y > 1.08 ? 'coude' : y > .91 ? 'avantbras' : 'main') + c;
  if (y > .86) return z < -.03 ? 'dos' : y > 1.2 ? 'poitrine' : y > .95 ? 'ventre' : 'bassin';
  return (y > .58 ? 'cuisse' : y > .43 ? 'genou' : y > .1 ? 'jambe' : 'pied') + c;
}
export const ZONES = { tete: 'Tête', visage: 'Visage', cou: 'Cou', poitrine: 'Poitrine', ventre: 'Ventre', bassin: 'Bassin', dos: 'Dos' };
for (const [k, n] of [['epaule', 'Épaule'], ['bras', 'Bras'], ['coude', 'Coude'], ['avantbras', 'Avant-bras'], ['main', 'Main'], ['cuisse', 'Cuisse'], ['genou', 'Genou'], ['jambe', 'Jambe'], ['pied', 'Pied']]) { const f = ['Épaule', 'Main', 'Cuisse', 'Jambe'].includes(n); ZONES[k + 'D'] = n + (f ? ' droite' : ' droit'); ZONES[k + 'G'] = n + ' gauche'; }
const ANC = { tete: [0, 1.79, 0], visage: [0, 1.66, .1], cou: [0, 1.53, .05], poitrine: [0, 1.36, .1], ventre: [0, 1.08, .09], bassin: [0, .92, .1], dos: [0, 1.3, -.11] };
for (const [k, p] of Object.entries({ epaule: [.2, 1.42, .04], bras: [.23, 1.28, .04], coude: [.25, 1.15, .02], avantbras: [.275, 1.03, .03], main: [.315, .83, .06], cuisse: [.1, .73, .08], genou: [.095, .51, .065], jambe: [.097, .3, .03], pied: [.105, .05, .1] })) { ANC[k + 'G'] = p; ANC[k + 'D'] = [-p[0], p[1], p[2]]; }
export const ORGANES = { cerveau: ['Cerveau', '#d9a9a2'], poumonD: ['Poumon droit', '#dd8f8c'], poumonG: ['Poumon gauche', '#dd8f8c'], coeur: ['Cœur', '#b3322f'], foie: ['Foie', '#93382f'], estomac: ['Estomac', '#dc9a76'], reinD: ['Rein droit', '#8f3a3c'], reinG: ['Rein gauche', '#8f3a3c'], intestin: ['Intestin', '#e2a48c'], vessie: ['Vessie', '#e3bd78'] };
export const COEUR = { c_vg: 'Ventricule gauche', c_vd: 'Ventricule droit', c_og: 'Oreillette gauche', c_od: 'Oreillette droite', c_aorte: 'Aorte', c_ap: 'Artère pulmonaire', c_vc: 'Veines caves', c_vp: 'Veines pulmonaires', cor: 'Artères coronaires', v_mitrale: 'Valve mitrale', v_aortique: 'Valve aortique', v_tricuspide: 'Valve tricuspide' };

// Corps d'enfant : mêmes modèles, jambes plus courtes et tête plus grande. Deux tables y -> y et y -> largeur, et le chemin inverse
const YE = [[-.1, -.062], [.9, .56], [1.5, 1.035], [1.9, 1.5]], LE = [[-.1, .84], [.85, .84], [1.2, .9], [1.46, .9], [1.58, 1.14], [1.9, 1.16]], pas = (T, v, a = 0, b = 1) => { let i = 1; while (i < T.length - 1 && v > T[i][a]) i++; const p = T[i - 1], q = T[i]; return p[b] + (v - p[a]) / (q[a] - p[a]) * (q[b] - p[b]); };
const versEnfant = v => { const l = pas(LE, v.y); return v.set(v.x * l, pas(YE, v.y), v.z * l); }, versAdulte = v => { const y = pas(YE, v.y, 1, 0), l = pas(LE, y); return v.set(v.x / l, y, v.z / l); };
const rapetisser = g => { const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { versEnfant(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };

function pastille(txt, col) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.beginPath(); x.arc(48, 48, 40, 0, 7); x.fillStyle = col; x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke();
  x.fillStyle = '#fff'; x.font = '700 44px "Segoe UI",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 48, 51); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 20; return s;
}

export function createCorps({ genre, enfant, onPick, onHover }) {
  const coeur = genre === 'coeur', R = new THREE.WebGLRenderer({ antialias: true, alpha: true }), el = R.domElement; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1;
  el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .05, 300), root = new THREE.Group(); S.add(root); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
  const u = coeur ? 1 : .1, key = new THREE.DirectionalLight('#fff1e0', 2); key.position.set(12, 16, 18); const fill = new THREE.DirectionalLight('#cfe0ff', .9); fill.position.set(-16, 2, 6); const back = new THREE.DirectionalLight('#ffffff', 1.5); back.position.set(-4, 8, -16); S.add(key, fill, back);
  const parts = {}, grp = { ext: new THREE.Group(), int: new THREE.Group() }; root.add(grp.ext, grp.int);
  const put = (g, mat, id, where) => { const m = new THREE.Mesh(g, mat); m.userData.id = id; where.add(m); (parts[id] ||= []).push(m); return m; }, phys = o => new THREE.MeshPhysicalMaterial({ roughness: .45, clearcoat: .35, clearcoatRoughness: .35, emissive: '#ff9a4a', emissiveIntensity: 0, ...o });
  let peau, verre, valves = [], teinte;
  if (coeur) {
    for (const k of ['c_vg', 'c_vd', 'c_od', 'c_og', 'c_aorte', 'c_ap', 'c_vc', 'c_vp']) put(geo(k), phys({ vertexColors: true }), k, grp.ext);
    const cm = phys({ color: '#d8352c', roughness: .35 }); for (const [p, r] of M.coronaires) put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q))), p.length * 3, r, 10), cm, 'cor', grp.ext);
    put(geo('c_coupe'), phys({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }), 'coupe', grp.int);
    for (const [id, x, y, w, a] of [['v_tricuspide', -1.86, .72, .84, .15], ['v_mitrale', 1.88, .95, .82, -.05], ['v_aortique', .28, 1.2, .56, -.25]]) { const m = phys({ color: '#f7e6c4', side: THREE.DoubleSide }), g = new THREE.Group(); g.position.set(x, y, -.12); g.rotation.z = a; grp.int.add(g); for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.x = s * w; const q = put(new THREE.SphereGeometry(1, 24, 14), m, id, h); q.scale.set(w * .56, .1, .42); q.position.x = -s * w * .52; g.add(h); valves.push([h, s, id === 'v_aortique' ? 1 : -1]); } }
    root.position.y = -1;
  } else {
    peau = phys({ color: '#d9a586', roughness: .62, clearcoat: .08, vertexColors: true, sheen: .3, sheenColor: new THREE.Color('#ffb79c') }); verre = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { c: { value: new THREE.Color('#0b6b63') }, k: { value: 1 } }, vertexColors: true, vertexShader: 'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;w=color;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec3 n,v,w;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float h=clamp((w.r-w.b)*2.2,0.,1.);gl_FragColor=vec4(mix(c,vec3(.95,.5,.15),h),(.07+.8*pow(f,2.1)+h*.3)*k);\n#include <colorspace_fragment>\n}' });
    const g = geo('corps'), p = g.attributes.position; teinte = new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3); g.setAttribute('color', teinte); g.userData.z = Array.from({ length: p.count }, (_, i) => zonePeau(V().fromBufferAttribute(p, i))); if (enfant) rapetisser(g);
    peau.userData.m = put(g, peau, 'peau', grp.ext); peau.userData.m.renderOrder = 5;
    for (const k in ORGANES) if (k !== 'coeur') put(enfant ? rapetisser(geo(k)) : geo(k), phys({ color: ORGANES[k][1], roughness: .5 }), k, grp.int);
    const h = new THREE.Group(); h.scale.setScalar(.0125); h.position.set(.018, 1.285, .018); if (enfant) versEnfant(h.position); grp.int.add(h); for (const k of ['c_vg', 'c_vd', 'c_od', 'c_og', 'c_aorte', 'c_ap', 'c_vc']) if (k !== 'c_aorte') put(geo(k), phys({ vertexColors: true }), 'coeur', h); grp.coeur = h;
    root.position.y = enfant ? -.7 : -.9;
  }
  const ctl = new OrbitControls(cam, el); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.enablePan = false; ctl.minDistance = 6 * u; ctl.maxDistance = coeur ? 60 : 6;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let vue = 'face', focus = null, fly = null, sel = null, hover = null, marks = [], host = null, W = 0, H = 0, T = 0, transp = false;
  const go = (p, t) => { fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p, t, k: still || !W ? 1 : 0 }; };
  const ancre = id => { if (ANC[id] && !coeur) return enfant ? versEnfant(V(...ANC[id])) : V(...ANC[id]); const m = parts[id]?.[0]; if (!m) return null; root.updateMatrixWorld(true); const b = new THREE.Box3(); parts[id].forEach(q => b.expandByObject(q)); const c = b.getCenter(V()); return root.worldToLocal(c); };
  function view(v, id = null, pt = null) {
    vue = v; focus = [id, pt]; transp = v === 'interieur' || v === 'coupe'; const asp = cam.aspect || 1;
    if (coeur) { grp.ext.visible = v !== 'coupe'; grp.int.visible = v === 'coupe'; }
    else { peau.userData.m.material = transp ? verre : peau; grp.int.visible = transp; }
    root.updateMatrixWorld(true); const p = pt ? V(...pt) : id && ancre(id), f = coeur ? Math.max(1, .8 / asp) : Math.max(1, .5 / asp), dos = v === 'dos';
    if (coeur) { const t = p ? root.localToWorld(p).multiplyScalar(.55) : V(0, .1, 0); return go(v === 'coupe' ? V(t.x + 3, t.y + 1.5, (p ? 22 : 31) * f) : v === 'dos' ? V(-8, 5, -30 * f) : V(t.x + 9, t.y + 4, (p ? 23 : 31) * f), t); }
    if (p) { const w = root.localToWorld(p.clone()), n = pt ? normale(p) : V(p.x * .8, .12, id === 'dos' ? -1 : 1).normalize(); return go(w.clone().addScaledVector(n, ORGANES[id] ? 1.25 * f : pt ? .85 : 1.05), ORGANES[id] ? w : w.clone().lerp(V(0, w.y, 0), .5)); }
    if (enfant) return go(transp ? V(.3, .36, 2.1 * f) : dos ? V(-.6, .1, -3.2 * f) : V(.6, .1, 3.2 * f), transp ? V(0, .3, 0) : V(0, 0, 0));
    go(transp ? V(.35, .5, 2.35 * f) : dos ? V(-.7, .15, -3.95 * f) : V(.75, .15, 3.95 * f), transp ? V(0, .42, 0) : V(0, 0, 0));
  }
  const normale = p => V(p.x - Math.sign(p.x) * (p.y > .7 && Math.abs(p.x) > .17 ? .24 : p.y < .85 ? .09 : 0), .05, p.z).normalize();
  // m : [{id, pt, n, col}]
  function setState(list) { for (const o of marks) { root.remove(o.s); o.s.material.map.dispose(); o.s.material.dispose(); if (o.d) { root.remove(o.d); o.d.geometry.dispose(); o.d.material.dispose(); } }
    marks = list.map(m => { const s = pastille(m.n, m.col), p = m.pt ? V(...m.pt) : ancre(m.id); if (!p) return null; if (m.pt) p.addScaledVector(normale(p), .016); else if (!coeur && ORGANES[m.id]) p.z += .06; else if (coeur) { p.z += 2.2; } s.position.copy(p); root.add(s); let d = null; if (m.pt) { d = new THREE.Mesh(new THREE.SphereGeometry(.0075, 18, 12), new THREE.MeshStandardMaterial({ color: m.col, roughness: .5 })); d.position.set(...m.pt); d.scale.set(1, .8, 1); root.add(d); s.position.addScaledVector(normale(p), .012); s.position.y += .022; } return { ...m, s, d }; }).filter(Boolean); }
  const peindre = () => { if (!teinte) return; const z = peau.userData.m.geometry.userData.z, a = teinte.array; for (let i = 0; i < z.length; i++) { const k = z[i] === sel ? 1 : z[i] === hover ? .45 : 0; a[i * 3] = 1 + .12 * k; a[i * 3 + 1] = 1 - .2 * k; a[i * 3 + 2] = 1 - .5 * k; } teinte.needsUpdate = true; };
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2(); let sprites = false;
  function hit(e) {
    const r = el.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam);
    const s = ray.intersectObjects(marks.map(o => o.s), false)[0]; if (s) { const o = marks.find(q => q.s === s.object); return { id: o.id, marque: o.cle }; }
    if (!coeur && transp) { const o = ray.intersectObjects(grp.int.children, true)[0]; if (o) return { id: o.object.userData.id }; }
    const h = ray.intersectObjects(coeur ? (transp ? grp.int : grp.ext).children : [peau.userData.m], true)[0]; if (!h) return null; const p = root.worldToLocal(h.point.clone());
    if (coeur) { if (h.object.userData.id !== 'coupe') return { id: h.object.userData.id }; const { x, y } = p; if (y > 3.3 && x > -1 || y > 1.4 && Math.abs(x) < .55) return { id: 'c_aorte' }; if (x < -1.9 && (y > 3.6 || y < -1.6 && x < -2.9)) return { id: 'c_vc' }; return { id: y > .9 ? x < 0 ? 'c_od' : 'c_og' : x < .15 + Math.max(0, -y) * .33 ? 'c_vd' : 'c_vg' }; }
    return { id: zonePeau(enfant ? versAdulte(p.clone()) : p), pt: p.toArray().map(v => +v.toFixed(4)) };
  }
  let down = null; el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; fly = null; });
  el.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const h = hit(e); if (h) onPick(h.id, h); } down = null; });
  el.addEventListener('pointermove', e => { if (e.buttons) return; const h = hit(e)?.id || null; if (h !== hover) { hover = h; el.style.cursor = h ? 'pointer' : 'grab'; peindre(); } onHover(h, e); }); el.addEventListener('pointerleave', () => { hover = null; peindre(); onHover(null); });
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(.05, clock.getDelta()); T += dt; if (!host || !host.offsetParent) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { const f = !W; W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); view(vue, ...(focus || [])); if (f) fly.k = 1; }
    if (fly) { fly.k = Math.min(1, fly.k + dt / .95); const k = 1 - (1 - fly.k) ** 3, tg = V().lerpVectors(fly.t0, fly.t, k), a = new THREE.Spherical().setFromVector3(fly.p0.clone().sub(fly.t0)), b = new THREE.Spherical().setFromVector3(fly.p.clone().sub(fly.t)); let d = b.theta - a.theta; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; cam.position.setFromSphericalCoords(a.radius + (b.radius - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + d * k).add(tg); ctl.target.copy(tg); if (fly.k >= 1) fly = null; }
    ctl.update(); const b = still ? 0 : (T * 1.12) % 1, pulse = Math.exp(-((b - .15) ** 2) / .004) + .5 * Math.exp(-((b - .38) ** 2) / .006), q = 1 - .03 * pulse;
    if (coeur) { grp.ext.scale.set(q, 1 - .015 * pulse, q); for (const [h, s, sens] of valves) h.rotation.z = -s * (sens > 0 ? .15 + .95 * Math.min(1, pulse) : 1.1 - .95 * Math.min(1, pulse)) * sens; } else grp.coeur.scale.setScalar(.0125 * (1 - .05 * pulse));
    for (const id in parts) for (const m of parts[id]) if (m.material.emissive && id !== 'peau') { const g = id === sel ? .38 : id === hover ? .2 : 0; m.material.emissiveIntensity += (g - m.material.emissiveIntensity) * Math.min(1, dt * 12); }
    for (const o of marks) { o.s.visible = coeur ? (transp ? !['c_ap', 'c_vp', 'cor'].includes(o.id) : !o.id.startsWith('v_')) : !!ORGANES[o.id] === transp || !ORGANES[o.id] && !transp; const pos = o.s.getWorldPosition(V()); if (o.pt && o.s.visible) o.s.visible = normale(V(...o.pt)).dot(cam.position.clone().sub(pos).normalize()) > -.1; if (o.d) o.d.visible = !transp; o.s.scale.setScalar(cam.position.distanceTo(pos) * .031); }
    R.render(S, cam);
  }
  R.setAnimationLoop(frame);
  return { attach(h) { if (host !== h || !el.isConnected) { host = h; W = H = 0; h.appendChild(el); } }, view, setState, frame, couleur(c) { verre?.uniforms.c.value.set(c); }, select(i) { sel = i; peindre(); }, screen(id) { root.updateMatrixWorld(true); const p = root.localToWorld(ancre(id)).project(cam), r = el.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; } };
}
