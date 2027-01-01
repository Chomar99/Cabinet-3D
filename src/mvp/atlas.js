// Corps de verre et pièces d'une spécialité. Même contrat que createCorps : attach, view, setState, select, couleur, frame
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import M from './modeles.gen.js';
import A from './autres.gen.js';
import { PIECES } from './anatomie.js';
const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), V = (...p) => new THREE.Vector3(...p), cache = {};
const geo = k => cache[k] ||= (() => { const o = A[k] || M[k], g = new THREE.BufferGeometry(), q = new Int16Array(bin(o.p).buffer), p = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p[i] = q[i] / 32767 * o.m; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin(o.i).buffer), 1)); g.computeVertexNormals(); return g; })();
function pastille(txt, col) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.beginPath(); x.arc(48, 48, 40, 0, 7); x.fillStyle = col; x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.font = '700 44px "Segoe UI",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 48, 51);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 20; return s;
}
// pieces : ids à toucher ; decor : ids montrés en transparence ; clair : { id: opacité } ; vues : { cle: { c: centre, h, l: taille à montrer, a: angle en degrés, cache: [ids] } }
export function createAtlas({ pieces, decor = [], clair = {}, vues, onPick, onHover }) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }), el = R.domElement; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.toneMapping = THREE.ACESFilmicToneMapping; el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
  const Sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .02, 30); Sc.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; Sc.environmentIntensity = .5;
  for (const [c, f, ...p] of [['#fff1e0', 2, 12, 16, 18], ['#cfe0ff', .9, -16, 2, 6], ['#ffffff', 1.5, -4, 8, -16]]) { const l = new THREE.DirectionalLight(c, f); l.position.set(...p); Sc.add(l); }
  const parts = {}, touche = [];
  const monter = (id, opa, pick) => { const [, col, d] = PIECES[id], mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: .48, clearcoat: .3, clearcoatRoughness: .4, emissive: '#ff8a3a', emissiveIntensity: 0, transparent: opa < 1, opacity: opa, depthWrite: opa === 1 }), g = new THREE.Group(); if (d.miroir) g.scale.x = -1;
    const put = q => { const m = new THREE.Mesh(q, mat); m.userData.id = id; if (opa < 1) m.renderOrder = pick ? 3 : 1; g.add(m); if (pick) touche.push(m); return m; };
    for (const k of d.m || []) put(geo(k)); for (const [c, r] of d.e || []) { const m = put(new THREE.SphereGeometry(1, 28, 20)); m.position.set(...c); m.scale.set(...r); }
    for (const [pts, r] of d.t || []) { const p = pts.map(q => V(...q)); put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), pts.length * 6, r, 12)); for (const b of [p[0], p.at(-1)]) put(new THREE.SphereGeometry(r, 12, 8)).position.copy(b); }
    Sc.add(g); g.updateMatrixWorld(true); parts[id] = { g, mat, pick, opa, c: new THREE.Box3().setFromObject(g).getCenter(V()), s: new THREE.Box3().setFromObject(g).getSize(V()).length() }; };
  for (const id of decor) monter(id, .22, false); for (const id of pieces) monter(id, clair[id] ?? 1, true);
  const verre = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color('#0b6b63') } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,.05+.62*pow(f,2.4));\n#include <colorspace_fragment>\n}' });
  const peau = new THREE.Mesh(geo('corps'), verre); peau.renderOrder = 5; Sc.add(peau);
  const ctl = new OrbitControls(cam, el); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.enablePan = false; ctl.minDistance = .16; ctl.maxDistance = 6;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let vue = Object.keys(vues)[0], zone = null, fly = null, sel = null, hover = null, marks = [], host = null, W = 0, H = 0;
  function view(v, id = null) {
    vue = v; zone = id; const q = vues[v], p = id && parts[id], asp = cam.aspect || 1; for (const k in parts) parts[k].g.visible = !q.cache?.includes(k);
    const t = p ? V(...q.c).lerp(p.c, .8) : V(...q.c), h = p ? Math.max(p.s * 1.9, q.h * .42) : q.h, l = p ? h * .8 : q.l, d = Math.max(h * 1.2, l * 1.06 / asp) / (2 * Math.tan(Math.PI * 14 / 180)), a = (q.a || 0) * Math.PI / 180;
    if (!p) t.y += h * .045; fly = { p0: cam.position.clone(), t0: ctl.target.clone(), p: V(t.x + Math.sin(a) * d, t.y + d * .07, t.z + Math.cos(a) * d), t, k: still || !W ? 1 : 0 };
  }
  function setState(list) { for (const o of marks) { Sc.remove(o.s); o.s.material.map.dispose(); o.s.material.dispose(); } marks = list.filter(m => parts[m.id]).map(m => { const s = pastille(m.n, m.col); s.position.copy(parts[m.id].c); Sc.add(s); return { ...m, s }; }); }
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  function hit(e) { const r = el.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m2, cam);
    const s = ray.intersectObjects(marks.filter(o => o.s.visible).map(o => o.s), false)[0]; if (s) { const o = marks.find(q => q.s === s.object); return { id: o.id, marque: o.cle }; }
    const l = ray.intersectObjects(touche.filter(m => m.parent.visible), false), o = l.find(h => parts[h.object.userData.id].opa === 1) || l[0]; return o ? { id: o.object.userData.id } : null; }
  let down = null; el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; fly = null; }); el.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const h = hit(e); if (h) onPick(h.id, h); } down = null; });
  el.addEventListener('pointermove', e => { if (e.buttons) return; hover = hit(e)?.id || null; el.style.cursor = hover ? 'pointer' : 'grab'; onHover(hover, e); }); el.addEventListener('pointerleave', () => { hover = null; onHover(null); });
  let avant = performance.now();
  function frame() {
    const t = performance.now(), dt = Math.min(.05, (t - avant) / 1000); avant = t; if (!host || !host.offsetParent) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { const f = !W; W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); view(vue, zone); if (f) fly.k = 1; }
    if (fly) { fly.k = Math.min(1, fly.k + dt / .95); const k = 1 - (1 - fly.k) ** 3, tg = V().lerpVectors(fly.t0, fly.t, k), a = new THREE.Spherical().setFromVector3(fly.p0.clone().sub(fly.t0)), b = new THREE.Spherical().setFromVector3(fly.p.clone().sub(fly.t)); let d = b.theta - a.theta; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; cam.position.setFromSphericalCoords(a.radius + (b.radius - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + d * k).add(tg); ctl.target.copy(tg); if (fly.k >= 1) fly = null; }
    ctl.update(); for (const id in parts) { const p = parts[id], g = id === sel ? .42 : id === hover ? .22 : 0; p.mat.emissiveIntensity += (g - p.mat.emissiveIntensity) * Math.min(1, dt * 12); if (p.pick && p.opa < 1) p.mat.opacity = p.opa + (id === sel ? .35 : 0); }
    for (const o of marks) { o.s.visible = parts[o.id].g.visible; o.s.scale.setScalar(cam.position.distanceTo(o.s.position) * .029); } R.render(Sc, cam);
  }
  R.setAnimationLoop(frame);
  return { attach(h) { if (host !== h || !el.isConnected) { host = h; W = H = 0; h.appendChild(el); } }, view, setState, frame, couleur(c) { verre.uniforms.c.value.set(c); }, select(i) { sel = i; }, screen(id) { const p = parts[id].c.clone().project(cam), r = el.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; } };
}
