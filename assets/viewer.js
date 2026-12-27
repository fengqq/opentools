// Rotating 3D viewer for an Open Tools model.
// Reads a model.json (meshes in millimetres, Z up) and shows it with three.js.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

function b64(buf, Type) {
  const s = atob(buf);
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return new Type(a.buffer);
}

const HILITE = 0xf08a24;

// A plain 1.70 m (5 ft 7 in) figure for scale, built from simple shapes.
function makePerson() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xb9c1c8, roughness: 0.9 });
  const add = (geo, x, y, z, up = true) => {
    const m = new THREE.Mesh(geo, mat);
    if (up) m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    g.add(m);
  };
  add(new THREE.SphereGeometry(100, 24, 16), 0, 0, 1600, false);
  add(new THREE.CylinderGeometry(45, 50, 80, 16), 0, 0, 1460);
  add(new THREE.CapsuleGeometry(125, 400, 6, 20), 0, 0, 1150);
  for (const sx of [-1, 1]) {
    add(new THREE.CapsuleGeometry(55, 730, 6, 16), sx * 72, 0, 430);
    add(new THREE.CapsuleGeometry(38, 560, 6, 16), sx * 178, 0, 1080);
    add(new THREE.BoxGeometry(95, 55, 230), sx * 72, -55, 28);
  }
  return g;
}

