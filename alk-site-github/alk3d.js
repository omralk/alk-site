/* ALK 3D sketch: a live, indicative model of the client's venue (three.js).
   Walls only show their inside face, so the room always opens towards the viewer like a doll's house. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const STYLES = {
  levant:{floor:["#8c5b3b", "#e8d7bb", "#6e4129"], pattern:"tiles", wall:"#e9dcc6", table:"#c9a96e", chair:"#3a2a1e", wood:"#5b3a22", accent:"#c07a4e", glow:"#ffcf94"},
  contemporary:{floor:["#b7b0a6", "#a39c92", "#8f887e"], pattern:"slabs", wall:"#eeeae3", table:"#f2ebdf", chair:"#1d1b19", wood:"#2b2724", accent:"#8e8473", glow:"#fff0da"},
  mediterranean:{floor:["#d8c4a2", "#c7b08b", "#b89c74"], pattern:"planks", wall:"#f6f1e7", table:"#efe6d6", chair:"#5e7f97", wood:"#9a7451", accent:"#3f6e8c", glow:"#ffe6bd"},
  deco:{floor:["#191613", "#e9e1d2", "#c9a96e"], pattern:"checker", wall:"#2f5a4c", table:"#14110f", chair:"#8a3a33", wood:"#14110e", accent:"#c9a96e", glow:"#ffd49a"}
};

function floorTexture(style){
  const s = STYLES[style], c = document.createElement("canvas"), g = c.getContext("2d"), N = 256;
  c.width = c.height = N;
  const [a, b, k] = s.floor;
  if (s.pattern === "tiles") {
    /* cement tiles with a star motif, as in old Damascus houses */
    g.fillStyle = b; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = i * 128, y = j * 128;
      g.fillStyle = a; g.beginPath(); g.moveTo(x + 64, y + 10); g.lineTo(x + 118, y + 64); g.lineTo(x + 64, y + 118); g.lineTo(x + 10, y + 64); g.fill();
      g.fillStyle = b; g.beginPath(); g.arc(x + 64, y + 64, 22, 0, 7); g.fill();
      g.fillStyle = k; g.beginPath(); g.arc(x + 64, y + 64, 10, 0, 7); g.fill();
      g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 126, 126);
    }
  } else if (s.pattern === "slabs") {
    g.fillStyle = a; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? b : k; g.globalAlpha = .15; g.fillRect(Math.random() * N, Math.random() * N, 2, 2); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(40,35,30,.45)"; g.lineWidth = 2; g.strokeRect(1, 1, N - 2, N / 2 - 2); g.strokeRect(1, N / 2 + 1, N - 2, N / 2 - 2);
  } else if (s.pattern === "planks") {
    for (let r = 0; r < 8; r++) for (let q = -1; q < 3; q++) {
      g.fillStyle = [a, b, k][(r * 7 + q * 3 + 9) % 3]; const off = r % 2 ? 64 : 0;
      g.fillRect(q * 128 + off, r * 32, 128, 32); g.strokeStyle = "rgba(60,40,20,.35)"; g.strokeRect(q * 128 + off, r * 32, 128, 32);
    }
  } else {
    /* art deco: black and ivory marble, with brass joints */
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = k; g.lineWidth = 3; g.strokeRect(0, 0, N, N); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, N); g.moveTo(0, 128); g.lineTo(N, 128); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

function label(text){
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = 256; c.height = 64;
  g.font = "400 30px Jost, 'Avenir Next', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(12,10,8,.78)"; const w = g.measureText(text).width + 34; g.fillRect(128 - w / 2, 8, w, 48);
  g.strokeStyle = "#c9a96e"; g.lineWidth = 2; g.strokeRect(128 - w / 2, 8, w, 48);
  g.fillStyle = "#f2ebdf"; g.fillText(text, 128, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthTest:false, transparent:true}));
  s.renderOrder = 10; s.scale.set(3.4, .85, 1);
  return s;
}

