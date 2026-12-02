/* ALK 3D sketch: a live, indicative model of the client's venue (three.js).
   Walls only show their inside face, so the room always opens towards the viewer like a doll's house. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const STYLES = {
  levant:{floor:["#8c5b3b", "#e8d7bb", "#6e4129"], pattern:"tiles", wall:"#e9dcc6", table:"#c9a96e", chair:"#3a2a1e", wood:"#5b3a22", accent:"#c07a4e", glow:"#ffcf94"},
  contemporary:{floor:["#b7b0a6", "#a39c92", "#8f887e"], pattern:"slabs", wall:"#eeeae3", table:"#f2ebdf", chair:"#1d1b19", wood:"#2b2724", accent:"#8e8473", glow:"#fff0da"},
  mediterranean:{floor:["#d8c4a2", "#c7b08b", "#b89c74"], pattern:"planks", wall:"#f6f1e7", table:"#efe6d6", chair:"#5e7f97", wood:"#9a7451", accent:"#3f6e8c", glow:"#ffe6bd"},
  deco:{floor:["#191613", "#e9e1d2", "#c9a96e"], pattern:"checker", wall:"#2a2420", table:"#0f0d0b", chair:"#6b2f2a", wood:"#14110e", accent:"#c9a96e", glow:"#ffd49a"}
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
  g.font = "500 30px Jost, 'Avenir Next', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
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

  scene.add(new THREE.HemisphereLight("#fff2dd", "#3a2e22", 1.4));
  const sun = new THREE.DirectionalLight("#ffe2b8", 2.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.MeshStandardMaterial({color:"#14110e", roughness:1}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.06; ground.receiveShadow = true; scene.add(ground);

  let room = new THREE.Group(); scene.add(room);
  let fitted = "", mode = "3d", running = true, last = null;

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
    const {L, W, H, kd} = plan, s = STYLES[plan.cfg.style], g = new THREE.Group();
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
    if (H > 2.9) box(g, line, .55, 1, steel, 0, Math.min(H - .6, 2.3), -W / 2 + .55);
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
    } else {
      /* closed kitchen: a partition with a door */
      const pm = mat(s.wall, {transparent:true, opacity:.55, roughness:.9});
      const door = 1.4, dx = L / 2 - 2.2, a = (dx - door / 2) + L / 2, b = L / 2 - (dx + door / 2);
      box(g, a, H, .15, pm, -L / 2 + a / 2, 0, -W / 2 + kd);
      box(g, b, H, .15, pm, L / 2 - b / 2, 0, -W / 2 + kd);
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
    many(g, new THREE.ConeGeometry(.22, .26, 24, 1, true), mat(s.accent, {metalness:.7, roughness:.3, side:THREE.DoubleSide}), shades, false);
    many(g, new THREE.SphereGeometry(.07, 12, 8), glow, shades.map(p => [p[0], p[1] - .08, p[2]]), false);
    many(g, new THREE.CylinderGeometry(.006, .006, 1, 4).translate(0, .5, 0), legM, shades.map(p => [p[0], p[1] + .13, p[2]]), false);

    /* bar counter and stools */
    if (plan.bar) {
      const b = plan.bar, cz = b.z0 + b.len / 2;
      box(g, .7, 1.1, b.len, mat(s.wood, {roughness:.5}), b.x, 0, cz);
      box(g, .78, .05, b.len + .1, mat("#c9a96e", {metalness:.8, roughness:.3}), b.x, 1.1, cz);
      box(g, .4, Math.min(2.2, H - .6), b.len, mat(s.wood), L / 2 - .25, 0, cz);
      const st = []; for (let i = 0; i < plan.stools; i++) st.push([b.x - .75, 0, b.z0 + .35 + i * .65]);
      many(g, new THREE.CylinderGeometry(.2, .2, .06, 18).translate(0, .78, 0), chairM, st);
      many(g, new THREE.CylinderGeometry(.03, .14, .76, 10).translate(0, .38, 0), legM, st);
    }

    /* terrace on the street side */
    if (plan.terrace) {
      const d = plan.terrace.depth, deck = mat("#7b5a3e", {roughness:.8});
      box(g, L, .1, d, deck, 0, -.1, W / 2 + d / 2 + .05);
      const tt = [], ts = [], para = [], pole = [];
      for (let i = 0; i < plan.terraceTables; i++) {
        const x = -L / 2 + 1.2 + i * 1.9, z = W / 2 + d / 2 + .1;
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
    const lh = label(`${plan.H} m`); lh.position.set(-L / 2 - .2, H + .5, -W / 2); g.add(lh);
    return g;
  }

  function frame(plan, animate){
    const span = Math.max(plan.L, plan.W + (plan.terrace ? plan.terrace.depth : 0)), d = span * 1.3 + 3;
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
    const r = Math.max(plan.L, plan.W) * .8 + 4;
    sun.position.set(plan.L * .6 + 6, Math.max(plan.L, plan.W) + 8, plan.W * .8 + 6);
    Object.assign(sun.shadow.camera, {left:-r, right:r, top:r, bottom:-r, near:1, far:r * 6}); sun.shadow.camera.updateProjectionMatrix();
    /* the camera moves only when the size of the room changes, not for every option */
    const key = [plan.L, plan.W, !!plan.terrace].join("x");
    if (key !== fitted) { frame(plan, !!fitted); fitted = key; }
  }
  function view(m){ mode = m; controls.autoRotate = false; if (last) frame(last, true); }

  function resize(){ const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  /* stop drawing when the sketch is off screen */
  new IntersectionObserver(es => { running = es[0].isIntersecting; }).observe(host);
  renderer.setAnimationLoop(() => { if (!running) return; controls.update(); renderer.render(scene, camera); });
  return {update, view};
}
