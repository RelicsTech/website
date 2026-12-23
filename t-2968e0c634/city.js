// The city inside a PC: the motherboard is the ground, every part is a building.
import * as T from './three.module.min.js';

const C = { sky: 0xff9d86, board: 0x0c4f55, block: 0x0f646a, road: 0xf7d9c9, white: 0xfff4ec, coral: 0xff7f66, teal: 0x2cb3a8, sun: 0xffc94d, ink: 0x0a2a35, plum: 0x5b2f5e };
const mats = {}; const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshLambertMaterial({ color: c, ...o });
const scene = new T.Scene(); const sky = scene.background = new T.Color(C.sky); const fog = scene.fog = new T.Fog(C.sky, 70, 175); fog.color = sky;
const spin = [];   // { w: blades, of: part }

function box(w, h, d, x, y, z, c, parent = scene) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function drum(r, h, x, y, z, c, parent = scene, seg = 24) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), mat(c)); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const many = (list, geo, c, lit) => {   // list of [x, y, z, sx, sy, sz]
  const m = new T.InstancedMesh(geo, lit ? new T.MeshBasicMaterial({ color: c }) : mat(c), list.length), o = new T.Object3D();
  list.forEach(([x, y, z, a, b, d], i) => { o.position.set(x, y, z); o.scale.set(a, b, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = !lit; m.receiveShadow = !lit; scene.add(m); return m;
};
const cube = new T.BoxGeometry(1, 1, 1);

// ----- light -----
const hemi = new T.HemisphereLight(0xffe3d6, 0x1c6a70, 1.55); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0d8, 2.5); sun.position.set(-46, 58, 34); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 60, bottom: -60, near: 10, far: 180 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; scene.add(sun);

// ----- ground: the board with its copper roads -----
box(112, 2, 92, 0, -2, 0, C.board);

const roads = [], posts = [];
const road = (...p) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, d] = p[i + 1], n = Math.hypot(c - a, d - b); roads.push([a, b, c, d, n]); } };
for (let i = 0; i < 6; i++) road([-14 - i * 1.5, 45], [-14 - i * 1.5, 24 + i * 1.5], [-22 - i * 1.5, 16 + i * 1.5], [-55, 16 + i * 1.5]);
for (let i = 0; i < 7; i++) road([14 + i * 1.3, -8 + i * .4], [24 + i * 1.3, -8 + i * .4]);
for (let i = 0; i < 5; i++) road([-8 + i * 1.5, 6], [-8 + i * 1.5, 14 - i], [6 + i * 1.5, 14 - i + 0], [14 + i * 1.5, 22 - i], [54, 22 - i]);
const strip = new T.InstancedMesh(cube, mat(C.road), roads.length), o = new T.Object3D();
roads.forEach(([a, b, c, d, n], i) => { o.position.set((a + c) / 2, .06, (b + d) / 2); o.rotation.set(0, -Math.atan2(d - b, c - a), 0); o.scale.set(n + .5, .12, .5); o.updateMatrix(); strip.setMatrixAt(i, o.matrix); }); strip.receiveShadow = true; scene.add(strip);

