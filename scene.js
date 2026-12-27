// One spreadsheet. Its cells rearrange into every project as you scroll.
import * as THREE from './three.module.min.js';

const canvas = document.getElementById('scene');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const N = 1700;
const BG = 0x0c211c, BACK = 0x17443a, PAPER = 0xe9f3ec, GREEN = 0x2f9e68, LIME = 0x8fdc9a, CORAL = 0xff7a5e, GOLD = 0xf4bf3a, BLUE = 0x4fa9dc, SEA = 0x1f6f8b, DEEP = 0x1d5546, VIOLET = 0x7f5fd0, BOX = 0xd9a566;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
// Phones have small, very dense screens: draw them close to their real resolution
const handheld = matchMedia('(pointer: coarse)').matches, dense = devicePixelRatio || 1;
renderer.setPixelRatio(Math.min(dense, handheld ? 3 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.Fog(BG, 34, 78);
const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300);

let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------- Words that can be printed on a cell ----------
await Promise.race([document.fonts.load('600 40px Figtree'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
const words = ['', 'Paid', 'Late', 'Client', 'Amount', 'Status', 'Date', '$260', '$190', '$220', '$130', '$95', 'Mar 14', 'Mar 21', 'Apr 04', 'Apr 18', 'Watercolor', 'Clay', 'Drawing', 'Printing', 'Acrylics', 'Kids', '10:00 AM', '4:00 PM', '6:30 PM', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Urgent', 'Jobs', 'Low priority', 'Fuel', 'Engine', 'Service', '=SUM(D2:D9)', '#REF!', 'OK', 'Pending', 'Sat 10', 'Total', 'Notes', 'Room 2', '12', '18', '24', '7', 'Captain Javier', 'YachtingReal', 'C-01', 'C-02', 'C-03', 'Review', 'Picking', 'Packing', 'Shipping'];
const W0 = 384, H0 = 144, COLS = 4, ROWS = 15;
const atlas = document.createElement('canvas'); atlas.width = W0 * COLS; atlas.height = H0 * ROWS;
{
  const t = atlas.getContext('2d'); t.fillStyle = '#fff'; t.textAlign = 'center'; t.textBaseline = 'middle';
  words.forEach((w, i) => { t.font = `600 ${w.length > 10 ? 51 : 75}px Figtree, sans-serif`; t.fillText(w, (i % COLS + 0.5) * W0, (Math.floor(i / COLS) + 0.5) * H0 + 4); });
}
const map = new THREE.CanvasTexture(atlas); map.anisotropy = 8;
const word = w => Math.max(0, words.indexOf(w));

// ---------- Cells ----------
const shape = new THREE.Shape([[-0.46, -0.46], [0.46, -0.46], [0.46, 0.46], [-0.46, 0.46]].map(p => new THREE.Vector2(...p)));
const cellGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.88, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.06, bevelSegments: 1 });
cellGeo.translate(0, 0, -0.44);
const cells = new THREE.InstancedMesh(cellGeo, new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 }), N);
cells.castShadow = cells.receiveShadow = true; cells.frustumCulled = false;
cells.setColorAt(0, new THREE.Color());
const labelGeo = new THREE.PlaneGeometry(1, 1);
const slot = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); labelGeo.setAttribute('slot', slot);
const ink = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); labelGeo.setAttribute('ink', ink);
const labels = new THREE.InstancedMesh(labelGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { map: { value: map }, near: { value: 34 } },
  vertexShader: `attribute float slot; attribute float ink; varying vec2 u; varying float k; varying float far;
    void main(){ u = vec2((mod(slot,${COLS}.) + uv.x)/${COLS}., 1. - (floor(slot/${COLS}.) + 1. - uv.y)/${ROWS}.); k = ink;
      vec4 v = modelViewMatrix * instanceMatrix * vec4(position,1.); far = -v.z; gl_Position = projectionMatrix * v; }`,
  fragmentShader: `uniform sampler2D map; uniform float near; varying vec2 u; varying float k; varying float far;
    void main(){ float a = texture2D(map,u).a * (1. - smoothstep(near,near+36.,far)); if(a<.02) discard; gl_FragColor = vec4(mix(vec3(.04,.17,.13), vec3(1.), k), a);
    #include <colorspace_fragment>
    }`,
}), N);
labels.frustumCulled = false; labels.renderOrder = 2;
scene.add(cells, labels);

