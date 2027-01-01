// Le patient de verre : corps transparent, organes que l'on touche. Modèles et matière repris de src/mvp/corps.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type Brut = { m: number; p: string; i: string; c?: string };
const octets = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function geometrie(o: Brut) {
  const g = new THREE.BufferGeometry(), q = new Int16Array(octets(o.p).buffer), p = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) p[i] = (q[i] / 32767) * o.m;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(o.i).buffer), 1));
  if (o.c) {
    const c = octets(o.c), f = new Float32Array(c.length), t = new THREE.Color();
    for (let i = 0; i < c.length; i += 3) { t.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace); f.set([t.r, t.g, t.b], i); }
    g.setAttribute('color', new THREE.BufferAttribute(f, 3));
  }
  g.computeVertexNormals();
  return g;
}
const COULEURS: Record<string, string> = { cerveau: '#d9a9a2', poumonD: '#dd8f8c', poumonG: '#dd8f8c', foie: '#93382f', estomac: '#dc9a76', reinD: '#8f3a3c', reinG: '#8f3a3c', intestin: '#e2a48c', vessie: '#e3bd78' };
const ZONE: Record<string, string> = { poumonD: 'poumons', poumonG: 'poumons', reinD: 'reins', reinG: 'reins' };

export type Patient = { choisir(id: string): void; detruire(): void };
type Options = { repere: HTMLElement; onChoix(id: string): void; onSurvol(id: string | null): void };