// ----- processor: the cooler is the tower in the middle -----
box(24, .8, 24, 0, 0, -8, C.block); box(17, 1, 17, 0, .8, -8, C.white);
const fins = []; for (let i = 0; i < 17; i++) fins.push([0, 6.6 + i * 1.02, -8, 14, .42, 8.4]); const hot = many(fins, cube, C.white); hot.material = hot.material.clone();
for (const x of [-4.6, -1.6, 1.6, 4.6]) for (const z of [-10, -6]) drum(.5, 23, x, 1.6, z, C.coral, scene, 12);
box(14.6, .9, 9, 0, 23.6, -8, C.coral);
function fan(r, x, y, z, rx, ry, frame, blade, of, parent = scene) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); parent.add(g);
  const ring = new T.Mesh(new T.TorusGeometry(r, r * .085, 8, 40), mat(frame)); ring.castShadow = true; g.add(ring);
  const s = new T.Shape(); s.moveTo(r * .16, -r * .1); s.quadraticCurveTo(r * .6, -r * .42, r * .92, -r * .16); s.lineTo(r * .9, r * .2); s.quadraticCurveTo(r * .5, r * .02, r * .16, r * .16);
  const one = new T.ExtrudeGeometry(s, { depth: r * .05, bevelEnabled: false }).rotateX(.25), pos = [], nor = [];
  for (let i = 0; i < 9; i++) { const b = one.clone().rotateZ(i / 9 * Math.PI * 2); pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); }
  const all = new T.BufferGeometry(); all.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  const w = new T.Mesh(all, mat(blade, { side: T.DoubleSide })); g.add(w);
  const hub = new T.Mesh(new T.CylinderGeometry(r * .24, r * .24, r * .22, 24), mat(frame)); hub.rotation.x = Math.PI / 2; w.add(hub); spin.push({ w, of }); return g;
}
box(15, 16.6, 1.7, 0, 6.2, -2.6, C.teal); { const hole = new T.Mesh(new T.CircleGeometry(6.8, 44), mat(C.ink)); hole.position.set(0, 14.5, -1.72); scene.add(hole); } fan(6.8, 0, 14.5, -1.4, 0, 0, C.white, C.sun, 'cool');

// ----- memory: four apartment blocks -----
const win = [], dark = [];
[18, 21.6, 25.2, 28.8].forEach((x, i) => {
  box(2.6, 1.3, 30, x, 0, -9, C.ink); box(1.5, 11.5, 28, x, 1.3, -9, i % 2 ? C.white : C.coral); box(2.1, 2.2, 28.4, x, 12.4, -9, i % 2 ? C.teal : C.sun);
  for (let k = 0; k < 8; k++) for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) ((k * 7 + r * 5 + i * 3 + q) % 4 ? win : dark).push([x + .8, 3.6 + r * 2.1, -21.3 + k * 3.45 + q * 1.15, .1, 1.1, .75]);
});
const lit = { ram: many(win, cube, 0xffe59a, true) }; many(dark, cube, C.ink);

// ----- graphics card: the long hall with two turbines on its roof -----
const gpu = new T.Group(); scene.add(gpu);
box(58, 1.3, 3.4, -4, 0, 25.4, C.ink); box(62, 6, 15, -5, 1.6, 27, C.white, gpu); box(62.6, 1.3, 15.6, -5, 7.4, 27, C.plum, gpu); box(62.8, 1, 15.8, -5, 2.6, 27, C.coral, gpu);
for (const x of [-24.5, -5, 14.5]) { const d = new T.Mesh(new T.CircleGeometry(6.4, 44), mat(C.ink)); d.rotation.x = -Math.PI / 2; d.position.set(x, 8.76, 27); gpu.add(d); fan(6.4, x, 9.2, 27, -Math.PI / 2, 0, C.white, C.sun, 'gpu', gpu); }
const gw = []; for (let i = 0; i < 26; i++) gw.push([-34 + i * 2.35, 5.6, 34.55, 1.5, 1.5, .1]); lit.gpu = many(gw, cube, 0xffe59a, true); gpu.add(lit.gpu);

// ----- power supply: the power station -----
box(24, 13, 20, 43, 0, 33, C.plum); box(24.4, 1, 20.4, 43, 13, 33, C.white); fan(7.4, 43, 14.8, 33, -Math.PI / 2, 0, C.white, C.coral, 'power'); { const d = new T.Mesh(new T.CircleGeometry(7.4, 44), mat(C.ink)); d.rotation.x = -Math.PI / 2; d.position.set(43, 14.1, 33); scene.add(d); }
const slots = []; for (let i = 0; i < 9; i++) slots.push([34 + i * 2.2, 6.5, 22.95, 1, 7, .1]); lit.power = many(slots, cube, C.sun, true);
[C.sun, C.coral, C.teal, C.white].forEach((c, i) => { const p = new T.CatmullRomCurve3([[37 + i * 1.7, 4, 22], [38 + i * 1.7, 5, 14], [40 + i * 1.6, 13 + i, 6], [39 + i * 1.2, 9, -2 - i], [36, 2.6, -4 - i * 1.7]].map(v => new T.Vector3(...v))); const m = new T.Mesh(new T.TubeGeometry(p, 46, .62, 9), mat(c)); m.castShadow = true; scene.add(m); });
box(3.4, 4, 11, 36, 0, -6.4, C.ink);