// ---------- Formations: where every cell goes in each section ----------
const order = Array.from({ length: N }, (_, i) => i);
for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
const delay = Float32Array.from({ length: N }, rnd);
const c3 = new THREE.Color();
// add(x, y, z, width, height, depth, color, word, white text, motion)
function formation(build, flat) {
  const f = { p: new Float32Array(N * 3), s: new Float32Array(N * 3), c: new Float32Array(N * 3), w: new Float32Array(N), ink: new Float32Array(N), m: new Float32Array(N), move: [] };
  let n = 0;
  const add = (x, y, z, w, h, d, color, text = '', white = 0, m = 0) => {
    if (n >= N) return -1;
    const i = order[n++];
    f.p.set([x, y, z], i * 3); f.s.set([w, h, d], i * 3); c3.set(color).toArray(f.c, i * 3); f.w[i] = word(text); f.ink[i] = white; f.m[i] = m;
    return i;
  };
  build(add, f);
  const across = 46; // what is left becomes the empty sheet behind
  for (let k = 0; n < N; k++) {
    const x = (k % across - across / 2) * 2, y = (17 - Math.floor(k / across)) * 0.95;
    add(x, y, flat ?? -9 + Math.sin(x * 0.35) * Math.cos(y * 0.5) * 0.5, 1.92, 0.87, 0.4, BACK, '', 0, 0.3);
  }
  return f;
}
const pick = a => a[Math.floor(rnd() * a.length)];
const LEAF = ['.###..', '#####.', '######', '######', '######', '.####.']; // one leaf of the clover, pointing at the centre