export async function creerPatient(hote: HTMLElement, { repere, onChoix, onSurvol }: Options, signal: AbortSignal): Promise<Patient> {
  const rep = await fetch('./modeles/patient.json', { signal });
  if (!rep.ok) throw new Error('modèle ' + rep.status);
  const M: Record<string, Brut> = await rep.json();
  signal.throwIfAborted();
  const fixe = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }), el = R.domElement;
  R.setPixelRatio(Math.min(2, devicePixelRatio));
  R.toneMapping = THREE.ACESFilmicToneMapping;
  hote.append(el);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.05, 30), racine = new THREE.Group();
  S.add(racine);
  const pm = new THREE.PMREMGenerator(R);
  S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  S.environmentIntensity = 0.55;
  for (const [c, f, x, y, z] of [['#fff1e0', 2.2, 12, 16, 18], ['#bff5ea', 1.2, -16, 2, 6], ['#ffffff', 2, -4, 8, -16]] as const) { const l = new THREE.DirectionalLight(c, f); l.position.set(x, y, z); S.add(l); }

  const organes: Record<string, THREE.Mesh[]> = {};
  const poser = (k: string, id: string, parent: THREE.Object3D) => {
    const o = M[k], m = new THREE.Mesh(geometrie(o), new THREE.MeshPhysicalMaterial({ color: o.c ? '#fff' : COULEURS[k], vertexColors: !!o.c, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35, emissive: '#ff6a2b', emissiveIntensity: 0 }));
    m.userData.id = id; parent.add(m); (organes[id] ||= []).push(m);
  };
  for (const k in COULEURS) poser(k, ZONE[k] ?? k, racine);
  const coeur = new THREE.Group(); coeur.scale.setScalar(0.0125); coeur.position.set(0.018, 1.285, 0.018); racine.add(coeur);
  for (const k of ['c_vg', 'c_vd', 'c_od', 'c_og', 'c_ap', 'c_vc']) poser(k, 'coeur', coeur);

  // Peau de verre, avec une ligne de lecture qui traverse le corps à l'ouverture
  const verre = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color('#a9f2e4') }, scan: { value: -1 } },
    vertexShader: 'varying vec3 n,v;varying float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;h=position.y;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float scan;varying vec3 n,v;varying float h;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float l=exp(-pow((h-scan)*38.,2.));gl_FragColor=vec4(mix(c,vec3(1.,.72,.5),l),.045+.72*pow(f,2.3)+l*.75);\n#include <colorspace_fragment>\n}',
  });
  const corps = new THREE.Mesh(geometrie(M.corps), verre); corps.renderOrder = 5; racine.add(corps);

  let sel = '', angle = 0, voulu = 0, auto = !fixe, W = 0, H = 0, visible = true, raf = 0, avant = 0, temps = 0, depart: { x: number; a: number; bouge: boolean } | null = null;
  const regard = new THREE.Vector3(0, 1.3, 0), cible = regard.clone(), boite = new THREE.Box3(), v = new THREE.Vector3(), rayon = new THREE.Raycaster(), souris = new THREE.Vector2();
  let recul = 2.5, reculVoulu = 2.5;
  const centre = (id: string, out: THREE.Vector3) => { racine.updateMatrixWorld(true); boite.makeEmpty(); organes[id].forEach(m => boite.expandByObject(m)); return boite.getCenter(out); };
  const cadrer = () => {
    const large = Math.max(1, 0.72 / (cam.aspect || 1));
    reculVoulu = 2.5 * large;
    cible.set(0, 1.27, 0);
    if (sel) { const c = centre(sel, v); cible.lerp(c, 0.45); cible.x = 0; cible.z = 0; reculVoulu = 2.05 * large; }
  };
  const sous = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    souris.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    rayon.setFromCamera(souris, cam);
    return (rayon.intersectObjects(Object.values(organes).flat(), false)[0]?.object.userData.id as string) ?? null;
  };
  el.onpointerdown = e => { depart = { x: e.clientX, a: voulu, bouge: false }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => {
    if (depart) { const d = e.clientX - depart.x; if (Math.abs(d) > 5) { depart.bouge = true; auto = false; } if (depart.bouge) { voulu = depart.a + d * 0.008; if (fixe) angle = voulu; } }
    else if (e.pointerType === 'mouse') { const id = sous(e); el.style.cursor = id ? 'pointer' : 'grab'; onSurvol(id); }
    demander();
  };
  el.onpointerup = e => { if (depart && !depart.bouge) { const id = sous(e); if (id) onChoix(id); } depart = null; };
  el.onpointercancel = () => { depart = null; };
  el.onpointerleave = () => onSurvol(null);

  function image(t: number) {
    raf = 0;
    const dt = Math.min(0.05, (t - avant) / 1000 || 0.016); avant = t; temps += dt;
    if (auto) voulu = Math.sin(temps * 0.35) * 0.45;
    const k = fixe ? 1 : 1 - Math.exp(-dt * 4);
    angle += (voulu - angle) * k; racine.rotation.y = angle;
    regard.lerp(cible, k); recul += (reculVoulu - recul) * k;
    cam.position.set(0, regard.y + 0.1, recul); cam.lookAt(regard);
    const scan = fixe ? 3 : temps < 2.6 ? (temps / 2.6) * 2 : ((temps - 2.6) % 9) / 9 * 5 - 0.1;
    verre.uniforms.scan.value = scan;
    for (const id in organes) for (const m of organes[id]) {
      const mat = m.material as THREE.MeshPhysicalMaterial, but = id === sel ? 0.38 + (fixe ? 0 : Math.sin(temps * 3.2) * 0.14) : 0;
      mat.emissiveIntensity += (but - mat.emissiveIntensity) * k;
    }
    if (!fixe) coeur.scale.setScalar(0.0125 * (1 + 0.035 * Math.pow(Math.max(0, Math.sin(temps * 6.6)), 6)));
    R.render(S, cam);
    if (sel) { centre(sel, v).project(cam); repere.style.transform = `translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px)`; }
    if (!fixe) demander();
  }
  function demander() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(image); }
  const ro = new ResizeObserver(() => { W = hote.clientWidth; H = hote.clientHeight; if (!W || !H) return; R.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); cadrer(); demander(); });
  ro.observe(hote);
  const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; demander(); }); io.observe(hote);
  document.addEventListener('visibilitychange', demander);
  return {
    choisir(id) { sel = id; cadrer(); demander(); },
    detruire() { cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', demander); S.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); S.environment?.dispose(); pm.dispose(); R.dispose(); el.remove(); },
  };
}