// ----- ports: the harbour at the edge; storage, chipset, battery, capacitors -----
[[C.white, 9, 8], [C.teal, 11, 6], [C.coral, 9, 9], [C.sun, 10, 7]].reduce((z, [c, h, d]) => { box(11, h, d, -48, 0, z + d / 2, c); for (const q of h > 9 ? [.16, .56] : [.3]) box(.4, h * .26, d * .66, -53.6, h * q, z + d / 2, C.ink); return z + d + 1.2; }, -40);
const drive = new T.Group(); scene.add(drive); box(25, .7, 7, -33, .3, 5, C.ink); box(24, 1.4, 6, -33, 1, 5, C.teal, drive); [-41, -35, -29].forEach(x => box(4.6, 1, 4.6, x, 2.4, 5, C.ink, drive)); box(3, 1, 5, -23, 2.4, 5, C.sun, drive);
[[14, 2.2], [11, 2], [8, 2], [5, 1.8]].reduce((y, [s, h]) => { box(s, h, s, 43, y, -22, y ? C.white : C.coral); return y + h; }, 0);
drum(4.6, 1.6, 34, 0, -34, C.white, scene, 40); drum(3.9, .5, 34, 1.6, -34, C.sun, scene, 40);
const caps = [[-15, -20], [-15, -16.4], [-15, -12.8], [-15, -9.2], [-15, -5.6], [-10, -25], [-6, -25], [-2, -25], [2, -25], [6, -25], [10, -25], [-28, -14], [-28, -10], [12, 10], [44, 4], [48, 4], [44, 9], [50, -8], [50, -12], [-22, 41], [-17, 41], [30, 41]];
const cyl = new T.CylinderGeometry(1, 1, 1, 20); many(caps.map(([x, z], i) => [x, 1.9 + i % 3 * .4, z, 1.25, 3.8 + i % 3 * .8, 1.25]), cyl, C.teal); many(caps.map(([x, z], i) => [x, 4 + i % 3 * .8, z, 1.27, .5, 1.27]), cyl, C.white);
const ridge = []; for (let i = 0; i < 9; i++) ridge.push([-21, 3.4, -22 + i * 2.3, 6, 6.8 - i % 2 * .8, 1.2]); many(ridge, cube, C.coral); const r2 = []; for (let i = 0; i < 11; i++) r2.push([-13 + i * 2.5, 2.9, -32, 1.3, 5.8 - i % 2 * .8, 6]); many(r2, cube, C.white);
const small = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let i = 0; i < 170; i++) { const x = rnd() * 106 - 53, z = rnd() * 86 - 43; if ((Math.abs(x) < 14 && z < 6 && z > -36) || (x > 15 && x < 32 && z < 8 && z > -26) || (z > 17 && z < 37 && x < 57 && x > -38) || (x < -40 && z < 0) || (x > 34 && z < -14 && z > -30) || (x < -18 && x > -48 && z > -1 && z < 10) || (x < -22 && z < -14) || (x < -36 && z > 16) || (x > 38 && z < -28)) continue; small.push([x, .5, z, .9 + rnd() * 1.6, .5 + rnd() * 1.4, .8 + rnd()]); }
many(small.filter((_, i) => i % 3), cube, C.ink); many(small.filter((_, i) => !(i % 3)), cube, C.sun);

