// City street (C1 Street and travel): overcast daylight, a row of shop fronts and town houses across a
// wide street, a side street that ends at a church tower 150 m away, a walker 5 m away, a small car
// passing at 10 m and a lamp post 2.2 m away. Soft light, muted Classic Chrome colours.
(function () {
  'use strict';
  const Lab = window.Lab, shade = Lab.shade;
  // Same number every time for the same index (no Math.random: layers are redrawn when the zoom changes).
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const GAP = 3.6;          // the side street is 7.2 m wide, centred on the lens axis
  const TOWER_X = 1.2;      // church tower centre, metres right of the axis at 150 m

  // Drawing kit for one layer: metres (x right, y up) at the layer's distance Z.
  function kit(g, v, Z, dx) {
    const p = (x, y) => v.P(x + (dx || 0), y, Z);
    // Shapes wholly outside the frame are skipped: at 135 mm most of a wide layer is off-screen.
    const out = (x0, y0, x1, y1) => x1 < 0 || x0 > v.W || y1 < 0 || y0 > v.H;
    return {
      p, s: m => v.S(m, Z),
      rect(x0, y0, x1, y1, col) {
        const [ax, ay] = p(x0, y1), [bx, by] = p(x1, y0);
        if (out(ax, ay, bx, by)) return;
        g.fillStyle = col; g.fillRect(ax, ay, bx - ax, by - ay);
      },
      poly(pts, col) {
        const q = pts.map(([x, y]) => p(x, y));
        if (out(Math.min(...q.map(a => a[0])), Math.min(...q.map(a => a[1])), Math.max(...q.map(a => a[0])), Math.max(...q.map(a => a[1])))) return;
        g.fillStyle = col; g.beginPath();
        q.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
        g.closePath(); g.fill();
      },
      ell(x, y, rx, ry, col, rot) {
        const [px, py] = p(x, y), a = Math.max(0.3, v.S(rx, Z)), b = Math.max(0.3, v.S(ry, Z)), m = Math.max(a, b);
        if (out(px - (rot ? m : a), py - (rot ? m : b), px + (rot ? m : a), py + (rot ? m : b))) return;
        g.fillStyle = col; g.beginPath(); g.ellipse(px, py, a, b, rot || 0, 0, 7); g.fill();
      },
      line(pts, col, w) {
        g.strokeStyle = col; g.lineWidth = Math.max(0.8, v.S(w, Z)); g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = p(x, y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
      },
      // Vertical gradient between two heights in metres.
      grad(y0, y1, c0, c1) {
        const gr = g.createLinearGradient(0, p(0, y0)[1], 0, p(0, y1)[1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr;
      }
    };
  }

  // A smooth closed shape through points (pixels), for heads and hair.
  function blob(g, pts) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[n - 1], pts[0]);
    g.beginPath(); g.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const c = pts[i], e = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(c[0], c[1], e[0], e[1]); }
    g.closePath();
  }

  // ---------- the end of the side street: a church tower at 150 m ----------
  function endOfStreet(g, v) {
    const { P, W, H, horizon } = v, Z = 150, TC = 3.5, k = kit(g, v, Z, TOWER_X - TC);   // church drawn around x = 3.5, shifted onto the tower's real place
    // Flat overcast sky: a few pale soft cloud banks.
    for (let i = 0; i < 9; i++) k.ell(-170 + i * 45 + hash(i) * 20, 50 + hash(i + 9) * 90, 40, 5 + hash(i + 3) * 5, 'rgba(240,243,245,0.22)');
    // Ground from the horizon down, then the side street itself (asphalt, with pavements along the walls).
    g.fillStyle = k.grad(0, 0, '#a5a7a4', '#a5a7a4'); g.fillStyle = '#a3a5a2'; g.fillRect(0, horizon - 1, W, H - horizon + 1);
    const flat = (x0, x1, z0, z1, col) => {
      g.fillStyle = col; g.beginPath();
      [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].forEach(([x, z], i) => { const [px, py] = P(x, 0, z); i ? g.lineTo(px, py) : g.moveTo(px, py); });
      g.closePath(); g.fill();
    };
    flat(-GAP, GAP, 14, 400, '#b3b0a6');          // pavements and the road
    flat(-GAP + 1.5, GAP - 1.5, 14, 400, '#767a7f');
    flat(-1.5, 1.5, 120, 400, '#a8a59c');         // the church forecourt closes the street
    // The church, front on at 150 m: nave gable and aisles behind, the tower in front.
    const stone = '#a99c86', dark = '#857b6b', slate = '#626a70';
    k.poly([[-4, 9.5], [TC, 17], [11, 9.5]], stone);
    k.poly([[-4, 9.5], [TC, 17], [11, 9.5]], 'rgba(0,0,0,0.04)');
    k.rect(-9, 0, 0.3, 7.5, stone); k.rect(6.7, 0, 16, 7.5, stone);
    k.poly([[-9.4, 7.4], [0.3, 11], [0.3, 7.4]], slate); k.poly([[6.7, 7.4], [6.7, 11], [16.4, 7.4]], slate);
    [-7, -4.5, -2, 9, 11.5, 14].forEach(x => {   // tall arched windows in the aisles
      k.rect(x - 0.5, 2.6, x + 0.5, 5.4, '#4d5a68'); k.ell(x, 5.4, 0.5, 0.5, '#4d5a68'); k.rect(x - 0.62, 2.45, x + 0.62, 2.6, dark);
    });
    k.rect(0, 0, 7, 30.4, stone);                                   // tower shaft
    k.rect(5.6, 0, 7, 30.4, 'rgba(0,0,0,0.10)');                    // shaded right corner
    k.rect(0, 0, 0.7, 30.4, 'rgba(255,255,255,0.08)');
    for (let y = 1; y < 30; y += 1) k.rect(0, y, 7, y + 0.06, 'rgba(0,0,0,0.07)');   // stone courses
    k.rect(-0.2, 23.2, 7.2, 23.7, dark);                            // string course under the belfry
    k.rect(-0.2, 30, 7.2, 31.2, dark);                              // parapet
    [0.4, 1.8, 3.2, 4.6, 6.0].forEach(x => k.rect(x, 31.2, x + 0.7, 32, dark));
    [1.7, 5.3].forEach(x => {                                       // belfry openings
      k.rect(x - 0.7, 24.6, x + 0.7, 28.6, '#3c4148'); k.ell(x, 28.6, 0.7, 0.7, '#3c4148');
      for (let y = 25; y < 28.6; y += 0.6) k.rect(x - 0.7, y, x + 0.7, y + 0.2, '#5a6068');
    });
    k.poly([[0.6, 32], [6.4, 32], [TC, 52]], slate);            // spire
    k.poly([[TC, 52], [6.4, 32], [TC + 0.6, 32]], 'rgba(0,0,0,0.16)');
    k.line([[TC, 52], [TC, 54.5]], '#8a7a44', 0.18); k.line([[TC - 0.6, 53.6], [TC + 0.6, 53.6]], '#8a7a44', 0.18);
    k.rect(TC - 1.9, 0, TC + 1.9, 4.4, '#cdc5b3'); k.ell(TC, 4.4, 1.9, 1.9, '#cdc5b3');     // door surround
    k.rect(TC - 1.4, 0, TC + 1.4, 4.2, '#4a3a30'); k.ell(TC, 4.2, 1.4, 1.4, '#4a3a30');
    k.rect(TC - 0.03, 0, TC + 0.03, 5.5, '#2f2520');
    [0.7, 1.7, 2.7, 3.7].forEach(y => { k.rect(TC - 1.4, y, TC + 1.4, y + 0.06, 'rgba(0,0,0,0.25)'); });
    k.rect(TC - 2.3, 0, TC + 2.3, 0.4, dark);              // step
    k.rect(TC - 0.8, 9, TC + 0.8, 14, '#54606c'); k.poly([[TC - 0.8, 14], [TC + 0.8, 14], [TC, 16.4]], '#54606c');
    k.rect(TC - 0.95, 8.8, TC + 0.95, 9, dark);
    k.rect(TC - 0.04, 9, TC + 0.04, 15, '#3a444d');
    // Street trees behind the church, in muted green.
    [[-13, 8], [-11, 11], [17, 9], [20, 12], [-17, 10], [24, 8]].forEach(([x, h], i) => {
      k.ell(x, h * 0.62, h * 0.38, h * 0.38, i % 2 ? '#6d7e63' : '#788a6c'); k.rect(x - 0.2, 0, x + 0.2, h * 0.4, '#5b4c3f');
    });
    // The two sides of the side street, in perspective: house walls with windows converge on the church.
    const zs = [18, 23, 30, 39, 51, 67, 88, 114, 140], tints = ['#c1b6a2', '#b0a090', '#bcc3b3', '#a9b3bd', '#c8bba5', '#b4a79b', '#b9c0b0', '#b7aea0'];
    [-1, 1].forEach(sd => {
      for (let i = 0; i < zs.length - 1; i++) {
        const z0 = zs[i], z1 = zs[i + 1], h = 7.2 + hash(i * 2 + (sd > 0 ? 5 : 0)) * 2.8, x = sd * GAP;
        const quad = (a0, a1, y0, y1, col) => {
          g.fillStyle = col; g.beginPath();
          [[a0, y0], [a0, y1], [a1, y1], [a1, y0]].forEach(([z, y], j) => { const [px, py] = P(x, y, z); j ? g.lineTo(px, py) : g.moveTo(px, py); });
          g.closePath(); g.fill();
        };
        quad(z0, z1 + 0.05, 0, h, tints[(i + (sd > 0 ? 3 : 0)) % tints.length]);
        quad(z0, z1 + 0.05, h - 0.6, h, 'rgba(0,0,0,0.10)');
        [[3.6, 5.4], [6.1, 7.7]].forEach(([y0, y1]) => {
          if (y1 > h - 0.2) return;
          [0.28, 0.72].forEach(f => { const c = z0 + (z1 - z0) * f, w = (z1 - z0) * 0.09; quad(c - w, c + w, y0, y1, '#6d7c89'); });
        });
        // Shop-fronts at street level, with one coloured door each.
        const c = z0 + (z1 - z0) * 0.5, w = (z1 - z0) * 0.12;
        if ((i + (sd > 0 ? 1 : 0)) % 3 === 0) quad(c - w, c + w, 0, 2.3, ['#8e3a45', '#2f6f78', '#3f6a55', '#a5772f'][(i + sd + 4) % 4]);
      }
    });
    // Haze: far things lose contrast.
    g.fillStyle = 'rgba(200,206,210,0.10)'; g.fillRect(0, 0, W, H);
  }

  // ---------- the row of shop fronts and town houses, 18 m away ----------
  const ROW = [
    { x0: -19, x1: -12.4, h: 8.5, wall: '#a47c6c', kind: 'house', door: '#3f6a55', roof: true },
    { x0: -12.4, x1: -7.7, h: 7.7, wall: '#cfc6b2', kind: 'shop', fascia: '#3b4a56', sign: '#d8cfba', door: '#2f6f78', awn: ['#d0a23e', '#efe7d2'], display: 0 },
    { x0: -7.7, x1: -GAP, h: 8.3, wall: '#a9b7a0', kind: 'shop', fascia: '#4a3a3d', sign: '#d9c9ae', door: '#7b3f4a', awn: ['#8e3a45', '#a24c57'], display: 1 },
    { x0: GAP, x1: 7.6, h: 8.9, wall: '#8fa0ae', kind: 'house', door: '#2f6f78', roof: true },
    { x0: 7.6, x1: 12.8, h: 7.6, wall: '#b08a78', kind: 'shop', fascia: '#33414a', sign: '#d4cab4', door: '#3f6a55', awn: ['#4f7a5c', '#e9e2cf'], display: 2 },
    { x0: 12.8, x1: 19, h: 8.4, wall: '#cdc4b0', kind: 'house', door: '#8e3a45', roof: false }
  ];
  const GOODS = ['#c9803f', '#e3c27a', '#b04a3a', '#7f9a5a', '#e6dcc8', '#a8623f', '#d9a44a'];

  function windowAt(k, cx, y0, y1, i) {
    const r = hash(i), r2 = hash(i + 50);
    k.rect(cx - 0.6, y0 - 0.12, cx + 0.6, y1 + 0.12, '#e5e1d5');
    const g = k.grad(y1, y0, '#8d9ba6', '#515d68'); k.rect(cx - 0.48, y0, cx + 0.48, y1, g);
    if (r > 0.45) k.rect(cx - 0.48, y0 + 0.2, cx - 0.48 + 0.34 * (0.6 + r2), y1, ['rgba(214,200,170,0.85)', 'rgba(190,150,150,0.8)', 'rgba(170,190,180,0.8)'][(r2 * 3) | 0]);
    k.rect(cx - 0.03, y0, cx + 0.03, y1, '#e5e1d5'); k.rect(cx - 0.48, (y0 + y1) / 2 - 0.03, cx + 0.48, (y0 + y1) / 2 + 0.03, '#e5e1d5');
    k.rect(cx - 0.68, y0 - 0.22, cx + 0.68, y0 - 0.12, '#cfcabd');
    if (r2 > 0.55) {   // flower box
      k.rect(cx - 0.5, y0 - 0.5, cx + 0.5, y0 - 0.22, '#6f5238');
      for (let j = 0; j < 6; j++) k.ell(cx - 0.42 + j * 0.17, y0 - 0.17, 0.085, 0.085, j % 3 === 0 ? '#d9577a' : j % 3 === 1 ? '#f0e8d8' : '#c9456a');
      k.rect(cx - 0.5, y0 - 0.26, cx + 0.5, y0 - 0.2, '#5d8a45');
    }
    if (r < 0.25) { k.rect(cx - 0.9, y0 - 0.1, cx - 0.62, y1 + 0.1, '#5d7a64'); k.rect(cx + 0.62, y0 - 0.1, cx + 0.9, y1 + 0.1, '#5d7a64'); }
  }

  function awning(k, g, x0, x1, y0, y1, cols) {
    const n = Math.max(2, Math.round((x1 - x0) / 0.42)), sw = (x1 - x0) / n, ym = y0 + (y1 - y0) * 0.45;
    k.rect(x0, y0 - 0.55, x1, y0, 'rgba(0,0,0,0.20)');
    for (let i = 0; i < n; i++) {
      const c = cols[i % 2];
      k.rect(x0 + i * sw, ym, x0 + (i + 1) * sw + 0.01, y1, shade(c, 0.07));
      k.rect(x0 + i * sw, y0 + 0.14, x0 + (i + 1) * sw + 0.01, ym, c);
      k.ell(x0 + (i + 0.5) * sw, y0 + 0.14, sw / 2, 0.14, c);
    }
    k.rect(x0, y1 - 0.05, x1, y1, 'rgba(255,255,255,0.18)');
  }

  function shop(k, g, b, i) {
    const { x0, x1 } = b, left = hash(i * 3) > 0.5, doorW = 1.15;
    const dx0 = left ? x0 + 0.4 : x1 - 0.4 - doorW, dx1 = dx0 + doorW;
    const wx0 = left ? dx1 + 0.3 : x0 + 0.4, wx1 = left ? x1 - 0.4 : dx0 - 0.3;
    k.rect(x0 + 0.1, 3.05, x1 - 0.1, 3.85, b.fascia); k.rect(x0 + 0.1, 3.05, x1 - 0.1, 3.12, 'rgba(255,255,255,0.2)');
    const mx = (x0 + x1) / 2; k.rect(mx - 1.1, 3.28, mx + 1.1, 3.62, b.sign);
    k.rect(mx - 0.8, 3.4, mx + 0.8, 3.44, 'rgba(60,50,40,0.5)'); k.rect(mx - 0.5, 3.48, mx + 0.5, 3.52, 'rgba(60,50,40,0.4)');
    // Display window: warm interior, shelves and goods, a faint reflection of the sky.
    k.rect(wx0 - 0.1, 0.5, wx1 + 0.1, 2.5, '#2c3338');
    k.rect(wx0, 0.6, wx1, 2.4, k.grad(2.4, 0.6, '#b2a58d', '#6a5f50'));
    [1.15, 1.7].forEach(y => k.rect(wx0, y, wx1, y + 0.05, '#4e4538'));
    for (let j = 0, x = wx0 + 0.2; x < wx1 - 0.25; j++, x += 0.3 + hash(i * 40 + j) * 0.2) {
      const col = GOODS[(i + j) % GOODS.length];
      [0.6, 1.2, 1.75].forEach((y, r) => { if (hash(i * 77 + j * 5 + r) > 0.3) k.ell(x, y + 0.14, 0.12, 0.1, GOODS[(i + j + r) % GOODS.length]); });
      k.ell(x, 0.78, 0.15, 0.12, col);
    }
    k.poly([[wx0 + 0.2, 0.6], [wx0 + 0.9, 0.6], [wx0 + 1.7, 2.4], [wx0 + 1.0, 2.4]], 'rgba(255,255,255,0.10)');
    k.rect(wx0 - 0.1, 2.3, wx1 + 0.1, 2.5, 'rgba(255,255,255,0.12)');
    k.rect((wx0 + wx1) / 2 - 0.04, 0.6, (wx0 + wx1) / 2 + 0.04, 2.4, '#2c3338');
    // Door and step.
    k.rect(dx0 - 0.1, 0, dx1 + 0.1, 2.35, '#2c3338'); k.rect(dx0, 0.08, dx1, 2.25, b.door);
    k.rect(dx0 + 0.15, 1.1, dx1 - 0.15, 2.1, k.grad(2.1, 1.1, '#8da0ac', '#5d6d79'));
    k.rect(dx0 + 0.15, 0.2, dx1 - 0.15, 0.6, shade(b.door, -0.18));
    k.ell(left ? dx1 - 0.2 : dx0 + 0.2, 1.0, 0.04, 0.04, '#d6b25a');
    k.rect(dx0 - 0.2, 0, dx1 + 0.2, 0.1, '#a9a69c');
    // A pot of flowers by the door.
    const px = left ? dx1 + 0.12 : dx0 - 0.12;
    k.poly([[px - 0.14, 0], [px + 0.14, 0], [px + 0.17, 0.4], [px - 0.17, 0.4]], '#8a5a3e');
    k.ell(px, 0.55, 0.2, 0.2, '#5d8a45'); k.ell(px - 0.1, 0.62, 0.05, 0.05, '#d9577a'); k.ell(px + 0.08, 0.6, 0.05, 0.05, '#f0e8d8'); k.ell(px, 0.7, 0.05, 0.05, '#d9577a');
    awning(k, g, x0 + 0.2, x1 - 0.2, 2.35, 3.0, b.awn);
  }

  function house(k, g, b, i) {
    const { x0, x1 } = b, w = x1 - x0, dc = x0 + w * (0.3 + hash(i) * 0.4);
    // Ground-floor windows on both sides of the front door.
    [[x0 + w * 0.5 * 0.5 - 0.0, 0], [x0 + w * 0.85, 1]].forEach(([wx], j) => {
      const cx = dc < (x0 + x1) / 2 ? (j ? x0 + w * 0.85 : (dc + x0 + w * 0.5) / 2 + w * 0.2) : (j ? x0 + w * 0.15 : (dc + x0) / 2);
      if (Math.abs(cx - dc) < 1.1 || cx - 0.7 < x0 || cx + 0.7 > x1) return;
      windowAt(k, cx, 0.9, 2.7, i * 9 + j + 20);
    });
    k.rect(dc - 0.8, 0, dc + 0.8, 0.28, '#a9a69c'); k.rect(dc - 0.7, 0.28, dc + 0.7, 0.5, '#b8b5ab');
    k.rect(dc - 0.62, 0.5, dc + 0.62, 2.85, '#e5e1d5');
    k.rect(dc - 0.5, 0.5, dc + 0.5, 2.55, b.door); k.ell(dc, 2.55, 0.5, 0.35, b.door);
    k.rect(dc - 0.3, 1.4, dc + 0.3, 2.45, shade(b.door, -0.15)); k.rect(dc - 0.3, 0.7, dc + 0.3, 1.3, shade(b.door, -0.15));
    k.rect(dc - 0.04, 0.5, dc + 0.04, 2.9, 'rgba(0,0,0,0.25)');
    k.ell(dc + 0.34, 1.35, 0.045, 0.045, '#d6b25a');
    k.poly([[dc - 0.75, 3.0], [dc + 0.75, 3.0], [dc + 0.62, 2.85], [dc - 0.62, 2.85]], '#cfcabd');
    k.rect(dc - 0.8, 2.95, dc + 0.8, 3.1, '#d8d3c6');
  }

  function building(k, g, b, i) {
    const { x0, x1, h, wall } = b, w = x1 - x0;
    if (b.roof) k.poly([[x0 - 0.2, h + 0.1], [(x0 + x1) / 2, h + 2.4], [x1 + 0.2, h + 0.1]], '#6c6f78');
    else k.rect(x0 + 0.3, h, x1 - 0.3, h + 0.7, wall);
    k.rect(x0 - 0.06, 0, x1 + 0.06, h, wall);
    k.rect(x1 - 0.4, 0, x1 + 0.06, h, 'rgba(0,0,0,0.09)');
    k.rect(x0 - 0.06, 0, x0 + 0.14, h, 'rgba(255,255,255,0.10)');
    k.rect(x0 - 0.18, h - 0.28, x1 + 0.18, h + 0.12, shade(wall, 0.14));
    k.rect(x0, h - 0.7, x1, h - 0.28, 'rgba(0,0,0,0.10)');
    k.rect(x0 - 0.06, 0, x1 + 0.06, 0.45, shade(wall, -0.22));
    const cols = Math.max(2, Math.round(w / 1.95)), pitch = w / cols;
    [[3.9, 5.6], [6.4, 8.1]].forEach(([y0, y1], f) => {
      if (y1 + 0.5 > h) return;
      for (let j = 0; j < cols; j++) windowAt(k, x0 + pitch * (j + 0.5), y0, y1, i * 31 + f * 7 + j);
    });
    k.rect(x0 + 0.1, 3.8 - 0.16, x1 - 0.1, 3.8 - 0.08, 'rgba(0,0,0,0.10)');
    (b.kind === 'shop' ? shop : house)(k, g, b, i);
    k.rect(x1 - 0.32, 0, x1 - 0.2, h - 0.3, '#4a4f55');                // drainpipe
    if (b.roof) k.ell((x0 + x1) / 2, h + 1.0, 0.4, 0.4, '#e5e1d5');   // attic window
  }

  function facade(g, v) {
    road(g, v);
    const k = kit(g, v, 18);   // the layer sits at 18 m, the shop fronts (the road on it runs from 6 to 18 m)
    ROW.forEach((b, i) => building(k, g, b, i));
    // The side street's edge: a shaded strip where the near walls turn the corner.
    k.rect(-GAP - 0.25, 0, -GAP, 8.3, 'rgba(0,0,0,0.12)'); k.rect(GAP, 0, GAP + 0.25, 8.9, 'rgba(0,0,0,0.12)');
  }

  // The road and the far pavement (6 to 18 m) go on the shop fronts' layer: one fewer layer to blur.
  function road(g, v) {
    const { P, W, H } = v, Z = 18, k = kit(g, v, Z);
    const y = z => P(0, 0, z)[1], yh = (z, m) => P(0, m, z)[1];
    // Far pavement (15 to 18 m), its kerb, then the asphalt down to the bottom of the frame.
    g.fillStyle = '#b4b1a8'; g.fillRect(0, y(18) - 1, W, yh(15, 0.13) - y(18) + 2);
    for (let x = -24; x < 24; x += 0.6) { const [ax, ay] = P(x, 0, 18), [bx, by] = P(x, 0, 15); g.strokeStyle = 'rgba(0,0,0,0.06)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    g.fillStyle = '#cbc8bf'; g.fillRect(0, yh(15, 0.13), W, y(15) - yh(15, 0.13) + 0.5);
    g.fillStyle = '#6f7378'; g.fillRect(0, y(15), W, H - y(15));
    const asph = g.createLinearGradient(0, y(15), 0, H); asph.addColorStop(0, 'rgba(255,255,255,0.05)'); asph.addColorStop(1, 'rgba(0,0,0,0.10)');
    g.fillStyle = asph; g.fillRect(0, y(15), W, H - y(15));
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y(15), W, Math.max(1.5, y(14.7) - y(15)));
    // Lane markings: edge lines, a dashed centre line, a zebra crossing.
    const strip = (x0, x1, z0, z1, col) => {
      g.fillStyle = col; g.beginPath();
      [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].forEach(([x, z], i) => { const [px, py] = P(x, 0, z); i ? g.lineTo(px, py) : g.moveTo(px, py); });
      g.closePath(); g.fill();
    };
    strip(-40, 40, 14.3, 14.45, '#d8d6cc'); strip(-40, 40, 6.55, 6.75, '#d8d6cc');
    for (let x = -30; x < 30; x += 5) strip(x, x + 2.4, 10.45, 10.62, '#d8d6cc');
    // Zebra bars run along the traffic (long in x) and are stacked across the road (in z), 9 bars of 0.5 m.
    for (let j = 0; j < 9; j++) strip(0.9, 3.9, 7.0 + j * 0.8, 7.5 + j * 0.8, 'rgba(226,224,214,0.92)');
    // Patches, a drain and a manhole cover.
    strip(-9, -6.5, 8.2, 8.6, 'rgba(0,0,0,0.10)'); strip(8, 11, 12.2, 12.5, 'rgba(0,0,0,0.09)'); strip(-14, -11.5, 12.9, 13.1, 'rgba(0,0,0,0.08)');
    const [mx, my] = P(-6.2, 0, 12.0), ry = Math.abs(P(0, 0, 11.6)[1] - P(0, 0, 12.4)[1]) / 2;
    g.fillStyle = '#4f5256'; g.beginPath(); g.ellipse(mx, my, v.S(0.35, 12), ry, 0, 0, 7); g.fill();
    // Bollards along the far kerb and a bin.
    for (let x = -17; x < 18; x += 3.5) {
      if (Math.abs(x) < GAP + 0.3) continue;
      k.rect(x - 0.07, 0, x + 0.07, 0.85, '#3a3f44'); k.ell(x, 0.85, 0.07, 0.05, '#3a3f44'); k.rect(x - 0.07, 0.62, x + 0.07, 0.7, '#d6cfa8');
    }
    k.rect(8.2, 0, 8.75, 0.95, '#4b5a4f'); k.ell(8.475, 0.95, 0.275, 0.09, '#3d4a41');
  }

  // ---------- a small car passing at 10 m, going left to right ----------
  function car(g, v) {
    const Z = 10, cx = -2.6, k = kit(g, v, Z, cx), p = (a, b) => v.P(cx + a, b, Z), s = m => v.S(m, Z);
    const body = '#5f86a8', P2 = pts => { g.beginPath(); pts.forEach(([a, b], i) => { const [px, py] = p(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); };
    const [sx, sy] = p(0, 0); g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.ellipse(sx, sy, s(2.0), s(0.12), 0, 0, 7); g.fill();
    const shape = [[-1.85, 0.32], [-1.85, 0.88], [-1.55, 0.98], [-1.0, 1.43], [0.4, 1.46], [0.95, 0.9], [1.75, 0.82], [1.88, 0.58], [1.85, 0.32]];
    g.fillStyle = k.grad(1.46, 0.3, shade(body, 0.1), shade(body, -0.12)); P2(shape); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.14)'; P2([[-1.85, 0.32], [1.85, 0.32], [1.85, 0.45], [-1.85, 0.45]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.14)'; P2([[-1.55, 0.98], [-1.0, 1.43], [0.4, 1.46], [0.95, 0.9], [0.9, 0.86], [-1.5, 0.94]]); g.fill();
    // Windows with a hint of the driver.
    g.fillStyle = k.grad(1.38, 0.98, '#8fa1ad', '#4b5560');
    P2([[-1.45, 1.0], [-0.98, 1.37], [-0.12, 1.38], [-0.12, 1.0]]); g.fill();
    P2([[0.0, 1.0], [0.0, 1.38], [0.37, 1.4], [0.8, 1.0]]); g.fill();
    k.ell(0.18, 1.2, 0.1, 0.12, '#2f2c30'); k.ell(0.18, 1.34, 0.1, 0.07, '#1f1c1d');
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = Math.max(1, s(0.02));
    [[-0.06, 1.38, -0.06, 0.5], [0.95, 0.9, 0.88, 0.45], [-1.0, 1.4, -1.02, 0.5]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(...p(a, b)); g.lineTo(...p(c, d)); g.stroke(); });
    k.rect(0.45, 0.88, 0.75, 0.93, '#c8c8c4'); k.rect(-0.55, 0.88, -0.25, 0.93, '#c8c8c4');   // door handles
    k.poly([[0.82, 0.98], [1.0, 1.02], [1.0, 1.1], [0.84, 1.08]], shade(body, -0.2));            // mirror
    k.rect(1.78, 0.62, 1.88, 0.78, '#f1ecd0'); k.rect(-1.86, 0.62, -1.8, 0.82, '#a83a34');        // lamps
    k.rect(1.8, 0.4, 1.9, 0.46, '#d8d6cc'); k.rect(-1.9, 0.4, -1.8, 0.46, '#d8d6cc');             // bumpers
    // Wheels.
    [-1.2, 1.2].forEach(a => {
      k.ell(a, 0.32, 0.38, 0.38, '#25272a');
      k.ell(a, 0.3, 0.31, 0.31, '#16171a'); k.ell(a, 0.3, 0.19, 0.19, '#b9bcbf'); k.ell(a, 0.3, 0.12, 0.12, '#8d9195'); k.ell(a, 0.3, 0.035, 0.035, '#55585c');
    });
  }

  // ---------- the near pavement, from the kerb at 6 m to the bottom of the frame ----------
  function pavement(g, v) {
    const { P, W, H } = v, Z = 6, y6 = P(0, 0, 6)[1];
    // Kerb face, then paving slabs in perspective.
    g.fillStyle = '#c3c0b6'; g.fillRect(0, P(0, 0.14, 6)[1] - 1, W, y6 - P(0, 0.14, 6)[1] + 1);
    g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(0, y6 - 1.2, W, 1.2);
    const gr = g.createLinearGradient(0, y6, 0, H); gr.addColorStop(0, '#aeaba2'); gr.addColorStop(1, '#9a978f');
    g.fillStyle = gr; g.fillRect(0, y6, W, H - y6 + 1);
    g.strokeStyle = 'rgba(40,36,30,0.16)'; g.lineWidth = Math.max(1, v.S(0.012, Z));
    const lo = Math.floor((-120 - W / 2) / v.scale * 6 / 0.6 + v.sc.aim.x * 10), hi = Math.ceil((W + 120 - W / 2) / v.scale * 6 / 0.6 + v.sc.aim.x * 10);
    g.beginPath();
    for (let j = Math.max(-60, lo - 2); j <= Math.min(60, hi + 2); j++) { const [ax, ay] = P(j * 0.6, 0, 6), [bx, by] = P(j * 0.6, 0, 0.35); g.moveTo(ax, ay); g.lineTo(bx, by); }
    for (let z = 6 - 0.6; z > 0.3; z -= 0.6) { const yy = P(0, 0, z)[1]; if (yy < H + 5) { g.moveTo(0, yy); g.lineTo(W, yy); } }
    g.stroke();
    // A few darker slabs and stains so the paving isn't a perfect grid.
    for (let i = 0; i < 14; i++) {
      const x = -6 + i * 0.95 + hash(i) * 0.3, z = 5.6 - hash(i + 20) * 4.2;
      const [ax, ay] = P(x, 0, z), [bx, by] = P(x + 0.6, 0, z - 0.6);
      g.fillStyle = `rgba(${hash(i + 3) > 0.5 ? '70,64,56' : '255,250,240'},${0.05 + hash(i + 9) * 0.05})`; g.fillRect(ax, by, bx - ax, ay - by);
    }
  }

  // ---------- the walker, 5 m, a woman in a mustard coat, left to right ----------
  function walker(g, v) {
    const Z = 5, xm = 0.05, k = kit(g, v, Z), p = (a, b) => v.P(xm + a, b, Z), s = m => v.S(m, Z);
    const skin = ['#b27a58', '#8d5c42'], coat = ['#c99a3a', '#a57c2c'], hair = '#2a1b16';
    const path = pts => { g.beginPath(); pts.forEach(([a, b], i) => { const [px, py] = p(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); }); };
    const limb = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(1, s(w)); g.lineCap = 'round'; g.lineJoin = 'round'; path(pts); g.stroke(); };
    const shoe = pts => { g.fillStyle = '#ece8df'; path(pts); g.closePath(); g.fill(); g.strokeStyle = '#8a867c'; g.lineWidth = Math.max(0.8, s(0.012)); g.stroke(); };
    // Soft shadow on the pavement (overcast: faint and wide).
    const [fx, fy] = p(0.02, 0); g.fillStyle = 'rgba(30,28,24,0.16)'; g.beginPath(); g.ellipse(fx, fy, s(0.5), s(0.07), 0, 0, 7); g.fill();
    // Far arm and back leg first, in shade.
    limb([[-0.04, 1.34], [-0.14, 1.08], [-0.2, 0.9]], 0.095, coat[1]);
    const [hx0, hy0] = p(-0.2, 0.86); g.fillStyle = skin[1]; g.beginPath(); g.arc(hx0, hy0, s(0.036), 0, 7); g.fill();
    limb([[-0.04, 0.8], [-0.14, 0.45], [-0.27, 0.15]], 0.115, '#232c42');
    shoe([[-0.34, 0.17], [-0.25, 0.22], [-0.13, 0.08], [-0.09, 0.03], [-0.15, 0.018], [-0.32, 0.11]]);
    limb([[0.03, 0.8], [0.12, 0.45], [0.19, 0.14]], 0.12, '#2d3a55');
    shoe([[0.12, 0.2], [0.25, 0.2], [0.33, 0.085], [0.36, 0.03], [0.1, 0.018], [0.11, 0.1]]);
    g.strokeStyle = '#a9a59b'; g.lineWidth = Math.max(0.8, s(0.02)); path([[0.1, 0.03], [0.36, 0.035]]); g.stroke();
    // Coat: lit left, shaded right and underneath, belt and collar.
    const body = [[-0.07, 1.45], [-0.15, 1.42], [-0.2, 1.37], [-0.23, 1.22], [-0.25, 0.95], [-0.28, 0.66], [0.21, 0.64], [0.18, 0.95], [0.15, 1.22], [0.125, 1.39], [0.07, 1.45]];
    g.fillStyle = coat[0]; path(body); g.closePath(); g.fill();
    g.save(); path(body); g.closePath(); g.clip();
    g.fillStyle = coat[1]; g.fillRect(p(0.06, 0)[0], p(0, 1.6)[1], s(0.3), s(1.1));
    g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(p(-0.3, 0)[0], p(0, 0.82)[1], s(0.6), s(0.2));
    g.fillStyle = '#8f6c22'; g.fillRect(p(-0.3, 0)[0], p(0, 1.06)[1], s(0.6), s(0.06));
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.moveTo(...p(-0.1, 1.0)); g.lineTo(...p(-0.06, 0.65)); g.lineTo(...p(-0.01, 0.65)); g.lineTo(...p(-0.04, 1.0)); g.fill();
    g.restore();
    g.fillStyle = '#d2a747'; path([[0.0, 1.45], [0.1, 1.41], [0.115, 1.3], [0.03, 1.36]]); g.closePath(); g.fill();
    g.fillStyle = '#d6b25a'; g.beginPath(); g.arc(...p(0.1, 1.06), s(0.02), 0, 7); g.fill();
    // Near arm swinging forward with a cream tote bag.
    limb([[-0.02, 1.35], [0.09, 1.1], [0.15, 0.93]], 0.1, coat[0]);
    limb([[0.09, 1.1], [0.15, 0.93]], 0.1, coat[1]);
    const [hx1, hy1] = p(0.16, 0.89); g.fillStyle = skin[0]; g.beginPath(); g.arc(hx1, hy1, s(0.038), 0, 7); g.fill();
    limb([[0.16, 0.9], [0.14, 0.84]], 0.02, '#8a8068');
    g.fillStyle = '#e5dcc6'; path([[0.04, 0.84], [0.3, 0.84], [0.32, 0.52], [0.05, 0.5]]); g.closePath(); g.fill();
    g.fillStyle = '#7b9a86'; path([[0.045, 0.74], [0.305, 0.74], [0.31, 0.68], [0.048, 0.67]]); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.12)'; path([[0.22, 0.84], [0.3, 0.84], [0.32, 0.52], [0.23, 0.51]]); g.closePath(); g.fill();
    // Neck and scarf.
    g.fillStyle = skin[1]; g.fillRect(p(-0.04, 0)[0], p(0, 1.53)[1], s(0.085), s(0.12));
    g.fillStyle = '#36646c'; g.beginPath(); g.ellipse(...p(0.0, 1.44), s(0.088), s(0.048), -0.1, 0, 7); g.fill();
    g.fillStyle = '#2b5259'; path([[0.05, 1.43], [0.115, 1.4], [0.13, 1.14], [0.07, 1.17]]); g.closePath(); g.fill();
    g.fillStyle = '#d9d1bd'; path([[0.075, 1.3], [0.125, 1.28], [0.128, 1.24], [0.077, 1.26]]); g.closePath(); g.fill();
    // Hair behind the face: a mass of curls.
    g.fillStyle = hair; g.beginPath(); g.ellipse(...p(-0.03, 1.67), s(0.1), s(0.09), 0, 0, 7); g.fill(); const hp = (a, b) => p(a, b);
    blob(g, [[-0.115, 1.5], [-0.135, 1.6], [-0.115, 1.71], [-0.04, 1.775], [0.05, 1.77], [0.07, 1.7], [-0.02, 1.68], [-0.06, 1.55]].map(([a, b]) => hp(a, b))); g.fill();
    for (let i = 0; i < 16; i++) {
      const a = 0.25 + i * 0.255, rr = 0.118 + hash(i) * 0.02, [px, py] = p(-0.03 + Math.cos(a) * rr, 1.665 + Math.sin(a) * (rr + 0.01));
      g.fillStyle = i % 4 === 0 ? '#3b2a22' : hair; g.beginPath(); g.arc(px, py, s(0.034 + hash(i + 5) * 0.012), 0, 7); g.fill();
    }
    // Face in profile, lit from the left, shaded towards the front.
    const face = [[-0.085, 1.72], [0.0, 1.76], [0.06, 1.728], [0.081, 1.68], [0.087, 1.645], [0.118, 1.598], [0.096, 1.586], [0.097, 1.566], [0.088, 1.548], [0.083, 1.525], [0.06, 1.503], [0.0, 1.492], [-0.05, 1.53], [-0.092, 1.6]];
    const fg = g.createLinearGradient(...p(-0.09, 0), ...p(0.12, 0)); fg.addColorStop(0, skin[0]); fg.addColorStop(0.6, skin[0]); fg.addColorStop(1, skin[1]);
    g.fillStyle = fg; blob(g, face.map(([a, b]) => hp(a, b))); g.fill();
    g.fillStyle = 'rgba(205,110,100,0.25)'; g.beginPath(); g.ellipse(...p(0.045, 1.575), s(0.03), s(0.022), 0, 0, 7); g.fill();     // cheek
    // Front hair cap and the curl at the temple.
    g.fillStyle = hair; blob(g, [[-0.095, 1.69], [-0.07, 1.765], [0.02, 1.79], [0.085, 1.74], [0.08, 1.705], [0.04, 1.718], [-0.02, 1.7], [-0.05, 1.64]].map(([a, b]) => hp(a, b))); g.fill();
    g.beginPath(); g.arc(...p(0.07, 1.72), s(0.026), 0, 7); g.fill();
    // Ear with a small gold hoop.
    g.fillStyle = skin[1]; g.beginPath(); g.ellipse(...p(-0.012, 1.595), s(0.02), s(0.03), 0.1, 0, 7); g.fill();
    g.strokeStyle = '#d6b25a'; g.lineWidth = Math.max(0.8, s(0.008)); g.beginPath(); g.arc(...p(-0.012, 1.55), s(0.016), 0, 7); g.stroke();
    // Eye, brow, nose, lips.
    g.fillStyle = '#efe8dc'; g.beginPath(); g.ellipse(...p(0.062, 1.635), s(0.0135), s(0.0085), 0, 0, 7); g.fill();
    g.fillStyle = '#1d1411'; g.beginPath(); g.arc(...p(0.068, 1.635), s(0.0072), 0, 7); g.fill();
    g.strokeStyle = '#1d1411'; g.lineWidth = Math.max(1, s(0.006)); g.beginPath(); g.moveTo(...p(0.047, 1.648)); g.quadraticCurveTo(...p(0.062, 1.653), ...p(0.081, 1.646)); g.stroke();
    g.beginPath(); g.moveTo(...p(0.049, 1.65)); g.lineTo(...p(0.043, 1.644)); g.stroke();
    g.strokeStyle = 'rgba(70,40,30,0.55)'; g.lineWidth = Math.max(1, s(0.006));
    g.beginPath(); g.moveTo(...p(0.095, 1.592)); g.quadraticCurveTo(...p(0.085, 1.584), ...p(0.078, 1.59)); g.stroke();
    g.beginPath(); g.moveTo(...p(0.075, 1.595)); g.quadraticCurveTo(...p(0.078, 1.612), ...p(0.088, 1.62)); g.stroke();
    g.fillStyle = '#8a4a46'; g.beginPath(); g.ellipse(...p(0.088, 1.558), s(0.011), s(0.0065), 0.1, 0, 7); g.fill();
    g.fillStyle = '#a45a54'; g.beginPath(); g.ellipse(...p(0.082, 1.543), s(0.011), s(0.007), 0.2, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,20,20,0.6)'; g.lineWidth = Math.max(0.8, s(0.004)); g.beginPath(); g.moveTo(...p(0.093, 1.551)); g.lineTo(...p(0.07, 1.55)); g.stroke();
    // Jaw shadow onto the scarf.
    g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(...p(0.0, 1.475), s(0.06), s(0.014), 0, 0, 7); g.fill();
  }

  // ---------- a lamp post and a bollard, 2 m away on the near pavement ----------
  function lamp(g, v) {
    const Z = 2.2, px0 = -0.62, k = kit(g, v, Z);
    // Cast-iron post: fluted foot, ring, shaft shaded on the right, then a bracket arm and a flower basket.
    k.poly([[px0 - 0.14, 0], [px0 + 0.14, 0], [px0 + 0.09, 0.45], [px0 - 0.09, 0.45]], '#2c4439');
    k.rect(px0 - 0.12, 0.42, px0 + 0.12, 0.5, '#35503f'); k.rect(px0 - 0.075, 0.5, px0 + 0.075, 5.2, '#38554a');
    k.rect(px0 + 0.015, 0.5, px0 + 0.075, 5.2, 'rgba(0,0,0,0.25)'); k.rect(px0 - 0.075, 0.5, px0 - 0.05, 5.2, 'rgba(255,255,255,0.12)');
    [1.25, 2.55].forEach(y => { k.rect(px0 - 0.1, y, px0 + 0.1, y + 0.06, '#2c4439'); k.rect(px0 - 0.1, y + 0.06, px0 + 0.1, y + 0.08, 'rgba(255,255,255,0.12)'); });
    k.line([[px0, 2.55], [px0 + 0.22, 2.5], [px0 + 0.38, 2.42]], '#2c4439', 0.04);
    k.line([[px0 + 0.1, 2.48], [px0 + 0.16, 2.32], [px0 + 0.26, 2.4]], '#2c4439', 0.022);
    const bx = px0 + 0.38;
    k.line([[bx, 2.42], [bx - 0.15, 2.18]], '#2c4439', 0.012); k.line([[bx, 2.42], [bx + 0.15, 2.18]], '#2c4439', 0.012);
    // Basket: coir liner, green trailing leaves, flowers on top.
    for (let i = 0; i < 7; i++) k.ell(bx - 0.18 + i * 0.06, 2.04 - hash(i) * 0.05, 0.04, 0.07, i % 2 ? '#4c7a3a' : '#5d8a45', 0.2);
    k.poly([[bx - 0.18, 2.18], [bx + 0.18, 2.18], [bx + 0.12, 2.06], [bx - 0.12, 2.06]], '#7a5c3a');
    k.rect(bx - 0.19, 2.16, bx + 0.19, 2.2, '#3a3f3a');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI, fx = bx + Math.cos(a) * 0.19, fy = 2.24 + Math.sin(a) * 0.1 + hash(i + 1) * 0.04;
      k.ell(fx, fy, 0.065, 0.06, i % 4 === 0 ? '#5d8a45' : ['#d9577a', '#f0e8d8', '#8a5fb0', '#e8c34a'][i % 4]);
    }
    for (let i = 0; i < 5; i++) k.ell(bx - 0.1 + i * 0.05, 2.31 + hash(i + 7) * 0.04, 0.05, 0.05, ['#e8c34a', '#d9577a', '#f0e8d8', '#8a5fb0', '#d9577a'][i]);
    // Bollard, right of the frame centre at 18 mm.
    const bl = 0.95;
    k.rect(bl - 0.1, 0, bl + 0.1, 0.9, '#3d4540'); k.ell(bl, 0.9, 0.1, 0.07, '#4a534d'); k.rect(bl + 0.03, 0, bl + 0.1, 0.9, 'rgba(0,0,0,0.25)');
    k.rect(bl - 0.1, 0.66, bl + 0.1, 0.76, '#d8d2b8'); k.rect(bl - 0.12, 0, bl + 0.12, 0.06, '#2f3632');
    k.rect(bl - 0.1, 0.1, bl - 0.075, 0.9, 'rgba(255,255,255,0.12)');
  }

  Lab.addScene({
    id: 'street', name: 'City street', preset: 'street',
    blurb: 'A walker crosses a town street under overcast light: a fast enough shutter freezes the walk, a slow one smears it.',
    light: 'Overcast daylight', ev: 12, camH: 1.6, aim: { x: 0, y: 0 },
    sky: ['#9fa9b2', '#d4d9dc'], ghosts: false,
    layers: [
      { id: 'tower', Z: 150, draw: endOfStreet },
      { id: 'facade', Z: 18, draw: facade, target: 'shops' },
      { id: 'car', Z: 10, draw: car, motion: { v: 10 } },
      { id: 'pavement', Z: 6, draw: pavement, target: 'walker' },
      { id: 'walker', Z: 5, draw: walker, motion: { v: 1.4 } },
      { id: 'lamp', Z: 2.2, draw: lamp }
    ],
    targets: {
      lamp: { label: 'Lamp post (2.2 m)', at: [-0.62, 1.6, 2.2] },
      walker: { label: 'Walker (5 m)', at: [0.05, 1.58, 5] },
      car: { label: 'Car (10 m)', at: [-2.6, 1.0, 10] },
      shops: { label: 'Shop fronts (18 m)', at: [-4.3, 2.6, 18] },
      tower: { label: 'Church tower (150 m)', at: [TOWER_X, 8, 150] }
    },
    focus: 'walker',
    moving: { layer: 'walker', label: 'Walker', speed: 'walking at about 5 km/h' },
    shots: [
      { id: 'freeze', name: 'Freeze the walker', set: { shutter: '250X', aperture: 'A', iso: 'A', autoIso: 'AUTO1', focal: 23, focus: 'walker' },
        why: '1/250 s freezes someone walking past. Overcast daylight leaves plenty of light for it, at ISO 125.' },
      { id: 'motion', name: 'Show the movement', set: { shutter: '15', aperture: 16, iso: 125, focal: 23, focus: 'walker', support: 'tripod' },
        why: 'On a tripod at 1/15 s the walker and the car smear while the street stays sharp. f/16 and ISO 125 stop the picture coming out too bright.' }
    ]
  });
})();
