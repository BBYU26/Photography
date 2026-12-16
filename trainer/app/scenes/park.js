// The park terrace: the teaching scene, with something at every distance (flowers 1.5 m, a person
// 4 m, string lights 10 m, a cyclist 12 m, trees 30 m, a skyline 300 m) in five kinds of light.
(function () {
  'use strict';
  const Lab = window.Lab, shade = Lab.shade;
  const LIGHTS = [
    { id: 'sun', name: 'Bright sun', ev: 15, sky: ['#3d86d6', '#a8d3f7'], far: '#9db8c9', ground: '#86a35a', paving: '#c9b79a', tree: ['#3f6b2a', '#5f8f3a'], lit: false, windows: false, skin: ['#f0c4a0', '#c98e68'], jacket: ['#2f7f86', '#1c5257'] },
    { id: 'cloud', name: 'Overcast', ev: 12, sky: ['#8e99a3', '#c9d0d6'], far: '#a7b0b6', ground: '#7a8f5c', paving: '#b3a896', tree: ['#3c5a2e', '#4f6f3a'], lit: false, windows: false, skin: ['#e5bc9d', '#c7987a'], jacket: ['#2d6f75', '#22585d'] },
    { id: 'golden', name: 'Golden hour', ev: 10, sky: ['#e8794a', '#ffd79c'], far: '#d9a27e', ground: '#8f8a45', paving: '#d6a878', tree: ['#4f5a26', '#7c7a32'], lit: true, windows: false, skin: ['#ffc48f', '#b9714b'], jacket: ['#2f7477', '#163f42'] },
    { id: 'dusk', name: 'Dusk, lights on', ev: 7, sky: ['#1e2c5c', '#7a6a9c'], far: '#4b4f78', ground: '#3d4a3a', paving: '#6f6470', tree: ['#1f2d26', '#2c3d30'], lit: true, windows: true, skin: ['#e8b090', '#8f6a6a'], jacket: ['#2a5f68', '#18363d'] },
    { id: 'night', name: 'Night street', ev: 4, sky: ['#04060d', '#151b30'], far: '#1f2236', ground: '#1d2220', paving: '#3a3330', tree: ['#0f1512', '#18211b'], lit: true, windows: true, skin: ['#e8a476', '#7a5248'], jacket: ['#24525a', '#122a30'] }
  ];

  function city(g, v) {
    const { P, S, W, H, horizon, sc } = v, c = sc.pal, Z = 300;
    g.fillStyle = c.ground; g.fillRect(0, horizon, W, H - horizon);
    const heights = [22, 38, 30, 55, 26, 44, 62, 34, 28, 48, 36, 24, 52, 30, 40];
    heights.forEach((h, i) => {
      const xm = -210 + i * 30, w = 24 + (i % 3) * 4;
      const [x0, y0] = P(xm, h, Z), [x1, y1] = P(xm + w, 0, Z);
      g.fillStyle = c.far; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x0 + (x1 - x0) * 0.7, y0, (x1 - x0) * 0.3, y1 - y0);
      if (c.windows) {
        g.fillStyle = '#ffd98a';
        for (let fy = 4; fy < h - 3; fy += 4) for (let fx = 3; fx < w - 2; fx += 5) {
          if ((i * 7 + fy * 3 + fx) % 5 > 1) continue;
          const [wx, wy] = P(xm + fx, fy + 1.6, Z); g.fillRect(wx, wy, Math.max(1, S(1.6, Z)), Math.max(1, S(1.2, Z)));
        }
      }
    });
  }

  function trees(g, v) {
    const { P, S, W, H, sc } = v, c = sc.pal, Z = 30;
    // Lawn and terrace edge between the trees and the subject.
    const [, gy] = P(0, 0, Z);
    g.fillStyle = c.ground; g.fillRect(0, gy, W, H - gy);
    [[-16, 7, 4.2], [-9, 9, 5], [-2.5, 8, 4.4], [5, 10, 5.4], [12, 7.5, 4.6], [19, 9, 5], [-23, 8.5, 4.8]].forEach(([xm, h, r]) => {
      const [tx, ty] = P(xm, 0, Z), [, top] = P(xm, h - r, Z);
      g.fillStyle = '#3a2a1e'; g.fillRect(tx - S(0.25, Z), top, S(0.5, Z), ty - top);
      const [cx, cy] = P(xm, h - r * 0.6, Z), rr = S(r, Z);
      g.fillStyle = c.tree[0]; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      g.fillStyle = c.tree[1]; g.beginPath(); g.arc(cx - rr * 0.3, cy - rr * 0.25, rr * 0.62, 0, 7); g.fill();
    });
    // Terrace paving from 14 m in to the bottom of the frame.
    const [, py] = P(0, 0, 14);
    const grd = g.createLinearGradient(0, py, 0, H); grd.addColorStop(0, c.paving); grd.addColorStop(1, shade(c.paving, -0.25));
    g.fillStyle = grd; g.fillRect(0, py, W, H - py);
  }

  // String lights over the terrace: small bulbs that turn into discs (bokeh) when out of focus.
  function lights(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 10;
    const wire = i => { const u = i / 30; const xm = -7 + u * 14; const sag = 0.55 * (1 - (2 * u - 1) ** 2); return [xm, 3.1 - sag]; };
    g.strokeStyle = 'rgba(20,20,20,0.8)'; g.lineWidth = Math.max(1, S(0.012, Z));
    g.beginPath(); for (let i = 0; i <= 30; i++) { const [xm, ym] = wire(i); const [px, py] = P(xm, ym, Z); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    const bulb = Math.max(2, S(0.05, Z));
    const d = Math.max(bulb, v.disc(Z));
    for (let i = 1; i < 30; i += 2) {
      const [xm, ym] = wire(i); const [px, py] = P(xm, ym - 0.08, Z);
      v.bulb(px, py, d);
      if (!c.lit) { g.fillStyle = '#d8d2c2'; g.beginPath(); g.arc(px, py, bulb / 2, 0, 7); g.fill(); continue; }
      const a = Math.min(1, Math.max(0.28, (bulb / d) ** 2 * 3));
      g.fillStyle = `rgba(255,214,140,${a})`; g.beginPath(); g.arc(px, py, d / 2, 0, 7); g.fill();
      if (d > 6) { g.strokeStyle = `rgba(255,236,190,${a * 0.8})`; g.lineWidth = Math.max(1, d * 0.06); g.stroke(); }
    }
  }

  function cyclist(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 12, xm = -3.2;
    const wheel = wx => { const [cx, cy] = P(wx, 0.34, Z); g.lineWidth = Math.max(1.2, S(0.04, Z)); g.strokeStyle = '#151515'; g.beginPath(); g.arc(cx, cy, S(0.34, Z), 0, 7); g.stroke(); };
    wheel(xm - 0.52); wheel(xm + 0.52);
    const pt = (a, b) => P(xm + a, b, Z);
    g.strokeStyle = '#b8b8b8'; g.lineWidth = Math.max(1.2, S(0.035, Z)); g.beginPath();
    [[-0.52, 0.34], [-0.05, 0.36], [0.3, 0.86], [-0.2, 0.86], [-0.05, 0.36]].forEach(([a, b], i) => { const [px, py] = pt(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); });
    const [hx, hy] = pt(0.52, 0.34), [sx, sy] = pt(0.38, 0.95); g.moveTo(hx, hy); g.lineTo(sx, sy); g.stroke();
    // Rider in a red jacket.
    g.fillStyle = '#c63a2b';
    g.beginPath(); const a1 = pt(-0.25, 0.95), a2 = pt(0.25, 1.55), a3 = pt(0.42, 1.45), a4 = pt(-0.05, 0.9);
    g.moveTo(...a1); g.lineTo(...a2); g.lineTo(...a3); g.lineTo(...a4); g.closePath(); g.fill();
    g.strokeStyle = '#c63a2b'; g.lineWidth = Math.max(1.5, S(0.09, Z)); g.beginPath(); g.moveTo(...pt(0.2, 1.45)); g.lineTo(...pt(0.38, 0.97)); g.stroke();
    g.strokeStyle = '#222'; g.beginPath(); g.moveTo(...pt(-0.15, 0.92)); g.lineTo(...pt(0.0, 0.55)); g.lineTo(...pt(-0.05, 0.36)); g.stroke();
    const [hdx, hdy] = pt(0.33, 1.68); g.fillStyle = c.skin[1]; g.beginPath(); g.arc(hdx, hdy, S(0.12, Z), 0, 7); g.fill();
    g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(hdx, hdy - S(0.04, Z), S(0.13, Z), Math.PI, 0); g.fill();
  }

  function subject(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 4;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const [fx, fy] = p(0.25, 0); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(fx, fy, s(0.5), s(0.08), 0, 0, 7); g.fill();
    g.fillStyle = '#2b2f3a';
    const leg = x0 => { g.beginPath(); g.moveTo(...p(x0 - 0.09, 0.95)); g.lineTo(...p(x0 + 0.09, 0.95)); g.lineTo(...p(x0 + 0.07, 0.02)); g.lineTo(...p(x0 - 0.07, 0.02)); g.fill(); };
    leg(-0.1); leg(0.1);
    // Jacket: lit left side, shaded right.
    const torso = () => { g.beginPath(); g.moveTo(...p(-0.23, 1.45)); g.quadraticCurveTo(...p(0, 1.5), ...p(0.23, 1.45)); g.lineTo(...p(0.2, 0.88)); g.lineTo(...p(-0.2, 0.88)); g.closePath(); };
    g.fillStyle = c.jacket[0]; torso(); g.fill();
    g.save(); torso(); g.clip(); g.fillStyle = c.jacket[1]; g.fillRect(p(0.04, 0)[0], p(0, 1.6)[1], s(0.5), s(1)); g.restore();
    g.strokeStyle = c.jacket[1]; g.lineCap = 'round'; g.lineWidth = s(0.1);
    g.beginPath(); g.moveTo(...p(0.2, 1.4)); g.lineTo(...p(0.27, 0.95)); g.stroke();
    g.strokeStyle = c.jacket[0]; g.beginPath(); g.moveTo(...p(-0.2, 1.4)); g.lineTo(...p(-0.27, 0.95)); g.stroke();
    g.fillStyle = '#e0b43c'; g.beginPath(); g.ellipse(...p(0, 1.47), s(0.12), s(0.045), 0, 0, 7); g.fill();
    g.fillStyle = c.skin[1]; g.fillRect(p(-0.045, 0)[0], p(0, 1.56)[1], s(0.09), s(0.1));
    const [hx, hy] = p(0, 1.64);
    g.fillStyle = c.skin[0]; g.beginPath(); g.ellipse(hx, hy, s(0.085), s(0.11), 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(hx, hy, s(0.085), s(0.11), 0, 0, 7); g.clip();
    g.fillStyle = c.skin[1]; g.fillRect(hx + s(0.02), hy - s(0.12), s(0.1), s(0.24)); g.restore();
    g.fillStyle = '#2a1d16'; g.beginPath(); g.ellipse(hx, hy - s(0.05), s(0.095), s(0.075), 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(hx + s(0.07), hy, s(0.03), s(0.09), 0, 0, 7); g.fill();
    g.fillStyle = '#1b1411';
    [-0.032, 0.03].forEach(e => { g.beginPath(); g.arc(hx + s(e), hy - s(0.005), Math.max(0.8, s(0.011)), 0, 7); g.fill(); });
    g.strokeStyle = '#8a4a3c'; g.lineWidth = Math.max(0.8, s(0.008)); g.beginPath(); g.arc(hx, hy + s(0.035), s(0.025), 0.2, Math.PI - 0.2); g.stroke();
  }

  function flowers(g, v) {
    const { P, S } = v, Z = 1.5;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const [x0, y0] = p(-1.25, 0.82), [x1, y1] = p(-0.25, 0);
    g.fillStyle = '#8a5a3a'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x0 + (x1 - x0) * 0.75, y0, (x1 - x0) * 0.25, y1 - y0);
    g.fillStyle = '#6e4630'; g.fillRect(x0, y0, x1 - x0, s(0.04));
    const cols = ['#f2c230', '#e8608a', '#f6efe4', '#f2c230', '#e85a4f'];
    for (let i = 0; i < 9; i++) {
      const fx = -1.18 + i * 0.11, fh = 0.95 + ((i * 37) % 10) / 60;
      g.strokeStyle = '#4c7a2e'; g.lineWidth = Math.max(1, s(0.008)); g.beginPath(); g.moveTo(...p(fx, 0.82)); g.lineTo(...p(fx + 0.01, fh)); g.stroke();
      g.fillStyle = '#5c8f34'; g.beginPath(); g.ellipse(...p(fx + 0.03, 0.88), s(0.035), s(0.012), -0.5, 0, 7); g.fill();
      const [cx, cy] = p(fx + 0.01, fh);
      g.fillStyle = cols[i % cols.length];
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(cx + Math.cos(a) * s(0.018), cy + Math.sin(a) * s(0.018), s(0.016), s(0.009), a, 0, 7); g.fill(); }
      g.fillStyle = '#7a4a12'; g.beginPath(); g.arc(cx, cy, s(0.011), 0, 7); g.fill();
    }
  }

  LIGHTS.forEach(L => Lab.addScene({
    id: L.id, name: 'Park: ' + L.name.toLowerCase(), light: L.name, group: 'park', ev: L.ev, pal: L,
    blurb: 'Something at every distance, for comparing settings side by side.',
    camH: 1.2, aim: { x: 0, y: 0.09 }, sky: L.sky, ghosts: L.id === 'dusk' || L.id === 'night',
    layers: [
      { id: 'city', Z: 300, draw: city },
      { id: 'trees', Z: 30, draw: trees },
      { id: 'cyclist', Z: 12, draw: cyclist, motion: { v: 5 } },
      { id: 'lights', Z: 10, draw: lights, lights: true },
      { id: 'subject', Z: 4, draw: subject },
      { id: 'flowers', Z: 1.5, draw: flowers }
    ],
    targets: {
      flowers: { label: 'Flowers (1.5 m)', at: [-0.7, 1.0, 1.5] },
      subject: { label: 'Person (4 m)', at: [0, 1.62, 4] },
      lights: { label: 'String lights (10 m)', at: [0, 2.7, 10] },
      cyclist: { label: 'Cyclist (12 m)', at: [-3.1, 1.1, 12] },
      trees: { label: 'Trees (30 m)', at: [-2.5, 6, 30] },
      city: { label: 'Skyline (far)', at: [-60, 30, 300] }
    },
    focus: 'subject',
    moving: { layer: 'cyclist', label: 'Cyclist', speed: 'riding past at about 18 km/h' },
    // The same shots in every light, so the light can be changed and compared. Checked in all five: freezing the
    // cyclist at night leaves the picture 2 stops dark at ISO 12800.
    shots: [
      { id: 'freeze', name: 'Freeze the cyclist', set: { shutter: '500', aperture: 'A', iso: 'A', autoIso: 'AUTO3', focal: 23, focus: 'cyclist' },
        why: '1/500 s freezes someone cycling past. In daylight that is easy. As the light fades the camera raises ISO to keep up, and at night even ISO 12800 leaves the picture far too dark.' },
      { id: 'soft', name: 'Soft background', set: { shutter: 'A', aperture: 3.5, iso: 'A', autoIso: 'AUTO3', focal: 80, focus: 'subject' },
        why: 'Zoom in to 80 mm, open the lens fully and focus on the person: the trees behind melt into a soft blur. On this lens, zooming in does more for a soft background than the aperture does.' },
      { id: 'deep', name: 'Sharp front to back', set: { shutter: 'A', aperture: 11, iso: 'A', autoIso: 'AUTO3', focal: 18, focus: 'subject' },
        why: 'f/11 at 18 mm, focused on the person 4 m away, keeps everything sharp from the flowers in front to the skyline. In dim light the shutter gets slow, so the cyclist blurs.' }
    ]
  }));
})();