// ----- Wi-Fi mast on the harbour, warning lamps, building site -----
drum(.45, 17, -47, 8, -33, C.white, scene, 10); drum(1, 1, -47, 25, -33, C.coral, scene, 16);
const waves = [2.6, 4.4, 6.2].map(r => { const m = new T.Mesh(new T.TorusGeometry(r, .26, 6, 24, Math.PI * .5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.position.set(-47, 25.6, -33); m.rotation.set(0, .6, Math.PI / 4); scene.add(m); return m; });
const lamps = [0, 1, 2, 3].map(i => { drum(1.05, .7, 41 + i * 3.6, 0, -37, C.ink, scene, 18); const m = new T.Mesh(new T.SphereGeometry(.85, 18, 12), new T.MeshBasicMaterial({ color: C.block })); m.position.set(41 + i * 3.6, 1.1, -37); scene.add(m); return m; });
box(17, .5, 17, -32, 0, -29, C.road); for (const x of [-38, -32, -26]) for (const z of [-34, -26]) box(.8, 9, .8, x, .5, z, C.white);
for (const y of [4.6, 9.2]) box(13.4, .6, 9.4, -32, y, -30, C.white); box(6.4, 2.6, 4.4, -35, 9.8, -31, C.coral); box(3, 1.6, 2, -26, .5, -22.6, C.sun); box(2.4, 1.2, 2.4, -36, .5, -22.6, C.teal);
box(1.3, 27, 1.3, -23.6, .5, -36, C.sun); const crane = new T.Group(); crane.position.set(-23.6, 27.6, -36); scene.add(crane);
for (const m of [box(23, 1, 1, -7.5, 0, 0, C.sun, crane), box(3, 2.2, 2.2, 5.4, -1.2, 0, C.ink, crane), box(.16, 9, .16, -15, -9, 0, C.ink, crane), box(3.2, 1.3, 2.2, -15, -10.2, 0, C.teal, crane), box(1.6, 2.2, 1.6, 0, .6, 0, C.white, crane)]) m.castShadow = false;

// ----- the open-air screen: shows what the monitor would show -----
const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const g2 = cv.getContext('2d'); const film = new T.CanvasTexture(cv); film.colorSpace = T.SRGBColorSpace;
const stand = new T.Group(); stand.position.set(-46.5, 0, 28); stand.rotation.y = .62; scene.add(stand);
box(1.2, 5, 1.2, -5.5, 0, -.4, C.ink, stand); box(1.2, 5, 1.2, 5.5, 0, -.4, C.ink, stand); box(18.4, 12, 1, 0, 4.4, 0, C.ink, stand);
const show = new T.Mesh(new T.PlaneGeometry(17.2, 10.75), new T.MeshBasicMaterial({ map: film })); show.position.set(0, 10.4, .56); stand.add(show);
{ const c = new T.CatmullRomCurve3([[-36.4, 4.6, 24], [-39, 3.4, 23], [-41, .8, 24.5], [-43.5, .8, 26], [-45, 5, 27.4]].map(v => new T.Vector3(...v))), m = new T.Mesh(new T.TubeGeometry(c, 30, .42, 8), mat(C.sun)); m.castShadow = true; scene.add(m); }
function picture(mode, t) {
  const g = g2, W = 512, H = 320, words = (s, y, c = '#fff4ec', size = 46) => { g.fillStyle = c; g.font = `800 ${size}px Gabarito, sans-serif`; g.textAlign = 'center'; g.fillText(s, W / 2, y); };
  if (mode === 'black') { g.fillStyle = '#071a22'; g.fillRect(0, 0, W, H); words('No signal', 178, '#5f7f8a'); }
  else if (mode === 'blue') { g.fillStyle = '#2d6fd2'; g.fillRect(0, 0, W, H); words('Something broke', 140); words('Stop code: write it down', 200, '#cfe2ff', 32); }
  else {
    const j = mode === 'stutter' ? Math.floor(t * 1.4) * 60 % 512 : mode === 'slow' ? 40 : t * 26 % 512;
    g.fillStyle = '#ffd9a0'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff7f66'; g.beginPath(); g.arc(360, 118, 52, 0, 7); g.fill();
    for (const [c, y, a, v] of [['#2cb3a8', 190, 34, .4], ['#0f646a', 236, 26, 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin((x + j * v * 2) / 81.5) * a); g.lineTo(W, H); g.fill(); }
    if (mode === 'slow') { g.fillStyle = 'rgb(10 42 53 / .55)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff4ec'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.arc(W / 2, H / 2, 48, t * 1.6, t * 1.6 + 4.2); g.stroke(); }
    if (mode === 'missing') { g.fillStyle = 'rgb(10 42 53 / .6)'; g.fillRect(0, 0, W, H); words('Drive not found', 176); }
    if (mode === 'offline') { g.fillStyle = 'rgb(10 42 53 / .6)'; g.fillRect(0, 0, W, H); words('No internet', 176); }
  }
  film.needsUpdate = true;
}

// ----- steam over a hot cooler -----
const puffs = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(1, 12, 9), new T.MeshLambertMaterial({ color: 0xfff4ec, transparent: true, opacity: 0 })); m.userData.p = i / 9; scene.add(m); return m; });

