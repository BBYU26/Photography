// Golden-hour portrait (no preset): a person at 2.5 m in low warm sun from behind and to the right, a
// clipped hedge at 8 m, trees at 25 m with sunlit leaves that turn into bokeh balls, buildings at
// 200 m and a leafy branch at 1 m in the top-left corner. The sun sits to the right of the frame,
// so hair and shoulders get a rim of light while the face is lit by the warm sky.
(function () {
  'use strict';
  const Lab = window.Lab;

  // Small integer hash: the same index always gives the same 0..1 number (no Math.random).
  const hash = (i, k) => {
    let n = (Math.imul(i + 1, 374761393) + Math.imul(k + 7, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  };

  // A soft elliptical smudge of colour: how light and shade sit on skin.
  function soft(g, x, y, rx, ry, rgb, a) {
    g.save(); g.translate(x, y); g.scale(Math.max(0.5, rx), Math.max(0.5, ry));
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }

  // Distant buildings, hazy in the warm light: dim fronts, a lit edge on the sun side.
  function buildings(g, v) {
    const { P, S, W } = v, Z = 200;
    const [, base] = P(0, 0, Z);
    let x = -150, i = 0;
    while (x < 150) {
      const w = 14 + hash(i, 1) * 16, h = 14 + hash(i, 2) * 26 + (x > 6 && x < 30 ? 8 : 0);
      const [x0, y0] = P(x, h, Z), [x1] = P(x + w, 0, Z);
      if (x1 > -20 && x0 < W + 20) {
        const bw = x1 - x0;
        g.fillStyle = '#b39683'; g.fillRect(x0, y0, bw, base - y0);
        g.fillStyle = 'rgba(70,50,60,0.18)'; g.fillRect(x0, y0, bw * 0.35, base - y0);
        g.fillStyle = '#f0c995'; g.fillRect(x1 - Math.max(1, bw * 0.08), y0, Math.max(1, bw * 0.08), base - y0);
        g.fillStyle = '#9d8374'; g.fillRect(x0 - 1, y0 - S(1.2, Z), bw + 2, S(1.2, Z));
        // Windows: dull glass with a few catching the low sun.
        const ww = Math.max(1, S(1.4, Z)), wh = Math.max(1, S(1.7, Z));
        for (let fy = 3; fy < h - 2; fy += 3.4) for (let fx = 2; fx < w - 3; fx += 3.2) {
          const [wx, wy] = P(x + fx, fy + 1.7, Z);
          g.fillStyle = hash(i * 31 + (fy | 0), (fx * 7) | 0) > 0.82 ? '#f2c68a' : '#7a7487';
          g.fillRect(wx, wy, ww, wh);
        }
      }
      x += w + 1 + hash(i, 3) * 6; i++;
    }
  }

  // A row of big trees: dark where we see them from the front, bright on the edge facing the sun.
  // The gap on the right lets the sky and the buildings through.
  function trees(g, v) {
    const { P, S, W } = v, Z = 25;
    const cs = [-36, -31.5, -27, -22.5, -18, -13.5, -9, -4.5, -1.5, 14, 18.5, 23, 27.5, 32, 36];
    const sun = 6.5;
    const ok = (bx, r) => { const [px] = P(bx, 0, Z); return px > -S(r, Z) && px < W + S(r, Z); };
    const blob = (bx, by, r, col) => {
      if (!ok(bx, r)) return;
      const [px, py] = P(bx, by, Z); g.fillStyle = col; g.beginPath(); g.arc(px, py, S(r, Z), 0, 7); g.fill();
    };
    cs.forEach((c, i) => {
      const tx = c + (hash(i, 1) - 0.5) * 1.6, tw = 0.5 + hash(i, 2) * 0.3;
      if (ok(tx, 1)) {
        const [a, ay] = P(tx - tw / 2, 5.5, Z), [b, by] = P(tx + tw / 2, 0, Z);
        g.fillStyle = '#2b1f16'; g.fillRect(a, ay, b - a, by - ay);
        g.fillStyle = '#9a6a38'; g.fillRect(b - Math.max(1, (b - a) * 0.18), ay, Math.max(1, (b - a) * 0.18), by - ay);
      }
    });
    cs.forEach((c, i) => {
      const cy = 5.4 + hash(i, 3) * 1.4, side = c < sun ? 1 : -1;
      for (let j = 0; j < 7; j++) blob(c + (hash(i, j + 10) - 0.5) * 6, cy + (hash(i, j + 20) - 0.5) * 4.6, 2.3 + hash(i, j + 30) * 1.6, '#243319');
      blob(c - 1.6, 2.7, 2.1, '#223017'); blob(c + 1.8, 2.5, 2.2, '#26351a'); blob(c, 1.6, 2.0, '#202c16');
      for (let j = 0; j < 7; j++) blob(c + (hash(i, j + 40) - 0.5) * 5, cy + (hash(i, j + 50) - 0.5) * 3.8, 1.2 + hash(i, j + 60) * 1.0, '#38511f');
      // Fine leaf clumps break up the big shapes; the sunward edge gets small bright ones.
      for (let j = 0; j < 36; j++) blob(c + (hash(i, j + 100) - 0.5) * 7, cy + (hash(i, j + 140) - 0.5) * 6, 0.3 + hash(i, j + 180) * 0.35, hash(i, j + 220) > 0.5 ? '#1c2a12' : '#2e4519');
      for (let j = 0; j < 16; j++) {
        const a = (hash(i, j + 260) - 0.5) * 2.4;
        blob(c + side * 3.3 * Math.cos(a) * (0.75 + 0.25 * hash(i, j + 300)), cy + 3.3 * Math.sin(a) + 0.4, 0.22 + hash(i, j + 340) * 0.35, j % 3 ? '#b9b94e' : '#7f8f33');
      }
    });
  }

  // Sun glinting through the leaves: tiny bright points that become bokeh balls when out of focus.
  function glints(g, v) {
    const { P, S, W, H } = v, Z = 25;
    for (let i = 0; i < 64; i++) {
      // Most glints sit in the patch of foliage that shows at 135 mm, the rest are spread wider.
      const near = i < 40, far = i >= 56;
      const xm = near ? -4.6 + 6.8 * hash(i, 1) : far ? 14 + 10 * hash(i, 1) : -13 + 13 * hash(i, 1);
      const ym = near ? 2.0 + 1.9 * hash(i, 2) : 1.9 + 4.4 * Math.pow(hash(i, 2), 1.5);
      const [px, py] = P(xm, ym, Z);
      const bulb = Math.max(1.2, S(0.04 + hash(i, 3) * 0.05, Z));
      const d = Math.max(bulb, v.disc(Z));
      if (px < -d || px > W + d || py < -d || py > H + d) continue;
      v.bulb(px, py, d);
      const a = Math.min(1, Math.max(0.34, (bulb / d) ** 2 * 3));
      const warm = hash(i, 4) > 0.5;
      g.fillStyle = warm ? `rgba(255,214,130,${a})` : `rgba(255,240,200,${a})`;
      g.beginPath(); g.arc(px, py, d / 2, 0, 7); g.fill();
      if (d > 7) { g.strokeStyle = warm ? `rgba(255,228,160,${a * 0.9})` : `rgba(255,248,222,${a * 0.9})`; g.lineWidth = Math.max(1, d * 0.06); g.stroke(); }
    }
  }

  // Clipped hedge with a low lawn in front of it. Its top edge is lit by the low sun.
  function hedge(g, v) {
    const { P, S, W, H } = v, Z = 8;
    const top = x => 1.64 + 0.15 * Math.sin(x * 0.9 + 0.7) + 0.08 * Math.sin(x * 2.3 + 1.1) + 0.05 * Math.sin(x * 5.1);
    const [, base] = P(0, 0, Z);
    // Lawn from the hedge's foot to the bottom of the frame, with the hedge's shadow falling towards us.
    const lawn = g.createLinearGradient(0, base, 0, base + Math.max(60, S(3, Z) * 4));
    lawn.addColorStop(0, '#6f8132'); lawn.addColorStop(1, '#93a243');
    g.fillStyle = lawn; g.fillRect(0, base - 2, W, H - base + 4);
    const [, sh] = P(0, 0, 5.8);
    const shadow = g.createLinearGradient(0, base, 0, sh);
    shadow.addColorStop(0, 'rgba(20,35,10,0.5)'); shadow.addColorStop(1, 'rgba(20,35,10,0)');
    g.fillStyle = shadow; g.fillRect(0, base, W, Math.max(0, sh - base));
    // Hedge body.
    g.beginPath(); g.moveTo(...P(-18, 0, Z));
    for (let x = -18; x <= 18; x += 0.1) g.lineTo(...P(x, top(x), Z));
    g.lineTo(...P(18, 0, Z)); g.closePath();
    g.fillStyle = '#34501f'; g.fill();
    // Leaf clumps: dark inside, brighter towards the top and the sun side.
    const cols = ['#27401a', '#3f6224', '#4f7a2b', '#5e8a30'];
    for (let ix = 0; ix < 200; ix++) {
      const x = -18 + ix * 0.18;
      const [cx] = P(x, 0, Z);
      if (cx < -40 || cx > W + 40) continue;
      const t = top(x);
      for (let iy = 0; iy < 9; iy++) {
        const y = 0.12 + iy * 0.19 + (hash(ix, iy) - 0.5) * 0.1;
        if (y > t - 0.02) continue;
        const k = Math.min(3, Math.floor((y / t) * 3 + hash(ix, iy + 40) * 1.4));
        const [px, py] = P(x + (hash(ix, iy + 9) - 0.5) * 0.12, y, Z);
        g.fillStyle = cols[k]; g.beginPath(); g.arc(px, py, S(0.1 + hash(ix, iy + 20) * 0.06, Z), 0, 7); g.fill();
      }
      for (let j = 0; j < 2; j++) {
        const [px, py] = P(x + (hash(ix, j + 60) - 0.4) * 0.15, t - 0.02 - hash(ix, j + 70) * 0.1, Z);
        g.fillStyle = hash(ix, j + 80) > 0.5 ? '#c3c457' : '#9bb445';
        g.beginPath(); g.arc(px, py, S(0.07 + hash(ix, j + 90) * 0.05, Z), 0, 7); g.fill();
      }
    }
  }

  // The person: close-cropped curly hair, deep brown skin, an oat-coloured knit, lit from behind-right.
  function subject(g, v) {
    const { P, S } = v, Z = 2.5;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z), lw = m => Math.max(0.7, s(m));
    const SK = { sh: '#6c4029', mid: '#94603f', lit: '#b6804f', rim: 'rgba(255,205,135,0.85)' };
    const OAT = ['#a8977a', '#cdbb98', '#e2d2ac'];

    // Ground shadow, falling towards the camera and a little left.
    const [fx, fy] = p(-0.1, 0); g.fillStyle = 'rgba(30,40,10,0.35)'; g.beginPath(); g.ellipse(fx, fy, s(0.5), s(0.1), 0, 0, 7); g.fill();

    // Legs: dark indigo jeans, right edge lit.
    const leg = x0 => {
      g.fillStyle = '#2b3652'; g.beginPath();
      g.moveTo(...p(x0 - 0.1, 0.95)); g.lineTo(...p(x0 + 0.1, 0.95)); g.lineTo(...p(x0 + 0.075, 0.06)); g.lineTo(...p(x0 - 0.075, 0.06)); g.fill();
      g.strokeStyle = 'rgba(230,170,110,0.7)'; g.lineWidth = lw(0.006); g.beginPath(); g.moveTo(...p(x0 + 0.1, 0.95)); g.lineTo(...p(x0 + 0.075, 0.06)); g.stroke();
      g.fillStyle = '#3a2a20'; g.beginPath(); g.ellipse(...p(x0 + 0.01, 0.03), s(0.09), s(0.035), 0, 0, 7); g.fill();
    };
    leg(-0.1); leg(0.1);

    // Torso in a chunky knit: lit on the right, in shade on the left.
    const torso = () => {
      g.beginPath(); g.moveTo(...p(-0.058, 1.418)); g.quadraticCurveTo(...p(-0.12, 1.41), ...p(-0.195, 1.365));
      g.lineTo(...p(-0.185, 0.92)); g.lineTo(...p(0.185, 0.92)); g.lineTo(...p(0.195, 1.365));
      g.quadraticCurveTo(...p(0.12, 1.41), ...p(0.058, 1.418)); g.closePath();
    };
    let gr = g.createLinearGradient(p(-0.2, 0)[0], 0, p(0.2, 0)[0], 0);
    gr.addColorStop(0, OAT[0]); gr.addColorStop(0.55, OAT[1]); gr.addColorStop(1, OAT[2]);
    g.fillStyle = gr; torso(); g.fill();
    g.save(); torso(); g.clip();
    g.strokeStyle = 'rgba(90,70,45,0.16)'; g.lineWidth = lw(0.004);
    for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(...p(i * 0.021, 1.42)); g.lineTo(...p(i * 0.021, 0.92)); g.stroke(); }
    g.fillStyle = 'rgba(120,98,66,0.55)'; g.fillRect(p(-0.2, 0)[0], p(0, 0.96)[1], s(0.4), s(0.04));
    // Shade under the chin on the chest.
    soft(g, ...p(0, 1.36), s(0.1), s(0.05), '60,40,25', 0.35);
    g.restore();

    // Sleeves and hands, arms hanging.
    [-1, 1].forEach(sg => {
      g.lineCap = 'round'; g.strokeStyle = sg < 0 ? OAT[0] : OAT[2]; g.lineWidth = s(0.088);
      g.beginPath(); g.moveTo(...p(sg * 0.19, 1.325)); g.quadraticCurveTo(...p(sg * 0.235, 1.12), ...p(sg * 0.225, 0.95)); g.stroke();
      g.strokeStyle = 'rgba(100,80,50,0.5)'; g.lineWidth = s(0.09); g.lineCap = 'butt';
      g.beginPath(); g.moveTo(...p(sg * 0.222, 0.985)); g.lineTo(...p(sg * 0.225, 0.95)); g.stroke();
      g.lineCap = 'butt';
      g.fillStyle = sg < 0 ? SK.sh : SK.mid; g.beginPath(); g.ellipse(...p(sg * 0.23, 0.88), s(0.032), s(0.052), 0, 0, 7); g.fill();
    });
    // Rim light on the right shoulder and arm.
    g.strokeStyle = 'rgba(255,216,150,0.95)'; g.lineWidth = lw(0.01); g.lineCap = 'round';
    g.beginPath(); g.moveTo(...p(0.062, 1.42)); g.quadraticCurveTo(...p(0.13, 1.412), ...p(0.2, 1.37)); g.quadraticCurveTo(...p(0.232, 1.36), ...p(0.234, 1.32));
    g.lineTo(...p(0.268, 1.12)); g.lineTo(...p(0.262, 0.97)); g.stroke(); g.lineCap = 'butt';

    // Neck, shaded under the chin; collar band in front of it.
    const neck = () => { g.beginPath(); g.moveTo(...p(-0.05, 1.48)); g.lineTo(...p(0.05, 1.48)); g.quadraticCurveTo(...p(0.052, 1.43), ...p(0.062, 1.395)); g.lineTo(...p(-0.062, 1.395)); g.quadraticCurveTo(...p(-0.052, 1.43), ...p(-0.05, 1.48)); g.closePath(); };
    gr = g.createLinearGradient(p(-0.06, 0)[0], 0, p(0.06, 0)[0], 0);
    gr.addColorStop(0, '#6f4429'); gr.addColorStop(0.6, '#8c5a39'); gr.addColorStop(1, '#a8714a');
    g.fillStyle = gr; neck(); g.fill();
    g.save(); neck(); g.clip(); soft(g, ...p(0, 1.465), s(0.07), s(0.03), '30,14,8', 0.6); g.restore();
    
    g.strokeStyle = OAT[1]; g.lineWidth = s(0.03); g.beginPath(); g.ellipse(...p(0, 1.405), s(0.072), s(0.026), 0, 0.05, Math.PI - 0.05); g.stroke();
    g.strokeStyle = 'rgba(100,80,50,0.35)'; g.lineWidth = lw(0.003); g.beginPath(); g.ellipse(...p(0, 1.395), s(0.072), s(0.026), 0, 0.2, Math.PI - 0.2); g.stroke();
    g.strokeStyle = 'rgba(255,216,150,0.8)'; g.lineWidth = lw(0.005); g.beginPath(); g.ellipse(...p(0, 1.405), s(0.085), s(0.03), 0, 0.15, 1.0); g.stroke();

    // Ears, with a small gold stud.
    [-1, 1].forEach(sg => {
      const [ex, ey] = p(sg * 0.082, 1.548);
      g.fillStyle = sg < 0 ? '#7a4a30' : '#a56c47'; g.beginPath(); g.ellipse(ex, ey, s(0.012), s(0.027), sg * 0.12, 0, 7); g.fill();
      g.strokeStyle = 'rgba(50,25,14,0.55)'; g.lineWidth = lw(0.0025); g.beginPath(); g.ellipse(ex - sg * s(0.002), ey, s(0.006), s(0.017), sg * 0.12, 0, 7); g.stroke();
      if (sg > 0) { g.strokeStyle = SK.rim; g.lineWidth = lw(0.004); g.beginPath(); g.ellipse(ex, ey, s(0.012), s(0.027), 0.12, -1.2, 1.2); g.stroke(); }
      g.fillStyle = '#e4bd55'; g.beginPath(); g.arc(...p(sg * 0.083, 1.519), Math.max(0.8, s(0.0035)), 0, 7); g.fill();
    });

    // Face.
    const face = () => {
      g.beginPath(); g.moveTo(...p(0, 1.676));
      g.bezierCurveTo(...p(0.05, 1.676), ...p(0.079, 1.64), ...p(0.079, 1.585));
      g.bezierCurveTo(...p(0.079, 1.54), ...p(0.07, 1.49), ...p(0.045, 1.465));
      g.bezierCurveTo(...p(0.03, 1.452), ...p(0.012, 1.448), ...p(0, 1.448));
      g.bezierCurveTo(...p(-0.012, 1.448), ...p(-0.03, 1.452), ...p(-0.045, 1.465));
      g.bezierCurveTo(...p(-0.07, 1.49), ...p(-0.079, 1.54), ...p(-0.079, 1.585));
      g.bezierCurveTo(...p(-0.079, 1.64), ...p(-0.05, 1.676), ...p(0, 1.676)); g.closePath();
    };
    gr = g.createLinearGradient(p(-0.08, 0)[0], 0, p(0.08, 0)[0], 0);
    gr.addColorStop(0, '#7a4a2e'); gr.addColorStop(0.45, '#9a6643'); gr.addColorStop(0.85, '#b27a50'); gr.addColorStop(1, '#c78d5a');
    g.fillStyle = gr; face(); g.fill();
    g.save(); face(); g.clip();
    soft(g, ...p(0.015, 1.64), s(0.045), s(0.025), '255,205,150', 0.2);       // forehead
    soft(g, ...p(0.045, 1.52), s(0.032), s(0.03), '240,170,105', 0.32);        // lit cheek
    soft(g, ...p(-0.07, 1.52), s(0.025), s(0.05), '35,16,8', 0.35);            // shaded cheek
    soft(g, ...p(0, 1.44), s(0.07), s(0.025), '35,16,8', 0.4);                 // under the jaw
    soft(g, ...p(0.076, 1.54), s(0.013), s(0.055), '255,190,110', 0.55);       // sun wrapping round the right edge
    soft(g, ...p(-0.034, 1.567), s(0.03), s(0.014), '40,18,10', 0.25);         // eye sockets
    soft(g, ...p(0.034, 1.567), s(0.03), s(0.014), '40,18,10', 0.2);
    g.restore();
    g.strokeStyle = 'rgba(255,205,135,0.5)'; g.lineWidth = lw(0.0035); g.lineCap = 'round';
    g.beginPath(); g.moveTo(...p(0.079, 1.6)); g.bezierCurveTo(...p(0.079, 1.54), ...p(0.07, 1.49), ...p(0.045, 1.465)); g.stroke(); g.lineCap = 'butt';

    // Eyes: sclera, iris, pupil, catchlight, lid and lashes.
    const eye = (ex, ey, sg) => {
      const hw = 0.0185, ix = ex - sg * hw, ox = ex + sg * hw, iy = ey - 0.0012, oy = ey + 0.0012;
      const upper = dy => { g.moveTo(...p(ix, iy + dy)); g.bezierCurveTo(...p(ex - sg * hw * 0.45, ey + 0.0105 + dy), ...p(ex + sg * hw * 0.45, ey + 0.0105 + dy), ...p(ox, oy + dy)); };
      g.beginPath(); upper(0);
      g.bezierCurveTo(...p(ex + sg * hw * 0.45, ey - 0.0068), ...p(ex - sg * hw * 0.45, ey - 0.0068), ...p(ix, iy)); g.closePath();
      g.fillStyle = '#e8ddcc'; g.fill();
      g.save(); g.clip();
      const [cx, cy] = p(ex, ey + 0.0008), r = s(0.0071);
      const ir = g.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      ir.addColorStop(0, '#7b4a27'); ir.addColorStop(0.7, '#4a2a16'); ir.addColorStop(1, '#1e0f08');
      g.fillStyle = ir; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.fillStyle = '#080403'; g.beginPath(); g.arc(cx, cy, r * 0.45, 0, 7); g.fill();
      g.fillStyle = 'rgba(40,20,10,0.4)'; g.fillRect(cx - s(0.02), cy - s(0.01), s(0.04), s(0.0055));
      g.fillStyle = 'rgba(255,250,235,0.95)'; g.beginPath(); g.arc(cx + s(0.0022), cy - s(0.0026), Math.max(0.7, s(0.0013)), 0, 7); g.fill();
      g.restore();
      g.lineCap = 'round'; g.strokeStyle = '#150a06'; g.lineWidth = lw(0.0024);
      g.beginPath(); upper(0); g.stroke();
      g.beginPath(); g.moveTo(...p(ox, oy)); g.lineTo(...p(ox + sg * 0.0042, oy + 0.0024)); g.stroke();
      g.strokeStyle = 'rgba(40,18,10,0.45)'; g.lineWidth = lw(0.0013); g.beginPath(); upper(0.0055); g.stroke();
      g.strokeStyle = 'rgba(70,35,20,0.4)'; g.lineWidth = lw(0.0012);
      g.beginPath(); g.moveTo(...p(ix + sg * 0.004, iy - 0.002)); g.bezierCurveTo(...p(ex - sg * 0.005, ey - 0.0062), ...p(ex + sg * 0.005, ey - 0.0062), ...p(ox - sg * 0.002, oy - 0.0005)); g.stroke();
      g.lineCap = 'butt';
    };
    eye(-0.0315, 1.565, -1); eye(0.0315, 1.565, 1);

    // Eyebrows: thick, dark, tapering outwards.
    [-1, 1].forEach(sg => {
      g.fillStyle = '#1b100a'; g.beginPath();
      g.moveTo(...p(sg * 0.011, 1.5935)); g.quadraticCurveTo(...p(sg * 0.034, 1.6105), ...p(sg * 0.058, 1.59));
      g.quadraticCurveTo(...p(sg * 0.036, 1.6), ...p(sg * 0.011, 1.5865)); g.closePath(); g.fill();
    });

    // Nose: shadow on the side away from the sky's light, highlight on the bridge and tip.
    soft(g, ...p(0.004, 1.55), s(0.006), s(0.026), '255,215,170', 0.28);
    soft(g, ...p(-0.017, 1.535), s(0.009), s(0.03), '35,15,8', 0.42);
    soft(g, ...p(0.002, 1.517), s(0.012), s(0.009), '255,215,170', 0.4);
    soft(g, ...p(0, 1.499), s(0.022), s(0.007), '30,12,6', 0.5);
    [-1, 1].forEach(sg => {
      g.strokeStyle = 'rgba(60,28,16,0.35)'; g.lineWidth = lw(0.0016); g.lineCap = 'round';
      g.beginPath(); g.moveTo(...p(sg * 0.011, 1.524)); g.quadraticCurveTo(...p(sg * 0.022, 1.52), ...p(sg * 0.019, 1.508)); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = 'rgba(28,14,8,0.85)'; g.beginPath(); g.ellipse(...p(sg * 0.0085, 1.5055), s(0.004), s(0.0022), sg * 0.2, 0, 7); g.fill();
    });

    // Mouth: a soft closed smile, upper lip darker, lower lip catching light.
    g.fillStyle = '#6a3025'; g.beginPath(); g.moveTo(...p(-0.026, 1.4835));
    g.bezierCurveTo(...p(-0.016, 1.489), ...p(-0.008, 1.4915), ...p(0, 1.49));
    g.bezierCurveTo(...p(0.008, 1.4915), ...p(0.016, 1.489), ...p(0.026, 1.4835));
    g.bezierCurveTo(...p(0.014, 1.481), ...p(-0.014, 1.481), ...p(-0.026, 1.4835)); g.fill();
    g.fillStyle = '#8c4736'; g.beginPath(); g.moveTo(...p(-0.024, 1.4825));
    g.bezierCurveTo(...p(-0.014, 1.472), ...p(0.014, 1.472), ...p(0.024, 1.4825));
    g.bezierCurveTo(...p(0.012, 1.4805), ...p(-0.012, 1.4805), ...p(-0.024, 1.4825)); g.fill();
    soft(g, ...p(0, 1.4755), s(0.011), s(0.0035), '235,175,150', 0.5);
    g.strokeStyle = '#2d100b'; g.lineWidth = lw(0.0018); g.lineCap = 'round';
    g.beginPath(); g.moveTo(...p(-0.027, 1.4845)); g.bezierCurveTo(...p(-0.014, 1.4795), ...p(0.014, 1.4795), ...p(0.027, 1.4845)); g.stroke(); g.lineCap = 'butt';
    soft(g, ...p(0, 1.466), s(0.02), s(0.0055), '35,14,8', 0.4);                // under the lower lip
    soft(g, ...p(0.004, 1.455), s(0.014), s(0.007), '255,205,150', 0.18);       // chin

    // Hair: close-cropped curls over the forehead and temples, rim-lit on the right.
    const R = 0.097, RY = 0.108, cx0 = 0, cy0 = 1.62, N = 22;
    const edge = (th, k) => p(cx0 + R * k * Math.cos(th), cy0 + RY * k * Math.sin(th));
    const th = i => Math.PI + 0.3 - i * (Math.PI + 0.6) / N;
    const scallop = (i0, i1, moveFirst) => {
      for (let i = i0; i < i1; i++) {
        const a0 = th(i), a1 = th(i + 1), k = 1.2 + hash(i, 5) * 0.06, end = edge(a1, 1 + hash(i + 1, 6) * 0.03);
        g.bezierCurveTo(...edge(a0 + (a1 - a0) * 0.02, k), ...edge(a1 - (a1 - a0) * 0.02, k), ...end);
      }
    };
    const cap = () => {
      g.beginPath(); g.moveTo(...edge(th(0), 1)); scallop(0, N);
      g.lineTo(...p(0.079, 1.6)); g.bezierCurveTo(...p(0.075, 1.625), ...p(0.04, 1.645), ...p(0, 1.645));
      g.bezierCurveTo(...p(-0.04, 1.645), ...p(-0.075, 1.625), ...p(-0.079, 1.6)); g.closePath();
    };
    gr = g.createLinearGradient(p(-0.1, 0)[0], 0, p(0.1, 0)[0], 0);
    gr.addColorStop(0, '#120b08'); gr.addColorStop(0.7, '#241710'); gr.addColorStop(1, '#3b271a');
    g.fillStyle = gr; cap(); g.fill();
    g.save(); cap(); g.clip(); g.lineCap = 'round';
    for (let j = 0; j < 70; j++) {
      const a = 0.1 + hash(j, 1) * (Math.PI - 0.2), rr = 0.45 + hash(j, 2) * 0.6;
      const [qx, qy] = p(cx0 + R * rr * Math.cos(a), cy0 + RY * rr * Math.sin(a));
      const lit = Math.cos(a) > 0.2 && rr > 0.8;
      g.strokeStyle = lit ? 'rgba(210,150,80,0.75)' : hash(j, 3) > 0.5 ? 'rgba(8,4,3,0.7)' : 'rgba(90,62,42,0.55)';
      g.lineWidth = lw(0.0028);
      g.beginPath(); g.arc(qx, qy, s(0.006 + hash(j, 4) * 0.004), hash(j, 5) * 6, hash(j, 5) * 6 + 3.6); g.stroke();
    }
    g.restore();
    // Rim light along the sunward (right) half of the outline, with a wider soft glow under it.
    [['rgba(255,190,100,0.3)', 0.011], ['rgba(255,215,140,0.95)', 0.0042]].forEach(([col, w]) => {
      g.strokeStyle = col; g.lineWidth = lw(w); g.lineCap = 'round';
      g.beginPath(); g.moveTo(...edge(th(N - 13), 1)); scallop(N - 13, N); g.stroke();
    });
    g.lineCap = 'butt';
  }

  // The Light streaks scene (nightcity.js) and the Creative tab's pictures use the same person.
  Lab.person = subject;

  // A leafy branch at 1 m in the top-left corner, with the sun coming through the leaves.
  function branch(g, v) {
    const { P, S } = v, Z = 1.0;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const stem = [[-1.15, 2.05], [-0.85, 1.98], [-0.6, 1.91], [-0.4, 1.85], [-0.26, 1.78], [-0.15, 1.7]];
    g.strokeStyle = '#3b2a1a'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(2, s(0.016));
    g.beginPath(); stem.forEach(([a, b], i) => i ? g.lineTo(...p(a, b)) : g.moveTo(...p(a, b))); g.stroke();
    g.strokeStyle = 'rgba(210,150,80,0.7)'; g.lineWidth = Math.max(1, s(0.004));
    g.beginPath(); stem.forEach(([a, b], i) => i ? g.lineTo(...p(a + 0.002, b + 0.007)) : g.moveTo(...p(a + 0.002, b + 0.007))); g.stroke();
    const at = t => { const f = t * (stem.length - 1), i = Math.min(stem.length - 2, f | 0), u = f - i; return [stem[i][0] + (stem[i + 1][0] - stem[i][0]) * u, stem[i][1] + (stem[i + 1][1] - stem[i][1]) * u]; };
    const leaf = (x, y, len, wid, ang, lit) => {
      const [px, py] = p(x, y);
      g.save(); g.translate(px, py); g.rotate(ang);
      const L = s(len), Wd = s(wid), gr = g.createLinearGradient(0, 0, L, 0);
      if (lit) { gr.addColorStop(0, '#7f9a24'); gr.addColorStop(1, '#d2d85c'); } else { gr.addColorStop(0, '#2d4a18'); gr.addColorStop(1, '#5b8a2a'); }
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(L * 0.25, -Wd, L * 0.7, -Wd * 0.7, L, 0); g.bezierCurveTo(L * 0.7, Wd * 0.7, L * 0.25, Wd, 0, 0); g.fill();
      g.strokeStyle = lit ? 'rgba(255,248,170,0.7)' : 'rgba(25,45,12,0.7)'; g.lineWidth = Math.max(0.8, s(0.003));
      g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.95, 0); g.stroke();
      g.restore();
    };
    for (let k = 0; k < 16; k++) {
      const [x, y] = at((k + 0.4) / 16);
      const down = k % 2 ? 1.15 : 1.95;
      leaf(x, y, 0.1 + hash(k, 1) * 0.06, 0.05 + hash(k, 2) * 0.02, down + (hash(k, 3) - 0.5) * 0.5, hash(k, 4) > 0.4);
    }
    leaf(-0.58, 1.92, 0.13, 0.055, -1.2, true); leaf(-0.3, 1.82, 0.12, 0.05, -0.9, false);
    leaf(-0.15, 1.7, 0.1, 0.045, 0.9, true);
  }

  Lab.addScene({
    id: 'portrait', name: 'Golden-hour portrait',
    blurb: 'Zoom to 135 mm at f/5.6 and the sunlit leaves behind turn into soft bokeh balls. Zoom out to 35 mm or wider to see the leaf branch up close and the buildings through the gap in the trees.',
    light: 'Golden hour, low sun behind and to the right', ev: 11, camH: 1.5, aim: { x: 0, y: 0.034 },
    sky: ['#7ea3c8', '#ffd9a0'], ghosts: false,
    backdrop(x, v) {
      const { W, H, horizon, scale } = v;
      const sky = x.createLinearGradient(0, horizon - scale * 0.5, 0, horizon);
      sky.addColorStop(0, '#7ea3c8'); sky.addColorStop(0.5, '#b4c8d2'); sky.addColorStop(0.8, '#ffe0aa'); sky.addColorStop(1, '#ffd08c');
      x.fillStyle = sky; x.fillRect(0, 0, W, H);
      // The low sun, to the right and 10 degrees up, with its warm glow.
      const sx = W / 2 + (0.26 - v.sc.aim.x) * scale, sy = H / 2 - (0.17 - v.sc.aim.y) * scale, gr = scale * 0.4;
      const glow = x.createRadialGradient(sx, sy, 0, sx, sy, gr);
      glow.addColorStop(0, 'rgba(255,240,200,0.95)'); glow.addColorStop(0.2, 'rgba(255,215,140,0.5)'); glow.addColorStop(1, 'rgba(255,190,110,0)');
      x.fillStyle = glow; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(sx, sy, Math.max(3, scale * 0.0047), 0, 7); x.fill();
      // Far lawn below the horizon, hazy gold.
      const ground = x.createLinearGradient(0, horizon, 0, horizon + scale * 0.3);
      ground.addColorStop(0, '#b3a95c'); ground.addColorStop(1, '#85933e');
      x.fillStyle = ground; x.fillRect(0, horizon, W, H - horizon);
      // Foliage colour behind the trees, so a blurred tree layer's faded edge shows dark foliage, not sky
      // or lawn. The trees are solid up to about 2.6 m right of the axis at 25 m and the gap starts a little
      // after, so when the picture's right edge is inside the solid part (long zoom) the colour runs to
      // that edge; wider than that it stops at 0.8 m and fades, so it never shows as a box against the sky.
      const gx = X => W / 2 + (X / 25 - v.sc.aim.x) * scale;
      const solid = gx(2.6) >= W;
      const x0 = solid ? W : gx(0.8), x1 = solid ? W : gx(1.3);
      const ty = Math.max(-2, H / 2 - (6 - 1.5) / 25 * scale + v.sc.aim.y * scale);   // the tree tops, 6 m up
      x.fillStyle = '#243319'; x.fillRect(-2, ty, x0 + 2, H + 2 - ty);
      if (x1 > x0) {
        const fade = x.createLinearGradient(x0, 0, x1, 0);
        fade.addColorStop(0, 'rgba(36,51,25,1)'); fade.addColorStop(1, 'rgba(36,51,25,0)');
        x.fillStyle = fade; x.fillRect(x0, ty, x1 - x0, H + 2 - ty);
      }
    },
    layers: [
      { id: 'buildings', Z: 200, draw: buildings },
      { id: 'trees', Z: 25, draw: trees },
      { id: 'glints', Z: 25, draw: glints, lights: true, target: 'trees' },
      { id: 'hedge', Z: 8, draw: hedge },
      { id: 'subject', Z: 2.5, draw: subject },
      { id: 'branch', Z: 1.0, draw: branch }
    ],
    targets: {
      branch: { label: 'Leaf branch (1 m)', at: [-0.25, 1.65, 1.0] },
      subject: { label: 'Eye (2.5 m)', at: [0, 1.565, 2.5] },
      hedge: { label: 'Hedge (8 m)', at: [0.3, 1.5, 8] },
      trees: { label: 'Trees and sunlit leaves (25 m)', at: [-1.5, 3, 25] },
      buildings: { label: 'Buildings (200 m)', at: [20, 14, 200] }
    },
    focus: 'subject',
    shots: [
      { id: 'soft', name: 'Soft background', set: { shutter: 'A', aperture: 3.5, iso: 'A', autoIso: 'AUTO2', focal: 135, focus: 'subject' },
        why: 'The longest zoom with the lens fully open: 135 mm at f/5.6, focused on the eye. The sunlit leaves behind turn into soft balls of light. The Street preset (C1) works for this once you change the aperture ring and the zoom.' },
      { id: 'place', name: 'Person and place', set: { shutter: 'A', aperture: 8, iso: 'A', autoIso: 'AUTO2', focal: 35, focus: 'subject' },
        why: 'Zoom out to 35 mm and close down to f/8 to show where they are: the hedge and the buildings behind stay clear enough to recognise.' }
    ]
  });
})();
