/* ALK project configurator: the plan of a venue, computed from the client's choices.
   Pure maths, no 3D: used by the 3D sketch (alk3d.js), the figures shown to the client and the client area. */
const PLAN = (() => {
  /* kitchen = share of the depth given to the kitchen; seat = how the room is furnished; bar = a bar counter */
  const TYPES = {
    restaurant:{kitchen:.3, seat:"four", bar:false},
    cafe:{kitchen:.2, seat:"two", bar:true},
    hotel:{kitchen:.3, seat:"four", bar:true},
    lounge:{kitchen:.16, seat:"lounge", bar:true},
    cloud:{kitchen:.82, seat:"none", bar:false},
    catering:{kitchen:.36, seat:"banquet", bar:false}
  };
  /* usual size of each project: proposed until the client enters their own figures */
  const PRESETS = {
    restaurant:{length:18, width:11, height:3.4, covers:56}, cafe:{length:13, width:10, height:3.2, covers:34}, hotel:{length:24, width:14, height:4.2, covers:90},
    lounge:{length:16, width:12, height:3.4, covers:34}, cloud:{length:13, width:8, height:3.2, covers:0}, catering:{length:24, width:15, height:4.6, covers:80}
  };
  /* one table and its chairs, with the space around them to move (metres) */
  const MODULES = {four:{w:2.3, d:2.3, seats:4}, two:{w:1.7, d:1.8, seats:2}, lounge:{w:3, d:3, seats:4}, banquet:{w:5.2, d:2.8, seats:10}, none:{w:1, d:1, seats:0}};
  const COMPACT = {four:{w:2, d:1.8, seats:4}, two:{w:1.5, d:1.5, seats:2}};
  const TYPE_KEYS = Object.keys(TYPES);
  const STYLE_KEYS = ["levant", "contemporary", "mediterranean", "deco"];
  const SERVICE_KEYS = ["concept", "menu", "kitchen", "experience", "team", "opening"];
  const LIMITS = {length:[4, 60], width:[4, 40], height:[2.4, 8], covers:[0, 600]};
  const DEFAULT = {type:"restaurant", length:18, width:11, height:3.4, covers:56, style:"levant", kitchen:"open", terrace:false, services:["concept", "menu"]};
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const r1 = v => Math.round(v * 10) / 10;

  /* keeps any config (from the form, the URL or the database) inside sane values */
  function clean(c){
    c = Object.assign({}, DEFAULT, c || {});
    const n = (k, d) => { const v = parseFloat(String(c[k]).replace(",", ".")); return isFinite(v) ? clamp(v, LIMITS[k][0], LIMITS[k][1]) : d; };
    return {
      type:TYPE_KEYS.includes(c.type) ? c.type : DEFAULT.type,
      length:r1(n("length", DEFAULT.length)), width:r1(n("width", DEFAULT.width)), height:r1(n("height", DEFAULT.height)),
      covers:Math.round(n("covers", DEFAULT.covers)),
      style:STYLE_KEYS.includes(c.style) ? c.style : DEFAULT.style,
      kitchen:c.kitchen === "closed" ? "closed" : "open",
      terrace:!!c.terrace,
      services:(Array.isArray(c.services) ? c.services : []).filter(s => SERVICE_KEYS.includes(s))
    };
  }

  function layout(c){
    c = clean(c);
    const L = c.length, W = c.width, t = TYPES[c.type];
    const kd = r1(clamp(W * t.kitchen, Math.min(c.type === "cafe" ? 1.8 : 2.1, W - 2), t.seat === "none" ? W - 1.6 : Math.max(2.4, W - 3)));
    /* small rooms are set closer, like a bistro */
    const small = L * (W - kd) < 70, mod = small && COMPACT[t.seat] || MODULES[t.seat];
    /* the bar runs along the right side of the room when there is room for it */
    const bar = t.bar && L >= 9 && W - kd >= 5 ? {x:L / 2 - 1.5, z0:-W / 2 + kd + .9, len:r1(Math.min(W - kd - 2.4, 7))} : null;
    const x0 = -L / 2 + .8, x1 = L / 2 - .8 - (bar ? 2.6 : 0), z0 = -W / 2 + kd + (small ? .7 : 1.2), z1 = W / 2 - (small ? .5 : .9);
    const cols = Math.max(0, Math.floor((x1 - x0) / mod.w)), rows = Math.max(small && z1 - z0 >= .8 ? 1 : 0, Math.floor((z1 - z0) / mod.d));
    const cells = [];
    if (mod.seats) {
      const gx = (x1 + x0) / 2 - (cols - 1) * mod.w / 2, gz = (z1 + z0) / 2 - (rows - 1) * mod.d / 2;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) cells.push([gx + i * mod.w, gz + j * mod.d]);
      /* tables are placed from the middle of the room outwards */
      const cx = (x1 + x0) / 2, cz = (z1 + z0) / 2;
      cells.sort((a, b) => Math.hypot(a[0] - cx, (a[1] - cz) * 1.2) - Math.hypot(b[0] - cx, (b[1] - cz) * 1.2));
    }
    const inside = cells.length * mod.seats;
    /* terrace in front of the room: two-seat tables on a 3.5 m deck */
    const terrace = c.terrace ? {depth:3.5, cols:Math.max(0, Math.floor((L - 1.2) / 1.9))} : null;
    const outside = terrace && mod.seats ? terrace.cols * 2 : 0;
    const capacity = inside + outside + (bar ? Math.floor(bar.len / .65) : 0);
    const want = Math.min(c.covers, capacity);
    /* the terrace gets about a quarter of the seats, then the room, the bar, and the terrace again for what is left */
    const share = terrace ? Math.min(terrace.cols, Math.round(want / 8)) : 0;
    const tablesIn = mod.seats ? Math.min(cells.length, Math.ceil(Math.min(want - share * 2, inside) / mod.seats)) : 0;
    let left = Math.max(0, want - tablesIn * mod.seats);
    const stools = bar ? Math.min(Math.floor(bar.len / .65), Math.max(0, left - share * 2)) : 0; left -= stools;
    const terraceTables = terrace ? Math.min(terrace.cols, Math.max(share, Math.ceil(left / 2))) : 0;
    const seats = tablesIn * mod.seats + stools + terraceTables * 2;
    return {
      cfg:c, L, W, H:c.height, kd, bar, stools, terrace, terraceTables, mod, seat:t.seat,
      tables:cells.slice(0, tablesIn),
      area:Math.round(L * W), kitchenArea:Math.round(L * kd), diningArea:Math.max(0, Math.round(L * (W - kd))),
      terraceArea:terrace ? Math.round(L * terrace.depth) : 0,
      capacity, seats, short:c.covers > capacity
    };
  }

  /* price = base price of the project type + every service chosen (all set by the owner in the admin) */
  function price(c, prices){
    c = clean(c);
    const base = +((prices && prices.types && prices.types[c.type]) ?? 1000) || 0;
    const extras = c.services.reduce((s, k) => s + (+((prices && prices.services && prices.services[k]) ?? 0) || 0), 0);
    return Math.max(0, Math.round(base + extras));
  }

  return {TYPES, PRESETS, TYPE_KEYS, STYLE_KEYS, SERVICE_KEYS, LIMITS, DEFAULT, clean, layout, price};
})();