// ----- traffic: small lights travelling along the copper -----
const lanes = roads.filter(r => r[4] > 8), cars = Array.from({ length: 46 }, (_, i) => ({ r: lanes[i * 5 % lanes.length], p: rnd(), v: .04 + rnd() * .07 }));
const carMesh = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: 0xffffff }), cars.length); scene.add(carMesh);
const tint = [new T.Color(0xffffff), new T.Color(C.sun), new T.Color(C.coral)]; cars.forEach((_, i) => carMesh.setColorAt(i, tint[i % 3]));

// ----- faults: what the city looks like while something is broken -----
const FINE = { light: 1, ram: 1, gpu: 1, cool: 1, coolFan: 1, gpuFan: 1, powerFan: 1, cars: 1, lift: 0, heat: 0, shake: 0, ghost: 0, wifi: 1, build: 0, screen: 'ok' };
const FAULTS = {
  power: { light: 0, ram: 0, gpu: 0, coolFan: 0, gpuFan: 0, powerFan: 0, cars: 0, wifi: 0, screen: 'black' },
  black: { ram: 0, screen: 'black', lamp: 1 }, restart: { pulse: true }, blue: { screen: 'blue', ram: 0 }, games: { stutter: true, screen: 'stutter' }, slow: { cars: .12, screen: 'slow' },
  gpu: { lift: 6, gpu: 0, gpuFan: 0, screen: 'black' }, hot: { heat: 1, coolFan: .22 }, loud: { coolFan: 4.2, gpuFan: 4.2, powerFan: 4.2, shake: 1 }, drive: { ghost: 1, screen: 'missing' }, wifi: { wifi: 0, screen: 'offline' }, build: { build: 1 },
};
const now = { ...FINE }; let goal = FINE, party = 0;
export function fault(name) { goal = { ...FINE, ...FAULTS[name] }; }
export function celebrate() { goal = FINE; party = 1; }

// ----- places the camera can look at: centre, half size, direction -----
const SPOT = {
  all: [-1, 6, 3, 60, 37, 35], power: [43, 8, 32, 19, 38, 27], cable: [38, 6, 6, 17, 62, 30], ram: [23, 7, -9, 20, 58, 23], gpu: [-5, 5, 27, 34, 24, 34], port: [-41, 7, 26, 15, 18, 20], screen: [-46.5, 9.5, 28, 13, 34, 10],
  cool: [0, 13.5, -7, 18, 26, 15], battery: [36, 1, -34, 10, 96, 44], leds: [45, 1, -36, 11, 70, 36], drive: [-33, 2, 5, 16, 16, 42], ports: [-50, 12, -21, 21, -58, 15], site: [-31, 13, -29, 20, 36, 20], fans: [2, 9, 9, 40, 34, 34],
};
export const PARTS = { cool: ['Processor and cooler', [0, 25.5, -8]], ram: ['Memory', [23.4, 15.4, -4]], gpu: ['Graphics card', [9, 10.6, 27]], power: ['Power supply', [43, 16, 33]], drive: ['Storage', [-33, 4.4, 5]], ports: ['Ports and Wi-Fi', [-47, 27, -33]], screen: ['Monitor', [-46.5, 17.4, 28]], site: ['New build', [-31, 29, -34]] };
const hits = Object.entries({ cool: [[17, 25, 18], [0, 12.5, -8]], ram: [[15, 15, 31], [23.4, 7.5, -9]], gpu: [[64, 9, 17], [-5, 4.5, 27]], power: [[25, 16, 21], [43, 8, 33]], drive: [[26, 5, 8], [-33, 2.5, 5]], ports: [[12, 27, 38], [-48, 13, -22]], screen: [[17, 17, 9], [-46.5, 8.5, 28]], site: [[19, 28, 19], [-31, 14, -29]] }).map(([id, [s, p]]) => { const m = new T.Mesh(new T.BoxGeometry(...s)); m.position.set(...p); m.updateMatrixWorld(); m.userData.id = id; return m; });