export async function mountViewer(el, src, opts = {}) {
  const model = typeof src === 'string' ? await (await fetch(src)).json() : src;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.prepend(renderer.domElement);
  if (opts.render) {                       // "rendered" look: soft shadows and filmic tone
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 10, 20000);
  camera.up.set(0, 0, 1);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa4ad, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(900, -1400, 2200);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(-1200, 900, 600);
  scene.add(fill);

  const geos = {};
  for (const [id, s] of Object.entries(model.shapes)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b64(s.p, Float32Array), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(b64(s.nrm, Float32Array), 3));
    g.setIndex(new THREE.BufferAttribute(s.w === 4 ? b64(s.i, Uint32Array) : b64(s.i, Uint16Array), 1));
    geos[id] = g;
  }

  const group = new THREE.Group();
  const mats = {};
  for (const b of model.bodies) {
    const isBin = /bin/.test(b.n);
    const isCloth = /towel/.test(b.n);
    const key = b.c + (isBin ? 'b' : isCloth ? 'c' : '');
    if (!mats[key]) {
      mats[key] = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isCloth ? '#2459e6' : b.c),   // cloth: the blue of the letter I
        roughness: isCloth ? 0.95 : 0.55,
        metalness: /screw/.test(b.n) ? 0.7 : 0.0,
        transparent: isBin,
        opacity: isBin ? 0.55 : 1,
        side: THREE.DoubleSide,
        depthWrite: !isBin,
      });
    }
    if (!mats[key + '!']) {
      mats[key + '!'] = mats[key].clone();
      mats[key + '!'].color = new THREE.Color(HILITE);
      if (isBin) mats[key + '!'].opacity = 0.7;
    }
    const mesh = new THREE.Mesh(geos[b.s], mats[key]);
    mesh.name = b.n;
    mesh.userData.base = mats[key];
    mesh.userData.hi = mats[key + '!'];
    mesh.userData.m0 = new THREE.Matrix4().fromArray(b.m);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.fromArray(b.m);
    if (isBin) mesh.renderOrder = 2;
    if (opts.render) { mesh.castShadow = !isBin; mesh.receiveShadow = true; }
    if (opts.edges) {                      // CAD look: dark outline on every part
      const ln = new THREE.LineSegments(new THREE.EdgesGeometry(geos[b.s], 28), new THREE.LineBasicMaterial({ color: 0x23262a }));
      ln.raycast = () => {};
      mesh.add(ln);
    }
    group.add(mesh);
  }
  scene.add(group);

  const partsBox = new THREE.Box3().setFromObject(group);
  let person = null;
  if (opts.person) {
    person = makePerson();
    person.position.set(partsBox.max.x + 420, 0, partsBox.min.z);
    scene.add(person);
  }
  const box = partsBox.clone();
  if (person) box.expandByObject(person);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  if (opts.render) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 14;
    const d = partsBox.getSize(new THREE.Vector3()).length();
    Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 100, far: 8000 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.position.copy(partsBox.getCenter(new THREE.Vector3())); scene.add(sun.target);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(d * 1.6, 72), new THREE.ShadowMaterial({ color: 0x03211c, opacity: 0.45 }));
    fl.position.set(center.x, center.y, partsBox.min.z - 1); fl.receiveShadow = true; scene.add(fl);
  } else if (opts.room) {
    // A plain room corner drawn here for scale: floor, two walls and a standard 80 in door.
    const z0 = partsBox.min.z, WALL = 2440, L = 3000;
    const mk = (geo, color, x, y, z, rx = 0, ry = 0) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
      m.rotation.set(rx, ry, 0); m.position.set(x, y, z); scene.add(m); return m;
    };
    const yW = partsBox.max.y + 520, xW = partsBox.min.x - 900;
    mk(new THREE.PlaneGeometry(L, L), 0xcbbfae, xW + L / 2, yW - L / 2, z0 - 1);                       // floor
    mk(new THREE.PlaneGeometry(L, WALL), 0xc9d9e6, xW + L / 2, yW, z0 + WALL / 2, Math.PI / 2);          // back wall
    mk(new THREE.PlaneGeometry(WALL, L), 0xbfd1df, xW, yW - L / 2, z0 + WALL / 2, 0, Math.PI / 2);       // side wall
    mk(new THREE.BoxGeometry(L, 14, 90), 0xf3f1ea, xW + L / 2, yW - 7, z0 + 45);                         // baseboards
    mk(new THREE.BoxGeometry(14, L, 90), 0xf3f1ea, xW + 7, yW - L / 2, z0 + 45);
    const dx = partsBox.max.x + 900;
    mk(new THREE.BoxGeometry(960, 16, 2090), 0xe9e4d8, dx, yW - 8, z0 + 1045);                           // door frame
    const door = mk(new THREE.BoxGeometry(860, 26, 2030), 0xfaf8f2, dx, yW - 13, z0 + 1015);             // door, 80 in tall
    mk(new THREE.SphereGeometry(30, 16, 12), 0xb8943a, dx - 350, yW - 45, z0 + 950);                      // knob
    box.expandByObject(door);
    box.min.x = Math.min(box.min.x, partsBox.min.x - 500);
    box.getSize(size); box.getCenter(center);
  } else if (opts.dark) {
    const grid = new THREE.GridHelper(Math.max(size.x, size.y) * 5, 40, 0x4fa08f, 0x1c5f52);
    grid.rotation.x = Math.PI / 2;
    grid.position.set(center.x, center.y, box.min.z - 1);
    scene.add(grid);
  } else {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(Math.max(size.x, size.y) * 1.1, 64),
      new THREE.MeshBasicMaterial({ color: 0xcfd6dc, transparent: true, opacity: 0.55 })
    );
    floor.position.set(center.x, center.y, box.min.z - 1);
    scene.add(floor);
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(center);
  controls.enableDamping = true;
  controls.autoRotate = opts.spin !== false;
  controls.autoRotateSpeed = 1.6;
  controls.minDistance = 120;
  controls.maxDistance = size.z * 6;
  controls.maxPolarAngle = Math.PI * 0.52;

  const DIR = new THREE.Vector3(0.62, -0.72, 0.36).normalize();
  let last = null;

  // Point the camera at the named parts (or at everything) from the standard angle.
  function frame(names) {
    last = names || null;
    const bb = new THREE.Box3();
    if (names) {
      for (const m of group.children) if (names.has(m.name)) bb.expandByObject(m);
    }
    if (bb.isEmpty()) bb.copy(box);
    const c = bb.getCenter(new THREE.Vector3());
    const r = Math.max(bb.getSize(new THREE.Vector3()).length() / 2, 120);
    const aspect = Math.max(el.clientWidth / Math.max(el.clientHeight, 1), 0.2);
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const fit = Math.min(half, Math.atan(Math.tan(half) * aspect));
    const dist = (r / Math.sin(fit)) * 1.05;
    controls.target.copy(c);
    camera.position.copy(c).addScaledVector(DIR, dist);
    controls.update();
  }
  function home() { frame(last); }

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el);
  resize();
  frame(null);

  renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; });

  // Number tags that follow parts on screen (plain HTML over the canvas).
  const tagLayer = document.createElement('div');
  tagLayer.className = 'tags';
  el.appendChild(tagLayer);
  let tags = [];
  const v3 = new THREE.Vector3();
  function placeTags() {
    const w = el.clientWidth, h = el.clientHeight;
    for (const t of tags) {
      v3.copy(t.pos).project(camera);
      const on = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      t.el.style.display = on ? '' : 'none';
      if (on) t.el.style.transform = `translate(-50%,-50%) translate(${((v3.x * 0.5 + 0.5) * w).toFixed(1)}px,${((-v3.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
    }
  }

  // ---- Motion: parts flying into place, a workbench with tools, and water ----
  const ease = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  let fly = null;      // { t0, items: [{ mesh, off, delay }] }
  let benchG = null;   // workbench group, with benchG.userData.tick(seconds)
  let fxG = null;      // water effects group, with fxG.userData.tick(seconds)
  const std = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, extra || {}));
  function part(g, geo, color, x, y, z, extra) { const m = new THREE.Mesh(geo, std(color, extra)); m.position.set(x, y, z); g.add(m); return m; }
  function xcyl(r, len) { const geo = new THREE.CylinderGeometry(r, r, len, 28); geo.rotateZ(Math.PI / 2); return geo; }
  function zcyl(r1, r2, h) { const geo = new THREE.CylinderGeometry(r1, r2, h, 24); geo.rotateX(Math.PI / 2); return geo; }

  function clearFly() {
    if (fly) for (const it of fly.items) it.mesh.matrix.copy(it.mesh.userData.m0);
    fly = null;
  }
  function setFly(hi) {
    clearFly();
    const items = [], c = new THREE.Vector3(), all = new THREE.Box3();
    for (const m of group.children) if (m.visible) all.expandByObject(m);
    all.getCenter(c);
    let k = 0;
    for (const m of group.children) {
      if (!m.visible || !hi.has(m.name)) continue;
      const pc = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      const off = pc.sub(c); off.z = 0;
      if (off.length() < 1) off.set(0, 0, 0); else off.normalize().multiplyScalar(170);
      off.z = 240;
      items.push({ mesh: m, off, delay: Math.min(k++ * 0.07, 0.9) });
    }
    if (items.length) fly = { t0: performance.now(), items };
  }
  function tickFly(now) {
    const T = ((now - fly.t0) / 1000) % 4.6;       // fly in, hold, repeat
    for (const it of fly.items) {
      const e = ease((T - it.delay) / 1.1);
      it.mesh.matrix.copy(it.mesh.userData.m0);
      const el4 = it.mesh.matrix.elements;
      el4[12] += it.off.x * (1 - e); el4[13] += it.off.y * (1 - e); el4[14] += it.off.z * (1 - e);
    }
  }

  // cfg: { kind: 'mark' | 'cut' | 'drill', len, dia, bin: part name, cut: mm from the left end,
  //        marks: [[x, y]], tags: [{ x, text, color }] }, all in mm from the middle of the workpiece.
  function setBench(cfg) {
    if (benchG) { scene.remove(benchG); benchG = null; }
    group.visible = !cfg;
    if (!cfg) return;
    const g = new THREE.Group();
    let L = cfg.len || 0, W = 0, top = 0;
    const binMesh = cfg.bin && group.children.find((m) => m.name === cfg.bin);
    if (binMesh) {
      binMesh.geometry.computeBoundingBox();
      const bb = binMesh.geometry.boundingBox;
      L = bb.max.x - bb.min.x; W = bb.max.y - bb.min.y; top = bb.max.z - bb.min.z;
      const m = new THREE.Mesh(binMesh.geometry, std(0xe6ecef, { side: THREE.DoubleSide }));
      m.rotation.x = Math.PI;                      // upside down, floor facing up
      m.position.set(-(bb.max.x + bb.min.x) / 2, (bb.max.y + bb.min.y) / 2, bb.max.z);
      g.add(m);
    } else {
      const r = cfg.dia / 2; top = cfg.dia; W = cfg.dia;
      if (cfg.kind === 'cut') {
        const a = cfg.cut, b = L - a;
        part(g, xcyl(r, a), 0xf3f3ee, -L / 2 + a / 2, 0, r);
        g.userData.loose = part(g, xcyl(r, b), 0xf3f3ee, -L / 2 + a + b / 2, 0, r);
      } else part(g, xcyl(r, L), 0xf3f3ee, 0, 0, r);
    }
    part(g, new THREE.BoxGeometry(L + 320, W + 300, 24), 0x6f8580, 0, 0, -12);          // cutting mat
    part(g, new THREE.BoxGeometry(L + 400, W + 380, 30), 0xc9a36b, 0, 0, -39);          // bench top
    const dots = (cfg.marks || []).map(([x, y]) => {
      const d = part(g, zcyl(cfg.kind === 'drill' ? 3.2 : 1.4, cfg.kind === 'drill' ? 3.2 : 1.4, 1.2), 0x111111, x, y || 0, top + 0.4);
      if (cfg.kind !== 'drill') { d.scale.set(1, 9, 1); }                                 // a pen line across the pipe
      d.visible = false; return d;
    });
    const tool = new THREE.Group(); g.add(tool);
    if (cfg.kind === 'mark') {
      part(tool, zcyl(8, 8, 110), 0xf2f2f2, 0, 0, 75);
      part(tool, zcyl(8.5, 8.5, 34), 0x1c1c1e, 0, 0, 147);
      part(tool, zcyl(7, 1.2, 20), 0x1c1c1e, 0, 0, 10);
      tool.rotation.y = 0.45;
      if (!binMesh) {                                                                     // tape measure along the pipe
        const far = Math.max(...cfg.marks.map((m) => m[0])) + 70;
        part(g, new THREE.BoxGeometry(far + L / 2, 20, 1.6), 0xf6c81e, (far - L / 2) / 2, 0, top + 1);
        part(g, new THREE.BoxGeometry(74, 34, 74), 0xf6c81e, far + 30, 0, top + 38);
        part(g, xcyl(24, 36).rotateZ(Math.PI / 2), 0x1c1c1e, far + 30, 0, top + 38);
      }
    } else if (cfg.kind === 'drill') {
      part(tool, zcyl(2.6, 2.6, 62), 0xc9a227, 0, 0, 31, { metalness: 0.6 });
      part(tool, zcyl(17, 12, 46), 0x232326, 0, 0, 84);
      part(tool, zcyl(30, 30, 120), 0x2f5f9a, 0, 0, 166);
      part(tool, new THREE.BoxGeometry(46, 120, 46), 0x2f5f9a, 0, -62, 196);
      part(tool, new THREE.BoxGeometry(60, 56, 84), 0x1c1c1e, 0, -128, 190);
    } else {
      const r = cfg.dia / 2, x0 = -L / 2 + cfg.cut;
      tool.position.set(x0, 0, 0);
      part(tool, new THREE.BoxGeometry(34, 16, cfg.dia + 70), 0xd3372b, 0, r + 12, r + 20);
      part(tool, new THREE.BoxGeometry(34, cfg.dia + 30, 16), 0xd3372b, 0, 2, cfg.dia + 48);
      part(tool, zcyl(22, 22, 30), 0x1c1c1e, 0, 0, cfg.dia + 100);
      part(tool, zcyl(6, 6, 40), 0xb9bcc0, 0, 0, cfg.dia + 70);
      g.userData.blade = part(tool, new THREE.BoxGeometry(3, cfg.dia + 8, cfg.dia + 6), 0xb9bcc0, 0, 0, cfg.dia + 30, { metalness: 0.7 });
    }
    g.userData.tags = (cfg.tags || []).map((t) => ({ text: t.text, color: t.color, pos: [t.x, t.y || 0, top + (t.up || 46)] }));
    g.userData.tick = (sec) => {
      const pts = cfg.marks || [];
      if (cfg.kind === 'cut') {
        const T = sec % 3.4, r = cfg.dia / 2;
        g.userData.blade.position.z = cfg.dia + 30 - (cfg.dia + 26) * ease((T - 0.5) / 0.9) + (cfg.dia + 26) * ease((T - 1.6) / 0.5);
        g.userData.loose.position.x = -L / 2 + cfg.cut + (L - cfg.cut) / 2 + 70 * ease((T - 1.5) / 0.7);
        return;
      }
      const per = cfg.kind === 'drill' ? 1.0 : 0.75, total = pts.length * per + 1.3, T = sec % total;
      const i = Math.min(pts.length - 1, Math.floor(T / per)), u = T / per - i;
      dots.forEach((d, k) => { d.visible = k < i || (k === i && u > 0.55) || T >= pts.length * per; });
      const p = pts[i], q = pts[Math.max(0, i - 1)], m = ease(u / 0.3);
      const x = q[0] + (p[0] - q[0]) * m, y = (q[1] || 0) + ((p[1] || 0) - (q[1] || 0)) * m;
      const lift = T >= pts.length * per ? 60 : cfg.kind === 'drill'
        ? 46 - 52 * ease((u - 0.3) / 0.25) + 52 * ease((u - 0.62) / 0.25)
        : 26 - 26 * ease((u - 0.3) / 0.2) + 26 * ease((u - 0.6) / 0.2);
      tool.position.set(x, y, top + lift);
    };
    scene.add(g); benchG = g;
    const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3());
    const r = bb.getSize(new THREE.Vector3()).length() / 2;
    const aspect = Math.max(el.clientWidth / Math.max(el.clientHeight, 1), 0.2);
    const half = THREE.MathUtils.degToRad(camera.fov / 2), fit = Math.min(half, Math.atan(Math.tan(half) * aspect));
    controls.target.copy(c);
    camera.position.copy(c).addScaledVector(new THREE.Vector3(0.45, -0.75, 0.55).normalize(), (r / Math.sin(fit)) * 0.92);
    controls.update();
  }

  // kind: 'fill' (water rising in a bin) or 'drip' (drops falling from one part to another), or null.
  function setFx(kind, a, b) {
    if (fxG) { scene.remove(fxG); fxG = null; }
    const A = a && group.children.find((m) => m.name === a);
    if (!kind || !A) return;
    const g = new THREE.Group(), ba = new THREE.Box3().setFromObject(A);
    const sz = ba.getSize(new THREE.Vector3()), c = ba.getCenter(new THREE.Vector3());
    if (kind === 'fill') {
      const w = part(g, new THREE.BoxGeometry(sz.x * 0.84, sz.y * 0.8, 1), 0x3d8fd6, c.x, c.y, ba.min.z + 4, { transparent: true, opacity: 0.6 });
      g.userData.tick = (sec) => { const h = 4 + 42 * ease((sec % 5) / 3); w.scale.z = h; w.position.z = ba.min.z + 4 + h / 2; };
    } else {
      const B = group.children.find((m) => m.name === b), zb = B ? new THREE.Box3().setFromObject(B).min.z + 30 : ba.min.z - 700;
      const drops = [];
      for (let i = 0; i < 27; i++) drops.push(part(g, new THREE.SphereGeometry(5, 10, 8), 0x3d8fd6, c.x + (((i * 37) % 9) - 4) * sz.x * 0.085, c.y + ((i % 3) - 1) * 76.2, 0));
      g.userData.tick = (sec) => drops.forEach((d, i) => { const u = (sec * 0.45 + i * 0.137) % 1; d.position.z = ba.min.z - (ba.min.z - zb) * u * u; });
    }
    scene.add(g); fxG = g;
  }

  renderer.setAnimationLoop(() => {
    const now = performance.now();
    if (fly && !benchG) tickFly(now);
    if (benchG) benchG.userData.tick(now / 1000);
    if (fxG) fxG.userData.tick(now / 1000);
    controls.update();
    renderer.render(scene, camera);
    if (tags.length) placeTags();
  });

  return {
    // visible: Set of part names to draw (null = all). highlight: Set to tint (null = none).
    // Like show(), and the highlighted parts fly into place, again and again.
    play(visible, highlight) { this.show(visible, highlight); setFly(highlight || new Set()); },
    bench(cfg) { clearFly(); setBench(cfg); return benchG ? benchG.userData.tags : []; },
    fx: setFx,
    show(visible, highlight) {
      clearFly();
      for (const m of group.children) {
        m.visible = !visible || visible.has(m.name);
        m.material = highlight && highlight.has(m.name) ? m.userData.hi : m.userData.base;
      }
    },
    frame,
    // items: [{ name: part name, text, color }]. Pass [] to clear.
    labels(items) {
      tagLayer.textContent = '';
      tags = [];
      for (const it of items) {
        const m = it.pos ? null : group.children.find((c) => c.name === it.name);
        if (!m && !it.pos) continue;
        const d = document.createElement('span');
        d.className = 'tag';
        d.textContent = it.text;
        d.style.background = it.color || '#333';
        tagLayer.appendChild(d);
        tags.push({ el: d, pos: it.pos ? new THREE.Vector3(...it.pos) : new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()) });
      }
    },
    names: group.children.map((m) => m.name),
    spin(on) { controls.autoRotate = on; },
    get spinning() { return controls.autoRotate; },
    reset() { home(); },
  };
}