export function createViewer(host){
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0c0a08");
  scene.fog = new THREE.Fog("#0c0a08", 60, 140);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 400);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.maxPolarAngle = Math.PI * .47; controls.minDistance = 4; controls.maxDistance = 120;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = .45;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  const sky = new THREE.HemisphereLight("#fff2dd", "#3a2e22", 1.4); scene.add(sky);
  let rise = 0;
  const sun = new THREE.DirectionalLight("#ffe2b8", 2.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.MeshStandardMaterial({color:"#14110e", roughness:1}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.06; ground.receiveShadow = true; scene.add(ground);

  let room = new THREE.Group(); scene.add(room);
  let looks = "", fitted = "", mode = "3d", running = true, last = null;

  function dispose(o){
    o.traverse(m => {
      if (m.geometry) m.geometry.dispose();
      const mats = m.material ? [].concat(m.material) : [];
      mats.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); });
    });
  }
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color, roughness:.75, metalness:0}, o));
  function box(g, w, h, d, m, x, y, z){ const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; }
  function many(g, geo, m, list, shadow = true){
    if (!list.length) return;
    const im = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D();
    list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, p[3] || 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = shadow; im.receiveShadow = true; g.add(im);
  }

  function build(plan){
    const {L, W, H, kd} = plan, s = Object.assign({}, STYLES[plan.cfg.style]), g = new THREE.Group();
    const type = plan.cfg.type, style = plan.cfg.style, has = k => plan.cfg.services.includes(k);
    if (type === "lounge") s.wall = "#" + new THREE.Color(s.wall).lerp(new THREE.Color("#1a1220"), .62).getHexString();
    if (type === "cloud") s.wall = "#e6ebec";
    /* what hangs on a wall disappears with it when the camera goes behind */
    const side = {back:new THREE.Group(), left:new THREE.Group(), right:new THREE.Group()};
    g.add(side.back, side.left, side.right); g.userData.side = side;
    /* floor */
    const ft = floorTexture(plan.cfg.style), tile = s.pattern === "planks" ? 2.4 : s.pattern === "slabs" ? 1.6 : .9;
    ft.repeat.set(L / tile, W / tile);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(L, .12, W), [mat("#2a241e"), mat("#2a241e"), mat("#fff", {map:ft, roughness:.55}), mat("#2a241e"), mat("#2a241e"), mat("#2a241e")]);
    floor.position.y = -.06; floor.receiveShadow = true; g.add(floor);
    /* kitchen floor: pale non-slip tiles */
    const kf = new THREE.Mesh(new THREE.PlaneGeometry(L, kd), mat("#8f8a82", {roughness:.9}));
    kf.rotation.x = -Math.PI / 2; kf.position.set(0, .005, -W / 2 + kd / 2); kf.receiveShadow = true; g.add(kf);

    /* walls: inside face only, with windows on the street side */
    const wallM = mat(s.wall, {side:THREE.FrontSide, roughness:.9});
    const wall = (len, holes) => {
      const sh = new THREE.Shape([new THREE.Vector2(-len / 2, 0), new THREE.Vector2(len / 2, 0), new THREE.Vector2(len / 2, H), new THREE.Vector2(-len / 2, H)]);
      (holes || []).forEach(([x, y, w, h]) => sh.holes.push(new THREE.Path([new THREE.Vector2(x - w / 2, y), new THREE.Vector2(x - w / 2, y + h), new THREE.Vector2(x + w / 2, y + h), new THREE.Vector2(x + w / 2, y)])));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), wallM); m.receiveShadow = true; return m;
    };
    const winH = Math.min(2.4, H - .9), wins = n => Array.from({length:n}, (_, i) => [(i - (n - 1) / 2) * (L / n), .5, Math.min(2.2, L / n - .8), winH]);
    const nWin = Math.max(1, Math.floor(L / 4));
    const front = wall(L, wins(nWin)); front.position.set(0, 0, W / 2); front.rotation.y = Math.PI; g.add(front);
    const back = wall(L); back.position.set(0, 0, -W / 2); g.add(back);
    const left = wall(W); left.position.set(-L / 2, 0, 0); left.rotation.y = Math.PI / 2; g.add(left);
    const right = wall(W); right.position.set(L / 2, 0, 0); right.rotation.y = -Math.PI / 2; g.add(right);
    /* the outline of the room, drawn like an architect's line */
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L, H, W)), new THREE.LineBasicMaterial({color:"#c9a96e", transparent:true, opacity:.55}));
    edges.position.y = H / 2; g.add(edges);

    /* kitchen: cooking line on the back wall, hood, central island */
    const steel = mat("#a9a7a2", {metalness:.6, roughness:.35}), dark = mat("#26231f", {roughness:.5});
    const line = L - 1.4;
    box(g, line, .9, .8, steel, 0, 0, -W / 2 + .45);
    for (let x = -line / 2 + .6; x < line / 2 - .4; x += 1.2) box(g, .9, .02, .6, dark, x, .9, -W / 2 + .45);
    if (H > 2.9) box(side.back, line, .55, 1, steel, 0, Math.min(H - .6, 2.3), -W / 2 + .55);
    const islands = plan.seat === "none" ? Math.max(1, Math.floor((kd - 2) / 2.6)) : kd >= 3.6 ? 1 : 0;
    for (let i = 0; i < islands; i++) {
      const z = -W / 2 + 2.3 + i * 2.6;
      if (z + .5 < -W / 2 + kd - .4) box(g, Math.min(line * .7, 8), .92, 1, steel, 0, 0, z);
    }
    if (plan.cfg.kitchen === "open") {
      /* open kitchen: a pass counter in brass and stone */
      const pl = Math.min(L * .6, 9);
      box(g, pl, 1.05, .5, mat(s.wall, {roughness:.4}), 0, 0, -W / 2 + kd);
      box(g, pl + .1, .05, .6, mat("#c9a96e", {metalness:.8, roughness:.3}), 0, 1.05, -W / 2 + kd);
      /* heat lamps above the pass */
      const hl = []; for (let x = -pl / 2 + .5; x < pl / 2; x += .9) hl.push([x, 1.95, -W / 2 + kd]);
      many(g, new THREE.ConeGeometry(.13, .2, 16, 1, true), mat("#c07a4e", {metalness:.8, roughness:.3, side:THREE.DoubleSide}), hl, false);
      many(g, new THREE.SphereGeometry(.06, 10, 8), mat("#ffb066", {emissive:"#ff9a4a", emissiveIntensity:2}), hl.map(p => [p[0], p[1] - .06, p[2]]), false);
      box(g, pl, .04, .04, mat("#c9a96e", {metalness:.8, roughness:.3}), 0, 2.05, -W / 2 + kd);
    } else {
      /* closed kitchen: a partition with a door */
      const pm = mat(s.wall, {roughness:.9});
      const door = 1.4, dx = L / 2 - 2.2, a = (dx - door / 2) + L / 2, b = L / 2 - (dx + door / 2);
      box(g, a, H, .15, pm, -L / 2 + a / 2, 0, -W / 2 + kd);
      box(g, b, H, .15, pm, L / 2 - b / 2, 0, -W / 2 + kd);
      /* swing door with its round window */
      box(g, door, 2.1, .07, mat(s.accent, {roughness:.5}), dx, 0, -W / 2 + kd);
      const eye = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .1, 24).rotateX(Math.PI / 2), mat(s.glow, {emissive:s.glow, emissiveIntensity:.8})); eye.position.set(dx, 1.55, -W / 2 + kd); g.add(eye);
    }
    if (plan.seat === "none") {
      /* delivery kitchen: pick-up counter at the door */
      box(g, Math.min(4, L - 2), 1.05, .6, mat(s.wall), 0, 0, W / 2 - .9);
    }

    /* tables and chairs */
    const wood = mat(s.table, {roughness:.45, metalness:s.table === "#c9a96e" ? .5 : 0}), chairM = mat(s.chair, {roughness:.8});
    const legM = mat("#1a1714", {metalness:.4, roughness:.4});
    const tops = [], legs = [], seats = [], backs = [], shades = [];
    const sw = plan.seat;
    plan.tables.forEach(([x, z]) => {
      if (sw === "four") {
        tops.push([x, .74, z]); legs.push([x, 0, z]);
        [[0, -.62, 0], [0, .62, Math.PI], [-.62, 0, Math.PI / 2], [.62, 0, -Math.PI / 2]].forEach(([dx, dz, r]) => { seats.push([x + dx, .45, z + dz, r]); backs.push([x + dx * 1.3, .45, z + dz * 1.3, r]); });
      } else if (sw === "two") {
        tops.push([x, .74, z]); legs.push([x, 0, z]);
        [[0, -.52, 0], [0, .52, Math.PI]].forEach(([dx, dz, r]) => { seats.push([x + dx, .45, z + dz, r]); backs.push([x + dx, .45, z + dz * 1.36, r]); });
      } else if (sw === "lounge") {
        tops.push([x, .38, z]); legs.push([x, -.36, z]);
        [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]].forEach(([dx, dz, r]) => { seats.push([x + dx, .2, z + dz, r]); backs.push([x + dx * 1.3, .2, z + dz * 1.3, r]); });
      } else if (sw === "banquet") {
        tops.push([x, .74, z]); legs.push([x, 0, z]);
        for (let i = 0; i < 5; i++) { const cx = x - 1.8 + i * .9; seats.push([cx, .45, z - .62, 0]); backs.push([cx, .45, z - .8, 0]); seats.push([cx, .45, z + .62, Math.PI]); backs.push([cx, .45, z + .8, Math.PI]); }
      }
      if (H > 2.6 && sw !== "banquet") shades.push([x, H - 1.05, z]);
    });
    const topGeo = sw === "two" ? new THREE.CylinderGeometry(.36, .36, .04, 28) : sw === "lounge" ? new THREE.CylinderGeometry(.55, .55, .06, 32) : sw === "banquet" ? new THREE.BoxGeometry(4.6, .05, 1) : new THREE.BoxGeometry(.9, .05, .9);
    many(g, topGeo, wood, tops);
    many(g, sw === "banquet" ? new THREE.BoxGeometry(4.2, .74, .08) : new THREE.CylinderGeometry(.05, .2, .74, 12).translate(0, .37, 0), legM, legs.map(p => sw === "banquet" ? [p[0], .37, p[2]] : p));
    const seatGeo = sw === "lounge" ? new THREE.BoxGeometry(.8, .4, .7) : new THREE.BoxGeometry(.44, .06, .42);
    const backGeo = sw === "lounge" ? new THREE.BoxGeometry(.8, .7, .16).translate(0, .15, 0) : new THREE.BoxGeometry(.44, .5, .05).translate(0, .25, 0);
    many(g, seatGeo, chairM, seats); many(g, backGeo, chairM, backs);
    if (sw !== "lounge") many(g, new THREE.BoxGeometry(.04, .45, .04).translate(0, -.225, 0), legM, seats.map(p => [p[0], .45, p[2], p[3]]));
    /* pendant lamps over the tables */
    const glow = new THREE.MeshStandardMaterial({color:s.glow, emissive:s.glow, emissiveIntensity:1.6, roughness:.4});
    const brass = mat("#c9a96e", {metalness:.8, roughness:.3}), under = shades.map(p => [p[0], p[1] - .08, p[2]]);
    if (style === "levant") {        /* brass lanterns */
      many(g, new THREE.OctahedronGeometry(.24).scale(1, 1.5, 1), mat(s.accent, {metalness:.6, roughness:.3, emissive:"#ff9d4d", emissiveIntensity:.55, flatShading:true}), shades, false);
    } else if (style === "contemporary") { /* light bars */
      many(g, new THREE.BoxGeometry(1.4, .06, .08), glow, under, false);
    } else if (style === "mediterranean") { /* woven baskets */
      many(g, new THREE.SphereGeometry(.36, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#d9b77c", {side:THREE.DoubleSide, roughness:1}), under, false);
      many(g, new THREE.SphereGeometry(.09, 12, 8), glow, under, false);
    } else {                         /* globes in a brass ring */
      many(g, new THREE.SphereGeometry(.19, 18, 12), glow, under, false);
      many(g, new THREE.TorusGeometry(.27, .025, 8, 28).rotateX(Math.PI / 2), brass, under, false);
    }
    many(g, new THREE.CylinderGeometry(.006, .006, 1, 4).translate(0, .5, 0), legM, shades.map(p => [p[0], p[1] + .13, p[2]]), false);

    /* bar counter and stools */
    if (plan.bar) {
      const b = plan.bar, cz = b.z0 + b.len / 2;
      box(g, .7, 1.1, b.len, mat(s.wood, {roughness:.5}), b.x, 0, cz);
      box(g, .78, .05, b.len + .1, mat("#c9a96e", {metalness:.8, roughness:.3}), b.x, 1.1, cz);
      box(side.right, .4, Math.min(2.2, H - .6), b.len, mat(s.wood), L / 2 - .25, 0, cz);
      const st = []; for (let i = 0; i < plan.stools; i++) st.push([b.x - .75, 0, b.z0 + .35 + i * .65]);
      many(g, new THREE.CylinderGeometry(.2, .2, .06, 18).translate(0, .78, 0), chairM, st);
      many(g, new THREE.CylinderGeometry(.03, .14, .76, 10).translate(0, .38, 0), legM, st);
    }

    decorate({g, side, plan, s, has, tops, seats, steel, dark, wood, chairM, legM, glow, brass});

    /* terrace on the street side */
    if (plan.terrace) {
      const d = plan.terrace.depth, deck = mat("#7b5a3e", {roughness:.8});
      box(g, L, .1, d, deck, 0, -.1, W / 2 + d / 2 + .05);
      const tt = [], ts = [], para = [], pole = [];
      for (let i = 0; i < plan.terraceTables; i++) {
        const x = (i - (plan.terraceTables - 1) / 2) * (L / plan.terraceTables), z = W / 2 + d / 2 + .1;
        tt.push([x, .74, z]); pole.push([x, 0, z]);
        ts.push([x - .5, .45, z, Math.PI / 2], [x + .5, .45, z, -Math.PI / 2]);
        if (i % 2 === 0) para.push([x, 2.2, z]);
      }
      many(g, new THREE.CylinderGeometry(.33, .33, .04, 24), wood, tt);
      many(g, new THREE.BoxGeometry(.42, .06, .42), chairM, ts);
      many(g, new THREE.CylinderGeometry(.03, .03, 2.3, 8).translate(0, 1.15, 0), legM, pole);
      many(g, new THREE.ConeGeometry(1.3, .45, 8), mat("#efe6d6", {roughness:.9}), para);
    }
    /* olive trees in the corners */
    const pots = [[-L / 2 + .6, 0, W / 2 - .6], [L / 2 - .6, 0, W / 2 - .6]];
    many(g, new THREE.CylinderGeometry(.3, .24, .6, 16).translate(0, .3, 0), mat(s.accent, {roughness:.7}), pots);
    many(g, new THREE.IcosahedronGeometry(.6, 1).translate(0, 1.4, 0), mat("#5d6b45", {roughness:1, flatShading:true}), pots);

    /* dimensions */
    const lx = label(`${plan.L} m`); lx.position.set(0, .2, W / 2 + (plan.terrace ? plan.terrace.depth + .9 : .9)); g.add(lx);
    const lz = label(`${plan.W} m`); lz.position.set(L / 2 + 1.4, .2, 0); g.add(lz);
    const lh = label(`${plan.H} m`); lh.position.set(L / 2 + .2, H + .5, -W / 2); g.add(lh);
    return g;
  }

  /* everything that makes one choice look different from another: the project, the atmosphere, the services */
  function decorate({g, side, plan, s, has, tops, seats, steel, dark, wood, chairM, legM, glow, brass}){
    const {L, W, H, kd, bar} = plan, type = plan.cfg.type, style = plan.cfg.style, none = plan.seat === "none";
    const zk = -W / 2 + kd, zs = zk + .5, ze = W / 2 - .5, Dz = ze - zs, zm = (zs + ze) / 2, out = W / 2 + (plan.terrace ? plan.terrace.depth : 0);
    const spread = (a, b, step) => { const n = Math.max(1, Math.floor((b - a) / step)); return Array.from({length:n}, (_, i) => a + (b - a) * (i + .5) / n); };
    const green = mat("#5d7a45", {roughness:1, flatShading:true}), white = mat("#f7f2e8", {roughness:.8}), red = mat("#8f1f24", {roughness:.8});
    const cyl = (r, h, n = 14) => new THREE.CylinderGeometry(r, r, h, n), ball = (r, n = 12) => new THREE.SphereGeometry(r, n, 10);
    const topY = plan.seat === "lounge" ? .41 : .77;

    /* ---- atmosphere: the walls ---- */
    const walls = none ? [] : [[side.left, -L / 2 + .04, Math.PI / 2, 1]].concat(bar ? [] : [[side.right, L / 2 - .04, -Math.PI / 2, -1]]);
    walls.forEach(([w, x, ry, dir]) => {
      if (Dz < 1.6) return;
      if (style === "levant") {
        const arch = (r, h) => { const p = new THREE.Shape(); p.moveTo(-r, 0); p.lineTo(-r, h - r); p.absarc(0, h - r, r, Math.PI, 0, true); p.lineTo(r, 0); return new THREE.ShapeGeometry(p, 20); };
        const h = Math.min(2.7, H - .4), at = spread(zs, ze, 2);
        many(w, arch(.78, h), mat(s.accent, {roughness:.7}), at.map(z => [x, .05, z, ry]), false);
        many(w, arch(.6, h - .22), mat("#3b2519", {roughness:.9}), at.map(z => [x + dir * .02, .05, z, ry]), false);
        many(w, new THREE.OctahedronGeometry(.16).scale(1, 1.5, 1), glow, at.map(z => [x + dir * .14, h - .75, z]), false);
      } else if (style === "contemporary") {
        many(w, new THREE.BoxGeometry(.07, H * .94, .09).translate(0, H * .47, 0), mat("#8a6242", {roughness:.7}), spread(zs, ze, .26).map(z => [x + dir * .03, 0, z]));
        box(w, .05, .05, Dz, glow, x + dir * .1, H * .95, zm);
      } else if (style === "mediterranean") {
        const at = spread(zs, ze, 2.4), sh = mat("#2f6f99", {roughness:.8});
        [-.52, .52].forEach(o => many(w, new THREE.BoxGeometry(.06, 1.7, .42), sh, at.map(z => [x + dir * .03, 1.75, z + o])));
        many(w, new THREE.BoxGeometry(.04, 1.7, .6), mat("#bfe2f2", {emissive:"#9fd4ec", emissiveIntensity:.35}), at.map(z => [x, 1.75, z]), false);
        many(w, new THREE.IcosahedronGeometry(.3, 0), green, spread(zs, ze, .42).map((z, i) => [x + dir * .16, H - .2 - (i % 3) * .2, z, i]));
      } else {
        many(w, new THREE.BoxGeometry(.05, H * .96, .05).translate(0, H * .48, 0), brass, spread(zs, ze, .75).map(z => [x + dir * .02, 0, z]), false);
        spread(zs, ze, 2.8).forEach(z => [.95, .7, .45].forEach(r => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, .035, 6, 30, Math.PI), brass); a.position.set(x + dir * .07, Math.min(1.3, H - 1.4), z); a.rotation.y = ry; w.add(a); }));
      }
    });
    if (style === "mediterranean" && !none) many(g, new THREE.BoxGeometry(L, .13, .15), mat("#8a6242", {roughness:.9}), spread(zs, ze, 1.9).map(z => [0, H - .08, z]));

    /* ---- the project ---- */
    const lx = -L / 2 + .32, fl = Math.min(Dz - .8, 5);
    if (type === "restaurant") {
      /* dressed tables and a wine wall */
      many(g, new THREE.BoxGeometry(1, .34, 1), white, tops.map(p => [p[0], .62, p[2]]));
      if (fl > 1) wineWall(side.left, lx, zm, fl);
    }
    if (type === "cafe") {
      if (fl > 1) {
        box(side.left, .4, 2.1, fl, mat(s.wood), lx, 0, zm);
        const bags = []; [.75, 1.2, 1.65].forEach(y => spread(zm - fl / 2, zm + fl / 2, .3).forEach((z, i) => bags.push([lx + .2, y, z, i % 2 * .3])));
        many(side.left, new THREE.BoxGeometry(.16, .26, .18), mat("#d8c3a0"), bags);
      }
      if (bar) {
        /* pastry case, coffee machine, slate */
        const cl = Math.min(bar.len * .5, 2.2), cz = bar.z0 + cl / 2 + .1;
        box(g, .55, .5, cl, mat("#dff1f5", {transparent:true, opacity:.35, roughness:.1}), bar.x, 1.15, cz).castShadow = false;
        const cakes = []; spread(cz - cl / 2, cz + cl / 2, .28).forEach((z, i) => cakes.push([bar.x - .1, 1.24, z], [bar.x + .1, 1.24, z + .05]));
        ["#c9774f", "#f0d9a8", "#7a3b2a"].forEach((c, k) => many(g, cyl(.1, .13), mat(c), cakes.filter((_, i) => i % 3 === k)));
        box(g, .5, .5, .8, steel, bar.x, 1.15, bar.z0 + bar.len - .7);
        box(side.right, .06, Math.min(1.1, H - 2.2), bar.len * .85, mat("#191715"), L / 2 - .48, 1.75, bar.z0 + bar.len / 2);
      }
      many(g, cyl(.07, .1), white, tops.flatMap(p => [[p[0] - .15, .82, p[2] - .12], [p[0] + .15, .82, p[2] + .12]]));
    }
    if (type === "hotel") {
      /* carpet, chandeliers, breakfast buffet, columns */
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(1, L - (bar ? 5.4 : 2.6)), Math.max(1, Dz - .7)), mat("#5b2333", {roughness:1}));
      rug.rotation.x = -Math.PI / 2; rug.position.set(bar ? -1.3 : 0, .015, zm); rug.receiveShadow = true; g.add(rug);
      const ch = spread(-L / 2 + 1, L / 2 - (bar ? 3.4 : 1), 4.4).map(x => [x, H - .8, zm]), bulbs = [];
      ch.forEach(p => { for (let i = 0; i < 10; i++) bulbs.push([p[0] + Math.cos(i * .628) * .75, p[1] + .1, p[2] + Math.sin(i * .628) * .75]); });
      many(g, new THREE.TorusGeometry(.75, .045, 8, 36).rotateX(Math.PI / 2), brass, ch, false); many(g, new THREE.TorusGeometry(.4, .035, 8, 28).rotateX(Math.PI / 2).translate(0, .32, 0), brass, ch, false);
      many(g, ball(.08), glow, bulbs, false); many(g, cyl(.02, .8, 6).translate(0, .4, 0), brass, ch, false);
      if (fl > 1) {
        box(side.left, .65, .92, fl, white, lx + .1, 0, zm);
        const at = spread(zm - fl / 2, zm + fl / 2, .75);
        many(side.left, new THREE.SphereGeometry(.24, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#d9d6cf", {metalness:.85, roughness:.2}), at.map(z => [lx + .1, .94, z]));
      }
      many(g, cyl(.2, H, 20).translate(0, H / 2, 0), white, spread(-L / 2, L / 2, 6).map(x => [x, 0, zk + .35]));
    }
    if (type === "lounge") {
      /* rugs, light lines, DJ booth, lit bottles */
      many(g, cyl(1.45, .02, 36), mat("#4a2b52", {roughness:1}), tops.map(p => [p[0], .012, p[2]]), false);
      const neon = mat("#d06bff", {emissive:"#b04dff", emissiveIntensity:2.2}), amber = mat("#ffb45e", {emissive:"#ff9a3c", emissiveIntensity:2});
      box(side.left, .05, .07, Dz, neon, -L / 2 + .06, H - .3, zm); box(side.back, L - .6, .07, .05, neon, 0, H - .3, -W / 2 + .06); box(side.left, .05, .05, Dz, amber, -L / 2 + .06, .12, zm);
      box(side.left, .75, 1.1, 1.9, dark, lx + .25, 0, zm); box(side.left, .04, .5, 1.6, neon, lx + .66, .3, zm);
      many(side.left, cyl(.24, .05, 28), mat("#111", {metalness:.6, roughness:.3}), [[lx + .25, 1.13, zm - .5], [lx + .25, 1.13, zm + .5]]);
      many(g, ball(.06), amber, tops.map(p => [p[0], .5, p[2]]), false);
      if (bar) box(g, .04, .06, bar.len, neon, bar.x - .37, .95, bar.z0 + bar.len / 2);
      [["#c061ff", -L / 4], ["#ff9a4a", L / 4]].forEach(([c, x]) => { const p = new THREE.PointLight(c, 26, Math.max(L, W), 1.6); p.position.set(x, H - .5, zm); g.add(p); });
    }
    if (bar && type !== "cafe") {
      const by = [], hh = Math.min(2.2, H - .6); for (let y = 1.25; y < hh - .2; y += .42) spread(bar.z0, bar.z0 + bar.len, .22).forEach((z, i) => by.push([L / 2 - .52, y, z, i]));
      [["#c98a3a", 0], ["#6f8f4e", 1], ["#9c3b2e", 2]].forEach(([c, k]) => many(side.right, cyl(.045, .28, 8), mat(c, {emissive:c, emissiveIntensity:type === "lounge" ? .9 : .25, roughness:.3}), by.filter((_, i) => i % 3 === k), false));
    }
    if (none) {
      /* racks of bags on both sides, order screens, scooters at the door */
      [[side.left, -L / 2 + .4], [side.right, L / 2 - .4]].forEach(([w, x], k) => {
        const len = Math.min(W - 3.4, 5), z0 = W / 2 - 1.2 - len / 2; if (len < 1) return;
        [.35, .95, 1.55].forEach(y => box(w, .55, .04, len, steel, x, y, z0));
        [-1, 1].forEach(q => box(w, .5, 2, .05, steel, x, 0, z0 + q * len / 2));
        const b = []; [.4, 1, 1.6].forEach(y => spread(z0 - len / 2, z0 + len / 2, .45).forEach(z => b.push([x, y + .17, z])));
        many(w, new THREE.BoxGeometry(.32, .34, .28), mat("#c58f56"), b.filter((_, i) => i % 2 === k)); many(w, new THREE.BoxGeometry(.32, .34, .28), mat("#efe2c8"), b.filter((_, i) => i % 2 !== k));
      });
      many(g, new THREE.BoxGeometry(.8, .48, .05), mat("#7fd0ff", {emissive:"#4db4ff", emissiveIntensity:.9}), spread(-Math.min(4, L - 2) / 2, Math.min(4, L - 2) / 2, 1.2).map(x => [x, 1.75, W / 2 - .9]), false);
      const sc = spread(-L / 2 + .6, -L / 2 + Math.min(L * .42, 5), 1.3).map(x => [x, out + 1.3]);
      many(g, cyl(.24, .12, 18).rotateZ(Math.PI / 2), dark, sc.flatMap(p => [[p[0], .24, p[1] - .55], [p[0], .24, p[1] + .55]]));
      many(g, new THREE.BoxGeometry(.3, .32, .9), red, sc.map(p => [p[0], .5, p[1]]));
      many(g, new THREE.BoxGeometry(.2, .75, .12), red, sc.map(p => [p[0], .75, p[1] + .46])); many(g, new THREE.BoxGeometry(.6, .04, .05), dark, sc.map(p => [p[0], 1.13, p[1] + .46]));
      many(g, new THREE.BoxGeometry(.52, .5, .5), mat("#c9a96e"), sc.map(p => [p[0], .93, p[1] - .4]));
    }
    if (type === "catering") {
      /* long dressed tables, flowers, drapes and garlands of light */
      many(g, new THREE.BoxGeometry(4.7, .5, 1.08), white, tops.map(p => [p[0], .54, p[2]]));
      const fl2 = tops.flatMap(p => [-1.5, 0, 1.5].map(o => [p[0] + o, topY, p[2]]));
      many(g, cyl(.06, .3).translate(0, .15, 0), brass, fl2); many(g, new THREE.IcosahedronGeometry(.24, 0).translate(0, .45, 0), mat("#e7a7a0", {flatShading:true, roughness:1}), fl2);
      walls.forEach(([w, x, , dir]) => many(w, cyl(.16, H - .1, 10).translate(0, H / 2, 0), mat("#f3e9da", {roughness:1}), spread(zs, ze, .3).map(z => [x + dir * .1, 0, z])));
      const li = []; spread(zs, ze, 1.7).forEach(z => { const n = Math.round(L / .7); for (let i = 0; i <= n; i++) { const u = i / n; li.push([-L / 2 + u * L, H - .15 - Math.abs(Math.sin(u * Math.PI * 3)) * .55, z]); } });
      many(g, ball(.07, 8), glow, li, false);
    }

    /* ---- services ---- */
    const n = plan.terraceTables, entry = plan.terrace && n % 2 ? L / n / 2 : 0;
    const people = (list, color, y) => { many(g, new THREE.CapsuleGeometry(.17, .5, 4, 10), mat(color, {roughness:.9}), list.map(p => [p[0], y, p[1]])); many(g, ball(.135), mat("#c99b78", {roughness:.8}), list.map(p => [p[0], y + .56, p[1]])); };
    if (has("concept")) {
      /* the sign of the house */
      const c = document.createElement("canvas"), k = c.getContext("2d"); c.width = 1024; c.height = 192;
      k.fillStyle = "#14100c"; k.fillRect(0, 0, 1024, 192); k.strokeStyle = "#c9a96e"; k.lineWidth = 8; k.strokeRect(12, 12, 1000, 168);
      k.fillStyle = "#ffdc9c"; k.textAlign = "center"; k.textBaseline = "middle"; k.font = "400 104px 'Gilda Display', Amiri, serif"; k.fillText(typeof t === "function" && t().signName || "ELKHALDY", 512, 104, 940);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const w = Math.min(L * .4, 5.4), sm = new THREE.MeshBasicMaterial({map:tx, side:THREE.FrontSide});
      [0, Math.PI].forEach(r => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .1875), sm); m.position.set(0, H + w * .094 + .1, W / 2 + (r ? -.03 : .03)); m.rotation.y = r; g.add(m); });
      box(g, w, w * .1875, .05, dark, 0, H + .1, W / 2);
      [-1, 1].forEach(q => box(g, .07, H + .1, .07, brass, q * (w / 2 - .1), 0, W / 2));
    }
    if (has("menu")) {
      /* plates on every table, and the menu on a stand */
      const pl = [];
      tops.forEach(p => {
        if (plan.seat === "banquet") for (let i = 0; i < 5; i++) pl.push([p[0] - 1.8 + i * .9, topY + .05, p[2] - .33], [p[0] - 1.8 + i * .9, topY + .05, p[2] + .33]);
        else if (plan.seat === "two") pl.push([p[0], topY + .03, p[2] - .19], [p[0], topY + .03, p[2] + .19]);
        else [[0, -.29], [0, .29], [-.29, 0], [.29, 0]].forEach(o => pl.push([p[0] + o[0], topY + .05, p[2] + o[1]]));
      });
      if (none) spread(-1.6, 1.6, .5).forEach(x => pl.push([Math.max(-L / 2 + 1, Math.min(L / 2 - 1, x)), 1.08, W / 2 - .9]));
      many(g, cyl(.16, .025, 20), white, pl); ["#b5532f", "#7f9a45", "#e0a83c"].forEach((c, k) => many(g, cyl(.095, .07, 12), mat(c), pl.filter((_, i) => i % 3 === k).map(p => [p[0], p[1] + .04, p[2]])));
      const c = document.createElement("canvas"), k = c.getContext("2d"); c.width = 256; c.height = 384; k.fillStyle = "#1a1613"; k.fillRect(0, 0, 256, 384); k.strokeStyle = "#c9a96e"; k.lineWidth = 10; k.strokeRect(5, 5, 246, 374);
      k.fillStyle = "#f2ebdf"; k.font = "500 50px Cinzel, serif"; k.textAlign = "center"; k.fillText("Menu", 128, 78); for (let i = 0; i < 7; i++) { k.globalAlpha = .8; k.fillRect(40, 118 + i * 34, 110 - i % 3 * 18, 7); k.fillRect(190, 118 + i * 34, 28, 7); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), new THREE.MeshBasicMaterial({map:tx, side:THREE.DoubleSide})); m.position.set(entry + 2, .95, out + .5); m.rotation.x = -.14; g.add(m); box(g, .06, .3, .5, legM, entry + 2, 0, out + .4);
    }
    if (has("kitchen")) {
      /* stations marked on the floor, ovens, cold room, pots */
      const cols = ["#d9643a", "#4a9bc4", "#6da855"], sw = (L - 1) / 3;
      cols.forEach((c, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(sw - .15, Math.max(.5, kd - 1.1)), mat(c, {roughness:.9, emissive:c, emissiveIntensity:.18})); p.rotation.x = -Math.PI / 2; p.position.set((i - 1) * sw, .012, -W / 2 + .95 + (kd - 1.1) / 2 - .05); p.receiveShadow = true; g.add(p); });
      const tall = Math.min(2.1, H - .4);
      [0, 1].forEach(i => { box(side.back, .95, tall, .85, dark, -L / 2 + 1.2 + i * 1.02, 0, -W / 2 + .47); [.45, 1.15].forEach(y => box(side.back, .7, .4, .03, mat("#ffb066", {emissive:"#ff8a3a", emissiveIntensity:1.3}), -L / 2 + 1.2 + i * 1.02, y, -W / 2 + .91)); });
      box(side.back, 1.8, tall, .85, mat("#e4e8ea", {metalness:.5, roughness:.3}), L / 2 - 1.5, 0, -W / 2 + .47); box(side.back, .05, 1, .06, dark, L / 2 - 1.5, .7, -W / 2 + .92);
      many(g, cyl(.19, .28, 20), mat("#c07a4e", {metalness:.8, roughness:.25}), spread(-L / 2 + 3.2, L / 2 - 3, 1.2).map(x => [x, 1.06, -W / 2 + .45]));
    }
    if (has("experience")) {
      /* red carpet, brass posts, welcome desk, guests at the tables */
      box(g, 1.3, .03, 2.2, red, entry, plan.terrace ? 0 : -.04, out + 1.1 - (plan.terrace ? .9 : 0));
      const posts = [-.8, .8].flatMap(x => [.2, 1.9].map(z => [entry + x, .45, out + z - (plan.terrace ? .9 : 0)]));
      many(g, cyl(.035, .95), brass, posts); many(g, ball(.07), brass, posts.map(p => [p[0], .95, p[2]]));
      [-.8, .8].forEach(x => box(g, .04, .05, 1.7, red, entry + x, .72, out + 1.05 - (plan.terrace ? .9 : 0)));
      box(g, .7, 1.1, .4, wood, entry - 1.2, 0, W / 2 - .5);
      const gs = seats.filter((_, i) => i % 5 !== 1 && i % 5 !== 3).map(p => [p[0], p[2]]), y = plan.seat === "lounge" ? .72 : .84;
      ["#e4d3b4", "#a9c3cf", "#c98f7a"].forEach((c, k) => people(gs.filter((_, i) => i % 3 === k), c, y));
      if (none) people([[-.9, W / 2 + .5], [.9, W / 2 + .6]], "#a9c3cf", .95);
    }
    if (has("team")) {
      /* chefs in white, waiters in black with an apron */
      const cook = spread(-L / 2 + 1.6, L / 2 - 1.6, none ? 1.8 : 2.4).map((x, i) => [x, -W / 2 + 1.25 + (none && i % 2 ? Math.min(2.6, kd - 2) : 0)]);
      people(cook, "#fbf8f1", .95); many(g, new THREE.CylinderGeometry(.16, .12, .24, 14), white, cook.map(p => [p[0], 1.76, p[1]]));
      if (!none) { const wait = spread(-L / 2 + 1.8, L / 2 - 2.6, 4).flatMap((x, i) => [[x, i % 2 ? zk + .75 : W / 2 - .65]]); people(wait, "#17130f", .95); many(g, new THREE.CylinderGeometry(.19, .21, .4, 14), white, wait.map(p => [p[0], .72, p[1]])); many(g, cyl(.2, .03, 20), brass, wait.map(p => [p[0] + .3, 1.2, p[1]])); }
    }
    if (has("opening")) {
      /* opening day: ribbon and bow, balloons, pennants */
      box(g, L, .16, .04, mat("#c4262e", {roughness:.5}), 0, 1, W / 2 + .1);
      many(g, new THREE.SphereGeometry(.24, 14, 10).scale(1.3, .8, .5), mat("#c4262e", {roughness:.5}), [[entry - .3, 1.1, W / 2 + .16], [entry + .3, 1.1, W / 2 + .16]]);
      const bl = []; [-1, 1].forEach(q => { for (let i = 0; i < 9; i++) bl.push([q * (L / 2 - .1) + Math.cos(i * 2.4) * .42, H * .55 + i * .2, W / 2 + .35 + Math.sin(i * 2.4) * .35]); });
      ["#c9a96e", "#f4ead8", "#c4262e"].forEach((c, k) => many(g, new THREE.SphereGeometry(.24, 16, 12).scale(1, 1.15, 1), mat(c, {roughness:.25, metalness:k ? 0 : .5}), bl.filter((_, i) => i % 3 === k)));
      const fg = new THREE.ConeGeometry(.15, .34, 3).rotateX(Math.PI), fx = spread(-L / 2, L / 2, .5);
      ["#c4262e", "#c9a96e"].forEach((c, k) => many(g, fg, mat(c), fx.filter((_, i) => i % 2 === k).map(x => [x, H - .25 - Math.abs(Math.sin((x / L + .5) * Math.PI * 3)) * .3, W / 2 + .05]), false));
    }
  }
  function wineWall(w, x, z, len){
    box(w, .4, 2.1, len, mat("#3a2417", {roughness:.6}), x, 0, z);
    const b = []; for (let y = .3; y < 2; y += .26) for (let q = -len / 2 + .2; q < len / 2 - .1; q += .24) b.push([x + .2, y, z + q]);
    ["#7a1f2b", "#3f5a33", "#c9a96e"].forEach((c, k) => many(w, new THREE.CylinderGeometry(.07, .07, .1, 10).rotateZ(Math.PI / 2), mat(c, {emissive:c, emissiveIntensity:.25}), b.filter((_, i) => i % 3 === k), false));
  }

  function frame(plan, animate){
    const span = Math.max(plan.L, plan.W + (plan.terrace ? plan.terrace.depth : 0)), d = (span * 1.16 + 3) * Math.max(1, 1.5 / camera.aspect); /* a narrow frame needs more distance */
    const target = new THREE.Vector3(0, .6, plan.terrace ? plan.terrace.depth / 2 : 0);
    const pos = mode === "plan" ? new THREE.Vector3(0, d * 1.25, .01 + target.z) : new THREE.Vector3(d * .7, d * .5, d * .85 + target.z);
    if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { camera.position.copy(pos); controls.target.copy(target); return; }
    const p0 = camera.position.clone(), t0 = controls.target.clone(), start = performance.now();
    const step = now => { const k = Math.min(1, (now - start) / 900), e = 1 - Math.pow(1 - k, 3); camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, target, e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function update(plan){
    last = plan;
    const next = build(plan);
    scene.remove(room); dispose(room); room = next; scene.add(room);
    /* evening light for the lounge, daylight elsewhere */
    const night = plan.cfg.type === "lounge";
    sun.intensity = night ? .7 : 2.1; sky.intensity = night ? .75 : 1.4;
    /* a new choice makes the room rise again, so the change is seen */
    const look = JSON.stringify([plan.cfg.type, plan.cfg.style, plan.cfg.kitchen, plan.cfg.terrace, plan.cfg.services]);
    if (looks && look !== looks && !matchMedia("(prefers-reduced-motion: reduce)").matches) rise = performance.now();
    looks = look;
    const r = Math.max(plan.L, plan.W) * .8 + 4;
    sun.position.set(plan.L * .6 + 6, Math.max(plan.L, plan.W) + 8, plan.W * .8 + 6);
    Object.assign(sun.shadow.camera, {left:-r, right:r, top:r, bottom:-r, near:1, far:r * 6}); sun.shadow.camera.updateProjectionMatrix();
    /* the camera moves only when the size of the room changes, not for every option */
    const key = [plan.L, plan.W, !!plan.terrace].join("x");
    if (key !== fitted) { frame(plan, !!fitted); fitted = key; }
  }
  function view(m){ mode = m; controls.autoRotate = false; if (last) frame(last, true); }

  function resize(){ const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const turned = Math.abs(camera.aspect - w / h) > .05; camera.aspect = w / h; camera.updateProjectionMatrix(); if (turned && last) frame(last, false); /* new frame shape: fit the room again */ }
  new ResizeObserver(resize).observe(host); resize();
  /* stop drawing when the sketch is off screen */
  new IntersectionObserver(es => { running = es[0].isIntersecting; }).observe(host);
  renderer.setAnimationLoop(() => { if (!running) return;
    const k = rise ? Math.min(1, (performance.now() - rise) / 520) : 1; if (k === 1) rise = 0;
    room.scale.y = .25 + .75 * (1 - Math.pow(1 - k, 3));
    const sd = room.userData.side, c = camera.position;
    if (sd) { sd.back.visible = c.z > -last.W / 2; sd.left.visible = c.x > -last.L / 2; sd.right.visible = c.x < last.L / 2; }
    controls.update(); renderer.render(scene, camera); });
  return {update, view};
}