// ----- camera -----
const FOV = 30, TAN = Math.tan(FOV * Math.PI / 360), cam = new T.PerspectiveCamera(FOV, 1, 1, 900);
let W = 1, H = 1, free = { x: 0, y: 0, w: 1, h: 1 }, view = null, from = null, to = null, k = 1, span = 1, drag = [0, 0], pull = [0, 0], still = false, renderer, onDraw = () => {};
const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, lerp = (a, b, x) => a + (b - a) * x;
const target = (spot, turn = 0) => { const [x, y, z, r, yaw, pitch] = SPOT[spot]; return { x, y, z, r, yaw: yaw + turn, pitch, fx: free.x + free.w / 2, fy: free.y + free.h / 2, fw: free.w, fh: free.h }; };
export function fly(spot, turn) {
  const next = target(spot, turn); drag = [0, 0];
  if (!view || still) { view = next; k = 1; return; }
  from = { ...view }; to = next; k = 0; span = 1.1 + Math.min(1.3, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) / 60);
}
export function room(rect) { free = rect; }
export const flying = () => k < 1;
function aim(t) {
  const v = view, a = (v.yaw + pull[0] + (still ? 0 : Math.sin(t * .22) * 1.6)) * Math.PI / 180, b = Math.min(1.35, Math.max(.06, (v.pitch + pull[1]) * Math.PI / 180));
  const dist = Math.max(v.r * H / v.fw, .7 * v.r * H / v.fh) / TAN + (v.up || 0);
  cam.position.set(v.x + Math.sin(a) * Math.cos(b) * dist, v.y + Math.sin(b) * dist, v.z + Math.cos(a) * Math.cos(b) * dist); cam.lookAt(v.x, v.y, v.z);
  cam.setViewOffset(W, H, W / 2 - v.fx, H / 2 - v.fy, W, H); fog.near = Math.max(38, dist - 42); fog.far = dist + 95;
}

