// PIRIYA / INKHAN as solid letters, each swinging a beat after the one before it.
import { THEMES, TOY, moving, pts, svg, tint, view } from './lib.mjs';

// Outlines on a 10-high grid; the first ring goes round the letter, the next ones are holes.
const L = {
  P: [[[0, 0], [2.6, 0], [2.6, 3.4], [5.4, 3.4], [7.6, 5.2], [7.6, 8.2], [5.4, 10], [0, 10]], [[2.6, 5.6], [2.6, 7.8], [4.6, 7.8], [5.1, 7.3], [5.1, 6.1], [4.6, 5.6]]],
  I: [[[0, 0], [2.7, 0], [2.7, 10], [0, 10]]],
  R: [[[0, 0], [2.6, 0], [2.6, 3.3], [3.5, 3.3], [5, 0], [7.9, 0], [6.1, 3.8], [7.6, 5.3], [7.6, 8.2], [5.4, 10], [0, 10]], [[2.6, 5.6], [2.6, 7.8], [4.6, 7.8], [5.1, 7.3], [5.1, 6.1], [4.6, 5.6]]],
  Y: [[[2.9, 0], [5.5, 0], [5.5, 3.9], [8.4, 10], [5.6, 10], [4.2, 6.6], [2.8, 10], [0, 10], [2.9, 3.9]]],
  A: [[[0, 0], [2.7, 0], [3.2, 1.8], [5.8, 1.8], [6.3, 0], [9, 0], [6.1, 10], [2.9, 10]], [[3.8, 4], [4.5, 6.9], [5.2, 4]]],
  N: [[[0, 0], [2.5, 0], [2.5, 5.6], [5.6, 0], [8, 0], [8, 10], [5.5, 10], [5.5, 4.4], [2.4, 10], [0, 10]]],
  K: [[[0, 0], [2.6, 0], [2.6, 2.9], [3.5, 4], [5.3, 0], [8.2, 0], [5.4, 6], [8, 10], [4.9, 10], [2.6, 6.4], [2.6, 10], [0, 10]]],
  H: [[[0, 0], [2.6, 0], [2.6, 3.8], [5.4, 3.8], [5.4, 0], [8, 0], [8, 10], [5.4, 10], [5.4, 6.2], [2.6, 6.2], [2.6, 10], [0, 10]]],
};
const DEPTH = 3.6, FRAMES = 24, DUR = 7, SWING = 0.62, PITCH = 0.3;
const hues = Object.values(TOY);

function letter(ch, cx, base, k, hue, theme, yawAt) {
  const rings = L[ch];
  const mid = Math.max(...rings[0].map((p) => p[0])) / 2;
  const at = (yaw) => { const v = view(yaw, PITCH); return ([x, y, z]) => { const p = v([(x - mid) * k, y * k, z * k]); return [cx + p[0], base + p[1], p[2]]; }; };
  const yaws = Array.from({ length: FRAMES + 1 }, (_, i) => yawAt(i / FRAMES));
  const faces = [];
  rings.forEach((r, hole) => r.forEach(([x1, y1], i) => {
    const [x2, y2] = r[(i + 1) % r.length];
    // Rings run anticlockwise outside, clockwise inside: the outward side is on the right.
    const area = r.reduce((s, [a, b], j) => { const [c, d] = r[(j + 1) % r.length]; return s + a * d - c * b; }, 0);
    const turn = (area > 0 ? 1 : -1) * (hole ? -1 : 1);
    const len = Math.hypot(x2 - x1, y2 - y1), n = [(turn * (y2 - y1)) / len, (-turn * (x2 - x1)) / len, 0];
    let seen = -9, sort = 0;
    const turned = yaws.map((yaw) => view(yaw, PITCH)(n)[2]);
    const frames = yaws.map((yaw, j) => {
      const facing = turned[j], p = at(yaw);
      const f = [[x1, y1, DEPTH / 2], [x2, y2, DEPTH / 2], [x2, y2, -DEPTH / 2], [x1, y1, -DEPTH / 2]].map(p);
      if (facing > seen) { seen = facing; sort = (f[0][2] + f[2][2] + f[1][2] + f[3][2]) / 4; }
      // Well turned away: folded into its front edge, where the front covers it.
      return pts([j - 1, j, j + 1].some((q) => turned[(q + FRAMES) % FRAMES] > 0) ? f : [f[0], f[1], f[1], f[0]]);
    });
    if (seen <= 0.01) return;
    const shade = n[1] > 0.5 ? 0.28 : n[0] > 0 ? -0.22 : 0;
    const c = tint(hue, shade);
    faces.push({ sort, frames, c });
  }));
  faces.sort((a, b) => a.sort - b.sort);
  const front = yaws.map((yaw) => rings.map((r) => 'M' + r.map(([x, y]) => at(yaw)([x, y, DEPTH / 2])).map((p) => pts([p]).replace(',', ' ')).join('L') + 'Z').join(''));
  return {
    move: faces.map((f) => moving(f.frames, `fill="${f.c}" stroke="${f.c}" stroke-width=".4"`, DUR)).join('')
      + `<path fill="${theme.face}" stroke="${theme.face}" stroke-width=".9" stroke-linejoin="round" fill-rule="evenodd" d="${front[0]}"><animate attributeName="d" dur="${DUR}s" repeatCount="indefinite" values="${front.join(';')}"/></path>`,
  };
}

export function wordmark(mode, narrow) {
  const theme = THEMES[mode];
  const W = narrow ? 440 : 880, k = narrow ? 7.3 : 14.6, gap = narrow ? 14 : 29;
  const rows = ['PIRIYA', 'INKHAN'];
  const height = 10 * k, pad = narrow ? 22 : 34, step = height + (narrow ? 40 : 62);
  const H = pad * 2 + height + step + (narrow ? 6 : 12);
  const draw = (still) => rows.map((word, r) => {
    const wide = (c) => Math.max(...L[c][0].map((p) => p[0])) * k;
    const total = [...word].reduce((s, c) => s + wide(c), 0) + gap * (word.length - 1);
    let x = (W - total) / 2;
    return [...word].map((c, i) => {
      const cx = x + wide(c) / 2; x += wide(c) + gap;
      const lag = (i + r * 1.5) * 0.09;
      const yawAt = still ? () => -0.45 : (t) => SWING * Math.sin(2 * Math.PI * (t - lag));
      return letter(c, cx, pad + height + r * step, k, hues[(i + r) % 4], theme, yawAt).move;
    }).join('');
  }).join('');
  return svg({ w: W, h: Math.round(H), title: 'Piriya Inkhan', desc: 'The name in solid letters that swing one after another.', body: draw(false), still: draw(true).replace(/<animate[^>]*\/>/g, '') });
}