const F = {
  hero: formation(add => {
    const cols = ['', 'Client', 'Date', 'Amount', 'Status', 'Notes'], body = [['Client', 'Kids', 'Clay', 'Acrylics', 'Watercolor'], ['Mar 14', 'Mar 21', 'Apr 04', 'Apr 18'], ['$260', '$190', '$220', '$130', '$95'], ['Paid', 'Late', 'Pending', 'OK', 'Paid'], ['Room 2', '10:00 AM', '4:00 PM', '', '6:30 PM', '=SUM(D2:D9)', '#REF!']];
    for (let r = 0; r < 42; r++) for (let c = 0; c < 38; c++) {
      const head = r === 0, k = c % 5, t = head ? cols[k + 1] : rnd() < 0.62 ? pick(body[k]) : '';
      const hot = t === 'Late' || t === '#REF!', good = t === 'Paid' || t === 'OK';
      const color = head ? GREEN : hot ? CORAL : good ? LIME : t === 'Pending' ? GOLD : rnd() < 0.16 ? 0xc6e2d2 : PAPER;
      const up = Math.max(0, Math.sin(c * 0.5 + 1) * Math.cos(r * 0.33) - 0.35) * 2.2;
      add((c - 13) * 2, (12 - r) * 0.95, up + (hot ? 0.5 : 0), 1.92, 0.87, 0.5, color, t, head || hot ? 1 : 0, 1);
    }
  }),
  olas: formation((add, f) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], kinds = [['Watercolor', BLUE], ['Clay', CORAL], ['Drawing', 0x1f9c8c], ['Kids', GOLD], ['Printing', 0x8f7be0], ['Acrylics', CORAL]];
    const at = { 1: [0], 2: [3], 4: [1], 5: [2, 0], 8: [4], 10: [3, 5], 12: [0], 13: [1], 16: [2], 17: [3], 19: [4, 1], 23: [5], 24: [3], 26: [0], 29: [2], 32: [1], 33: [4] };
    days.forEach((d, c) => add((c - 3) * 1.62, 4.1, 0, 1.54, 0.62, 0.4, GREEN, d, 1));
    for (let i = 0; i < 35; i++) {
      const x = (i % 7 - 3) * 1.62, y = 2.85 - Math.floor(i / 7) * 1.62;
      add(x, y, 0, 1.54, 1.54, 0.35, i % 7 > 4 ? 0xd3e8db : PAPER);
      (at[i] || []).forEach((k, j) => add(x, y + 0.3 - j * 0.62, 0.38, 1.4, 0.52, 0.34, kinds[k][1], kinds[k][0], k === 3 ? 0 : 1, 0.12));
    }
    const i = add(1.62, -0.1, 2.4, 1.9, 0.72, 0.4, CORAL, 'Clay', 1); // the workshop being published
    f.move.push([i, t => { const u = (Math.sin(t * 0.9) + 1) / 2; return [0, u * 0.5, u * 1.1 - 0.6]; }]);
  }),
  loans: formation(add => {
    ['Client', 'Date', 'Amount', 'Status'].forEach((h, c) => add(-3.4 + c * 2.25, 5.3, -2, 2.15, 0.72, 0.4, GREEN, h, 1));
    for (let r = 0; r < 7; r++) { const late = r === 2 || r === 5; [[pick(['C-01', 'C-02', 'C-03']), PAPER], [pick(['Mar 14', 'Mar 21', 'Apr 04', 'Apr 18']), PAPER], [pick(['$260', '$190', '$220', '$130']), PAPER], [late ? 'Late' : 'Paid', late ? CORAL : LIME]].forEach(([t, k], c) => add(-3.4 + c * 2.25, 4.48 - r * 0.8, -2 + (late ? 0.35 : 0), 2.15, 0.72, 0.4, k, t, late && c === 3 ? 1 : 0)); }
    [3, 2, 4, 3, 5, 4, 6, 7, 5, 8, 7, 9].forEach((h, c) => { for (let y = 0; y < h; y++) add(-4.7 + c * 0.86, -4.9 + y * 0.52, 1.4, 0.72, 0.46, 0.72, y === h - 1 ? LIME : c > 6 ? GOLD : 0xe0a92a, '', 0, 0.05); });
    for (let c = 0; c < 13; c++) add(-5.13 + c * 0.86, -5.35, 1.4, 0.84, 0.18, 1.6, DEEP);
  }),
  lucky: formation((add, f) => {
    const s = 0.4;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([dx, dy], q) => LEAF.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '#') add(dx * (c + 0.75) * s, 2.7 + dy * (5.75 - r) * s, 0, s * 0.94, s * 0.94, 0.75 + (c + r) % 2 * 0.12, q % 2 ? 0x38bf78 : 0x5fdd95, '', 0, 0.06);
    })));
    const piles = [['Urgent', CORAL, 3], ['Jobs', BLUE, 5], ['Low priority', 0xa9cbb9, 4]];
    piles.forEach(([t, color, n], p) => {
      const x = (p - 1) * 3.4;
      add(x, -2.6, 0.3, 2.7, 0.72, 0.6, color, t, p < 2 ? 1 : 0);
      for (let k = 0; k < n; k++) add(x + (rnd() - 0.5) * 0.2, -3.25 - k * 0.42, 0.3, 2.4, 0.34, 0.5, PAPER);
    });
    for (let k = 0; k < 21; k++) { // email travelling to the right pile
      const x = (k % 3 - 1) * 3.4, start = k / 21, i = add(0, 0, 0, 0.62, 0.4, 0.12, PAPER);
      f.move.push([i, t => { const u = (start + t * 0.11) % 1; return [x * u ** 1.4 + Math.sin(k) * 0.3 * (1 - u), 0.5 - u * 2.35, 1.1 + Math.sin(u * Math.PI) * 1.4]; }]);
    }
  }),
  moorwise: formation(add => {
    const s = 0.5, v = (x, y, z, c, t = 0) => add(x * s, y * s, z * s, s * 0.95, s * 0.95, s * 0.95, c, '', 0, 2);
    for (let x = -11; x <= 12; x++) { // a yacht, voxel by voxel, only the outside
      const half = x > 5 ? Math.max(0, 3 - Math.ceil((x - 5) * 0.45)) : 3;
      for (let y = 0; y < 4; y++) { if (x > 9 + y) continue; for (let z = -half; z <= half; z++) if (Math.abs(z) === half || (x > 5 && Math.abs(z) > 3 - Math.ceil((x - 4) * 0.45)) || y === 3 || x === -11 || x === 9 + y) v(x, y, z, y === 1 ? BLUE : PAPER); }
    }
    for (let x = -8; x <= 4; x++) for (let y = 4; y < 7; y++) for (let z = -2; z <= 2; z++) if (Math.abs(z) === 2 || x === -8 || x === 4 || y === 6) v(x, y, z, y === 5 && Math.abs(z) === 2 && x % 3 ? 0x1b4a5e : 0xd3e8db);
    for (let x = -5; x <= 1; x++) for (let z = -2; z <= 2; z++) v(x, 9, z, PAPER);
    for (const [x, z] of [[-5, -2], [-5, 2], [1, -2], [1, 2]]) for (const y of [7, 8]) v(x, y, z, 0xd3e8db);
    for (let y = 10; y < 13; y++) v(-3, y, 0, 0xd3e8db); v(-3, 13, 0, CORAL);
    for (let i = 0; i < 26 * 22; i++) add((i % 26 - 13) * 1.15, -0.25, (Math.floor(i / 26) - 12) * 1.15, 1.1, 0.5, 1.1, i % 7 === 0 ? 0x2c88a6 : SEA, '', 0, 3);
  }),
  store: formation((add, f) => {
    // the four steps of an order, a warehouse shelf, and parcels leaving on a belt
    ['Review', 'Picking', 'Packing', 'Shipping'].forEach((t, c) => add((c - 1.5) * 2.7, 5, 0.4, 2.55, 0.78, 0.45, c === 3 ? GREEN : VIOLET, t, 1));
    for (const x of [-5.5, 0, 5.5]) for (const z of [-2.1, -0.3]) for (let k = 0; k < 7; k++) add(x, 3.5 - k * 1, z, 0.22, 1, 0.22, DEEP);
    for (let r = 0; r < 3; r++) {
      const y = 1.72 - r * 2.1;
      for (let c = 0; c < 10; c++) add((c - 4.5) * 1.12, y, -1.2, 1.12, 0.18, 2.1, 0x2c7a62);
      for (let c = 0; c < 8; c++) {
        if (rnd() < 0.1) continue;
        const x = (c - 3.5) * 1.32, h = 0.8 + rnd() * 0.55, tone = pick([BOX, BOX, 0xc48f52, 0xe6bd86, PAPER]);
        add(x, y + 0.09 + h / 2, -1.05, 1.12, h, 1.5, tone);
        add(x, y + 0.09 + h / 2, -0.29, 0.2, h, 0.06, r === 1 && c % 3 === 1 ? VIOLET : 0xf0dcbf);
      }
    }
    for (let c = 0; c < 14; c++) add((c - 6.5) * 0.92, -4.35, 2.2, 0.84, 0.3, 2, c % 2 ? DEEP : 0x2c7a62);
    for (let k = 0; k < 5; k++) for (const part of [0, 1]) { // each parcel carries its label
      const i = part ? add(0, 0, 0, 1.05, 0.44, 0.06, LIME, 'OK') : add(0, 0, 0, 1.35, 1.05, 1.3, BOX);
      f.move.push([i, t => { const u = (k / 5 + t * 0.045) % 1; return [-5.9 + u * 11.8, -3.65, part ? 2.89 : 2.2]; }]);
    }
  }),
  boats: formation(add => {
    const site = (ox, oy, oz, name, sky, accent) => {
      add(ox, oy, oz, 7.4, 5, 0.3, 0xdcebe2);
      add(ox, oy + 2.75, oz, 7.4, 0.5, 0.34, GREEN);
      for (let i = 0; i < 3; i++) add(ox - 3.3 + i * 0.36, oy + 2.75, oz + 0.2, 0.22, 0.22, 0.16, [CORAL, GOLD, LIME][i]);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { // picture made of cells: sky, sun, sea
        const sun = (c - 10) ** 2 + (r - 1.6) ** 2 < 2.4;
        add(ox - 3.25 + c * 0.5, oy + 2.05 - r * 0.42, oz + 0.25 + (sun ? 0.12 : 0), 0.48, 0.4, 0.2, r > 2 ? (c + r) % 3 ? SEA : 0x2c88a6 : sun ? GOLD : sky);
      }
      add(ox - 1.35, oy - 0.45, oz + 0.3, 4.2, 0.72, 0.2, 0xdcebe2, name);
      for (let c = 0; c < 3; c++) { add(ox - 2.35 + c * 2.35, oy - 1.35, oz + 0.25, 2.1, 0.85, 0.24, 0xb9d6c6); add(ox - 2.35 + c * 2.35, oy - 2.05, oz + 0.25, 2.1, 0.3, 0.24, c ? 0xb9d6c6 : accent); }
    };
    site(-1.6, 2.4, -2, 'Captain Javier', 0x9fd3e8, CORAL);
    site(1.8, -2.6, 1.4, 'YachtingReal', 0xf3a98f, BLUE);
  }),
  end: formation(add => {
    const font = { L: ['#...', '#...', '#...', '#...', '####'], E: ['####', '#...', '###.', '#...', '####'], T: ['#####', '..#..', '..#..', '..#..', '..#..'], '’': ['#', '#', '.', '.', '.'], S: ['####', '#...', '####', '...#', '####'], A: ['####', '#..#', '####', '#..#', '#..#'], K: ['#..#', '#.#.', '##..', '#.#.', '#..#'] };
    const paint = [LIME, GOLD, CORAL, BLUE];
    let used = 0;
    ['LET’S', 'TALK'].forEach((line, down) => {
      let x = -[...line].reduce((w, l) => w + font[l][0].length + 1, -1) / 2 + 0.5;
      for (const l of line) {
        const color = l === '’' ? PAPER : paint[used++ % 4];
        font[l].forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') add(x + c, 5.2 - down * 6.4 - r, 0, 0.94, 0.94, 1.5, color, '', 0, 0.35); }));
        x += font[l][0].length + 1;
      }
    });
  }, -4),
};