// ----- one frame -----
const DAY = new T.Color(C.sky), DUSK = new T.Color(0x46304f), warm = new T.Color(0xffe59a), off = new T.Color(0x173a45), cold = new T.Color(C.white), red = new T.Color(0xff4a2e), c1 = new T.Color(); let clock = 0, carT = 0, last = '', lastPic = 0;
function step(dt) {
  clock += dt; const f = Math.min(1, dt * 3.2), t = clock;
  if (k < 1) { k = Math.min(1, k + dt / span); const e = ease(k); for (const n in to) view[n] = lerp(from[n], to[n], e); view.up = Math.sin(e * Math.PI) * 16 * Math.min(1, Math.hypot(to.x - from.x, to.z - from.z) / 40); }
  pull = pull.map((p, i) => lerp(p, drag[i], Math.min(1, dt * 9)));
  const pulse = goal.pulse && !still ? (t % 5 > 4.1 ? 0 : 1) : null;   // restarts: a slow blackout every five seconds, never a flicker
  for (const n in FINE) if (n !== 'screen') { const g = pulse === 0 && ['light', 'ram', 'gpu', 'coolFan', 'gpuFan', 'powerFan', 'cars'].includes(n) ? (n === 'light' ? .35 : 0) : goal[n]; now[n] = still ? g : lerp(now[n], g, f); }
  party = Math.max(0, party - dt / 2.6);
  sky.copy(DUSK).lerp(DAY, now.light); hemi.intensity = lerp(.75, 1.55, now.light); sun.intensity = lerp(.55, 2.5, now.light);
  lit.ram.material.color.copy(off).lerp(warm, now.ram); lit.gpu.material.color.copy(off).lerp(warm, now.gpu); lit.power.material.color.copy(off).lerp(c1.set(C.sun), now.light);
  if (!still) for (const { w, of } of spin) { let v = now[of === 'cool' ? 'coolFan' : of + 'Fan'] * 2.3 + party * 7; if (goal.stutter && of === 'gpu') v *= t * 1.4 % 1 < .45 ? 1.6 : 0; w.rotation.z += v * dt; }
  gpu.position.set(0, now.lift, 0); gpu.rotation.z = now.lift * .012; const tremble = now.shake * (still ? 0 : .07); gpu.position.x = Math.sin(t * 61) * tremble; drive.position.y = now.ghost * -.1; drive.scale.setScalar(1); drive.visible = now.ghost < .5 || t * .8 % 1 < .5 && !still;
  hot.material.color.copy(cold).lerp(red, now.heat * .85);
  puffs.forEach(m => { const p = (m.userData.p + t * .16) % 1; m.position.set(Math.sin(m.userData.p * 40) * 5, 25 + p * 13, -8 + Math.cos(m.userData.p * 31) * 3); m.scale.setScalar(.8 + p * 2.6); m.material.opacity = now.heat * (1 - p) * .75; m.visible = now.heat > .03; });
  waves.forEach((m, i) => { m.material.opacity = Math.max(0, i ? now.wifi * (still ? .9 : .35 + .65 * Math.max(0, Math.sin(t * 2.4 - i * .9))) : .9); });
  lamps.forEach((m, i) => m.material.color.set(goal.lamp === i ? C.sun : C.block)); crane.rotation.y = still ? .5 : Math.sin(t * .28) * (.35 + now.build * .5) + .5;
  const jam = goal.stutter && t * .7 % 1 > .4 ? 0 : 1; carT += dt * now.cars * jam * (1 + party * 4);
  cars.forEach(({ r: [a, b, c, d], p, v }, i) => { const q = (p + carT * v) % 1; o.position.set(a + (c - a) * q, .6, b + (d - b) * q); o.rotation.set(0, -Math.atan2(d - b, c - a), 0); o.scale.set(1.5, .75, .8); o.updateMatrix(); carMesh.setMatrixAt(i, o.matrix); }); carMesh.instanceMatrix.needsUpdate = true;
  const mode = pulse === 0 ? 'black' : goal.screen; if (mode !== last || (t - lastPic > .12 && !still && !['black', 'blue', 'missing', 'offline'].includes(mode))) { picture(mode, t); last = mode; lastPic = t; }
  aim(t);
}

/** Starts drawing on the canvas. Returns false when the browser has no WebGL. */
export function start(canvas, { calm, draw }) {
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return false; }
  onDraw = draw; still = calm; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  let ratio = Math.min(devicePixelRatio, 2), prev = 0, slow = 0, count = 0, lift = 0;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; cam.aspect = W / H; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); };
  const loop = ms => {
    requestAnimationFrame(loop); if (document.hidden || !view) { prev = 0; return; }
    const gap = prev ? ms - prev : 33; if (gap < 30 && k === 1 && !drag[2] && !party && Math.abs(pull[0] - drag[0]) < .05) return;   // calm moments: 30 pictures a second are enough
    prev = ms; step(Math.min(gap, 100) / 1000);
    if (Math.abs(now.lift - lift) > .02) { lift = now.lift; renderer.shadowMap.needsUpdate = true; }
    renderer.render(scene, cam); onDraw();
    if (k < 1) { slow += gap; if (++count === 24) { if (slow / 24 > 26 && ratio > 1) { ratio = Math.max(1, ratio - .35); size(); } slow = count = 0; } }   // weaker devices: fewer pixels, same movement
  };
  size(); requestAnimationFrame(loop); return { resize: size };
}
const ray = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3();
export function hit(x, y) { v2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(v2, cam); return ray.intersectObjects(hits)[0]?.object.userData.id; }
export function place(id) { v3.set(...PARTS[id][1]).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z < 1]; }
export function look(dx, dy, held) { drag = [Math.max(-70, Math.min(70, drag[0] - dx)), Math.max(-22, Math.min(40, drag[1] + dy)), held]; }