// ---------- Light ----------
scene.add(new THREE.HemisphereLight(0xdff5ea, 0x1a4a3b, 1.5));
const sun = new THREE.DirectionalLight(0xfff4de, 2.3);
sun.position.set(-9, 15, 18); sun.castShadow = true; sun.shadow.mapSize.setScalar(handheld ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.normalBias = 0.05;
scene.add(sun);

// ---------- Views ----------
const views = { // from, look at, size to fit (width, height)
  hero: [[-15, -13, 24], [3, 1, 0], 26, 14], olas: [[-5, 1.5, 22], [0, 0.1, 0], 12.4, 9.6], loans: [[6, 3.5, 22], [0, 0.2, 0], 12, 12], lucky: [[-4, 1, 22], [0, 0.4, 0], 10.4, 11.4],
  moorwise: [[13, 8.5, 18], [0.4, 2, 0], 14, 9.5], store: [[8, 4, 22], [0, 0.3, 0], 13, 11.6], boats: [[-9, 3, 22], [0.2, 0.2, 0], 12.6, 12], end: [[-7, -7, 24], [0, 0, 0], 25, 14],
};
const formulas = { hero: ['A1', '=HELLO("I’m Tiago")'], olas: ['B2', '=PUBLISH(planner, website)'], loans: ['C3', '=SUM(payments)'], moorwise: ['D4', '=LOOKUP(boat, everything)'], store: ['E5', '=TRACK(orders)'], boats: ['F6', '=HYPERLINK(clients)'], lucky: ['G7', '=SORT(inbox)'], about: ['H8', '=ABOUT(me)'], end: ['I9', '=REPLY(you)'] };
const stops = [...document.querySelectorAll('section[data-view]')], about = document.getElementById('about');
const aim = { pos: new THREE.Vector3(), look: new THREE.Vector3(), sx: 0, sy: 0, at: 0 }, now = { pos: new THREE.Vector3(), look: new THREE.Vector3(), sx: 0, sy: 0, at: 0 };
let W = 1, H = 1, phone = false, frames = [], shown = '';
const pointer = { x: 0, y: 0 };
const isWide = v => v === 'hero' || v === 'end';
// On a phone the closing words fit between the buttons and the menu, whatever the height of the screen
function between() {
  const last = stops.at(-1), low = innerHeight - (last.getBoundingClientRect().bottom - last.querySelector('.actions').getBoundingClientRect().bottom);
  const top = low + 14, bottom = Math.max(top + 90, document.querySelector('nav').getBoundingClientRect().top - 14);
  return { size: (bottom - top) / H, middle: (top + bottom) / 2 / H };
}
function frame(name) {
  const [p, l, w, h] = views[name], wide = isWide(name);
  const beside = !phone && name === 'end', gap = phone && name === 'end' ? between() : null, free = phone || wide && !beside ? 1 : 1 - Math.min(0.5, 510 / W), freeH = gap ? gap.size : phone ? (wide ? 0.5 : 0.42) : wide && !beside ? 0.62 : 0.8;
  const tan = Math.tan(camera.fov * Math.PI / 360), ww = phone && name === 'hero' ? 13 : w;
  const dist = Math.max(ww / (2 * tan * (W / H) * free), h / (2 * tan * freeH));
  const look = new THREE.Vector3(...l), pos = new THREE.Vector3(...p).sub(look).setLength(dist).add(look);
  return { name, pos, look, sx: phone ? 0 : name === 'hero' ? 0.12 : (1 - free) / 2, sy: gap ? gap.middle - 0.5 : phone ? (wide ? 0.2 : -0.22) : beside ? 0.02 : wide ? 0.14 : 0 };
}
function measure() {
  W = innerWidth; H = canvas.clientHeight || innerHeight; phone = W <= 820;
  renderer.setSize(W, H, false); camera.aspect = W / H;
  frames = stops.map(el => { const r = el.getBoundingClientRect(); return { mid: r.top + scrollY + (phone && !isWide(el.dataset.view) ? r.height - innerHeight / 2 : r.height / 2), ...frame(el.dataset.view) }; });
}
function target() {
  const y = scrollY + innerHeight / 2;
  let i = frames.findIndex(f => f.mid > y);
  if (i < 0) i = frames.length;
  const ia = Math.max(0, i - 1), ib = Math.min(frames.length - 1, i), a = frames[ia], b = frames[ib];
  const raw = b.mid > a.mid ? (y - a.mid) / (b.mid - a.mid) : 0, u = THREE.MathUtils.smootherstep(raw, 0.2, 0.8);
  aim.pos.lerpVectors(a.pos, b.pos, u); aim.look.lerpVectors(a.look, b.look, u);
  aim.sx = a.sx + (b.sx - a.sx) * u; aim.sy = a.sy + (b.sy - a.sy) * u;
  aim.at = ia + (ib - ia) * THREE.MathUtils.clamp((raw - 0.15) / 0.7, 0, 1);
  const r = about.getBoundingClientRect(), name = r.top < innerHeight / 2 && r.bottom > innerHeight / 2 ? 'about' : (raw < 0.5 ? a : b).name;
  if (name !== shown) { shown = name; document.getElementById('cell').textContent = formulas[name][0]; document.getElementById('formula').textContent = formulas[name][1];
    const tabs = document.querySelector('nav'), tab = tabs.querySelector(`[href="#${{ hero: 'top', boats: 'websites', end: 'contact' }[name] || name}"]`);
    tabs.scrollTo({ left: tab.offsetLeft - 60, behavior: still.matches ? 'auto' : 'smooth' }); }
}

// ---------- Move the cells ----------
const M = cells.instanceMatrix.array, L = labels.instanceMatrix.array, off = new Float32Array(N * 3);
cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage); labels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const motion = (m, x, y, z, t) => m >= 3 ? [0, Math.sin(x * 0.8 + t) * Math.cos(z * 0.6 + t * 0.7) * 0.16, 0] : m === 2 ? [0, Math.sin(t * 0.8) * 0.12, 0] : [0, 0, Math.sin(x * 0.4 + y * 0.3 + t * 0.9) * 0.4 * m];
const extra = f => { const o = new Map(f.move); return o; };
for (const f of Object.values(F)) f.extra = extra(f);
let born = 0; // 0 to 1 while the sheet assembles on load
function place(t) {
  const ia = Math.min(frames.length - 1, Math.floor(now.at)), ib = Math.min(frames.length - 1, ia + 1), u = now.at - ia;
  const A = F[frames[ia].name], B = F[frames[ib].name], C = cells.instanceColor.array;
  for (let i = 0; i < N; i++) {
    let v = Math.min(1, Math.max(0, u * 1.7 - delay[i] * 0.7)); v = v * v * (3 - 2 * v);
    const j = i * 3, k = i * 16, arc = Math.sin(v * Math.PI);
    const ax = A.p[j], ay = A.p[j + 1], az = A.p[j + 2], bx = B.p[j], by = B.p[j + 1], bz = B.p[j + 2];
    const ma = A.extra.has(i) ? A.extra.get(i)(t) : motion(A.m[i], ax, ay, az, t), mb = v ? (B.extra.has(i) ? B.extra.get(i)(t) : motion(B.m[i], bx, by, bz, t)) : ma, q = 1 - v;
    const x = (ax + ma[0]) * q + (bx + mb[0]) * v, y = (ay + ma[1]) * q + (by + mb[1]) * v, z = (az + ma[2]) * q + (bz + mb[2]) * v + arc * 3 * delay[i];
    const w = A.s[j] * q + B.s[j] * v, h = A.s[j + 1] * q + B.s[j + 1] * v, d = A.s[j + 2] * q + B.s[j + 2] * v;
    M[k] = w; M[k + 5] = h; M[k + 10] = d; M[k + 12] = x; M[k + 13] = y; M[k + 14] = z; M[k + 15] = 1;
    for (let c = 0; c < 3; c++) C[j + c] = A.c[j + c] * q + B.c[j + c] * v;
    if (born < 1) { const e = Math.min(1, Math.max(0, born * 2 - delay[i])), g = (1 - e) ** 3; M[k + 14] = z - g * 18; M[k] = w * (1 - g); M[k + 5] = h * (1 - g); }
    const S = v < 0.5 ? A : B, show = S.w[i] && born * 2 - delay[i] >= 1 ? Math.max(0, 1 - arc * 1.6) : 0, size = Math.min(w * 0.94, h * 0.82 * W0 / H0) * show;
    L[k] = size; L[k + 5] = size * H0 / W0; L[k + 10] = 1; L[k + 12] = x; L[k + 13] = y; L[k + 14] = z + d * 0.5 + 0.02; L[k + 15] = 1;
    slot.array[i] = S.w[i]; ink.array[i] = S.ink[i];
  }
  cells.instanceMatrix.needsUpdate = labels.instanceMatrix.needsUpdate = cells.instanceColor.needsUpdate = slot.needsUpdate = ink.needsUpdate = true;
}
function render(k, t) {
  target();
  now.pos.lerp(aim.pos, k); now.look.lerp(aim.look, k);
  for (const p of ['sx', 'sy', 'at']) now[p] += (aim[p] - now[p]) * k;
  place(t);
  camera.position.copy(now.pos); camera.position.x += pointer.x * 1.6; camera.position.y += pointer.y;
  camera.lookAt(now.look);
  const reach = camera.position.distanceTo(now.look);
  scene.fog.near = labels.material.uniforms.near.value = reach + 8; scene.fog.far = reach + 50;
  camera.setViewOffset(W, H, -now.sx * W, -now.sy * H, W, H);
  renderer.render(scene, camera);
}
const covered = [...document.querySelectorAll('dialog.full')];
let last = 0, clock = 3, slow = 0, seen = 0, level = 0;
function tune(dt) { // only if it really stutters: first drop the shadows, then some resolution, never below sharp
  if (level > 1 || ++seen < 60) return;
  slow = Math.max(0, slow + (dt > 0.042 ? 1 : -0.5));
  if (slow < 40) return;
  slow = 0; seen = 0; level++;
  if (level === 1) sun.castShadow = false;
  else { renderer.setPixelRatio(Math.min(dense, handheld ? 2 : 1.25)); renderer.setSize(W, H, false); }
}
function tick(ms) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  const r = about.getBoundingClientRect();
  if (covered.some(d => d.open) || r.top <= 0 && r.bottom >= innerHeight) { target(); return; }
  if (!still.matches) clock += dt;
  born = Math.min(1, born + dt / 1.6);
  tune(dt);
  render(still.matches ? 1 : 1 - Math.exp(-dt * 6), clock);
}
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !still.matches) { pointer.x = e.clientX / W - 0.5; pointer.y = 0.5 - e.clientY / H; } });
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const el = document.getElementById(a.hash.slice(1));
  if (!el?.matches('.stop:not(.hero,.contact)')) return;
  e.preventDefault(); history.replaceState(null, '', a.hash); 
  const panel = el.querySelector('.panel').getBoundingClientRect(), room = document.querySelector('nav').getBoundingClientRect().top - 68;
  if (phone && panel.height > room) scrollTo({ top: panel.top + scrollY - 68 }); // a tall panel starts at its title
  else el.scrollIntoView({ block: phone ? 'end' : 'center' });
}));
let lastW = 0;
new ResizeObserver(() => { if (innerWidth !== lastW || !phone) { lastW = innerWidth; measure(); } }).observe(document.documentElement);
if (still.matches) born = 1;
addEventListener('resize', () => { if (!phone || innerWidth !== lastW) return; if (canvas.clientHeight !== H) measure(); else Object.assign(frames.at(-1), frame('end')); }); // the browser's own bar came or went
addEventListener('load', measure);
measure(); target(); render(1, clock);
canvas.classList.add('on');
requestAnimationFrame(tick);
