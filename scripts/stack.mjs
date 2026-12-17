// The stack as four floors turning together, with data climbing from floor to floor.
// Everything has four-fold symmetry, so a quarter turn loops without a seam.
import { THEMES, TOY, moving, n1, pts, svg, tint, view } from './lib.mjs';

const FRAMES = 12, DUR = 9, PITCH = 0.56;
const yaws = Array.from({ length: FRAMES + 1 }, (_, i) => Math.PI / 4 + (i / FRAMES) * (Math.PI / 2));
const square = (s, x = 0, z = 0, t = 0) => [0, 1, 2, 3].map((i) => { const a = t + Math.PI / 4 + (i * Math.PI) / 2; return [x + s * Math.SQRT1_2 * Math.sin(a), z + s * Math.SQRT1_2 * Math.cos(a)]; });
const round = (r, x, z, n = 10) => Array.from({ length: n }, (_, i) => [x + r * Math.sin((i / n) * 2 * Math.PI), z + r * Math.cos((i / n) * 2 * Math.PI)]);
const bar = (w, d, x, z, t) => [[-w, -d], [-w, d], [w, d], [w, -d]].map(([a, b]) => [x + (a * Math.cos(t) + b * Math.sin(t)) / 2, z + (-a * Math.sin(t) + b * Math.cos(t)) / 2]);

/** An upright solid on `base`, from y0 to y1: the sides that face us, then the top. */
function solid(base, y0, y1, color, put, top = tint(color, 0.5)) {
  const mx = base.reduce((s, p) => s + p[0], 0) / base.length, mz = base.reduce((s, p) => s + p[1], 0) / base.length;
  const sides = base.map(([ax, az], i) => {
    const [bx, bz] = base[(i + 1) % base.length];
    let [nx, nz] = [bz - az, ax - bx];
    if (nx * ((ax + bx) / 2 - mx) + nz * ((az + bz) / 2 - mz) < 0) [nx, nz] = [-nx, -nz];
    const len = Math.hypot(nx, nz); let seen = 0, light = 0;
    const turned = yaws.map((yaw) => view(yaw, PITCH)([nx / len, 0, nz / len]));
    const frames = yaws.map((yaw, j) => {
      const n = turned[j], p = put(yaw);
      const f = [[ax, y1, az], [bx, y1, bz], [bx, y0, bz], [ax, y0, az]].map(p);
      if (n[2] > 0) { seen += n[2]; light += n[2] * n[0]; }
      // Well turned away: folded into a point under the top, which is drawn over it.
      const hid = p([mx, y1, mz]);
      return pts([j - 1, j, j + 1].some((q) => turned[q]?.[2] > 0) ? f : [hid, hid, hid, hid]);
    });
    if (seen < 0.01) return { o: 0, s: '' };
    const c = tint(color, light / seen > 0 ? -0.24 : 0.1);
    return { o: turned.reduce((s, n) => s + n[2], 0), s: moving(frames, `fill="${c}" stroke="${c}" stroke-width=".5"`, DUR) };
  }).sort((a, b) => a.o - b.o).map((f) => f.s).join('');
  return sides + moving(yaws.map((yaw) => pts(base.map(([x, z]) => put(yaw)([x, y1, z])))), `fill="${top}"`, DUR);
}

const corner = [0, 1, 2, 3].map((i) => ({ a: Math.PI / 4 + (i * Math.PI) / 2 }));
const mean = (put, x, z) => yaws.reduce((s, yaw) => s + put(yaw)([x, 0, z])[2], 0);
/** Four of a thing on the corners round one in the middle, far ones first. */
function around(r, put, make, middle) {
  const all = corner.map(({ a }) => { const x = r * Math.sin(a), z = r * Math.cos(a); return { d: mean(put, x, z), s: make(x, z, a) }; });
  if (middle) all.push({ d: 0, s: middle });
  return all.sort((p, q) => p.d - q.d).map((p) => p.s).join('');
}

const FLOORS = [
  { name: 'Data', color: TOY.marigold, tech: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firebase'], on: (c, put) => around(0.62, put, (x, z) => [0, 1, 2].map((i) => solid(round(0.2, x, z), 0.02 + i * 0.13, 0.12 + i * 0.13, c, put)).join(''), solid(round(0.26, 0, 0, 12), 0, 0.2, c, put)) },
  { name: 'AI', color: TOY.tomato, tech: ['RAG', 'Vector Search', 'Ollama', 'YOLO', 'OpenCV'], on: (c, put) => around(0.64, put, (x, z, a) => solid(bar(0.06, 0.3, x * 0.6, z * 0.6, a), 0, 0.05, '#ffffff', put, '#ffffff') + solid(square(0.24, x, z), 0, 0.24, c, put), solid(square(0.46, 0, 0, Math.PI / 4), 0, 0.46, c, put)) },
  { name: 'Backend', color: TOY.teal, tech: ['NestJS', 'Node.js', 'Laravel', 'Django'], on: (c, put) => around(0.62, put, (x, z) => [0, 1, 2].map((i) => solid(square(0.36, x, z), i * 0.17, 0.13 + i * 0.17, c, put)).join(''), solid(square(0.3), 0, 0.12, c, put)) },
  { name: 'Frontend', color: TOY.cobalt, tech: ['React', 'Next.js', 'Vue.js', 'Tailwind CSS'], on: (c, put) => around(0.6, put, (x, z, a) => solid(bar(0.62, 0.07, x, z, a), 0.06, 0.52, c, put), solid(square(0.42), 0, 0.1, c, put)) },
];

export function stack(mode, narrow) {
  const theme = THEMES[mode];
  const W = narrow ? 440 : 880, R = narrow ? 66 : 104, cx = narrow ? 100 : 250, gap = narrow ? 118 : 142, top = narrow ? 62 : 88;
  const H = top + gap * 3 + (narrow ? 72 : 98);
  const list = FLOORS.map((f, i) => ({ ...f, y: top + gap * (3 - i) }));
  const floors = list.map((f, i) => {
    const put = (yaw) => { const v = view(yaw, PITCH); return ([x, y, z]) => { const p = v([x * R, y * R, z * R]); return [cx + p[0], f.y + p[1], p[2]]; }; };
    const lift = (gap - R * 0.5) * 1;
    const bits = i === 3 ? '' : [0, 1, 2].map((j) => { const s = narrow ? 3.5 : 5; const x = cx + (j - 1) * R * 0.3; return `<g opacity="0"><path transform="translate(${n1(x)} ${n1(f.y - R * 0.45)})" d="M0 ${-s}L${s} 0L0 ${s}L${-s} 0Z" fill="${theme.ink}"/><animateTransform attributeName="transform" type="translate" from="0 0" to="0 ${n1(-lift + R * 0.3)}" dur="2.4s" begin="${n1(-j * 0.8 - i * 0.3)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.75;1" dur="2.4s" begin="${n1(-j * 0.8 - i * 0.3)}s" repeatCount="indefinite"/></g>`; }).join('');
    return solid(square(1.9), -0.16, 0, tint(f.color, -0.14), put, f.color) + f.on(f.color, put) + bits;
  }).join('');
  const lx = narrow ? 222 : 500, from = cx + R * 1.9 * Math.SQRT1_2 + (narrow ? 6 : 14);
  const words = list.map((f) => {
    const lines = narrow ? [f.tech.slice(0, 2), f.tech.slice(2, 4), f.tech.slice(4)].filter((l) => l.length).map((l) => l.join(' · ')) : [f.tech.join(' · ')];
    return `<path d="M${n1(from)} ${f.y}H${lx - 10}" stroke="${theme.line}" stroke-width="1.5"/><circle cx="${n1(from)}" cy="${f.y}" r="3.5" fill="${f.color}"/>`
      + `<text x="${lx}" y="${f.y + (narrow ? -1 : 2)}" fill="${theme.ink}" font-size="${narrow ? 21 : 27}" font-weight="700">${f.name}</text>`
      + lines.map((l, i) => `<text x="${lx}" y="${f.y + (narrow ? 19 + i * 18 : 28)}" fill="${theme.mute}" font-size="${narrow ? 14.5 : 17}">${l}</text>`).join('');
  }).join('');
  const still = floors.replace(/<g opacity="0">.*?<\/g>/g, '').replace(/points="[^"]*"( [^>]*)><animate[^>]*values="([^"]*)"\/>/g, (_, rest, v) => `points="${v.split(';')[5]}"${rest}>`);
  return svg({ w: W, h: H, title: 'Tech stack', desc: list.slice().reverse().map((f) => `${f.name}: ${f.tech.join(', ')}`).join('. ') + '.', body: floors + words, still: still + words });
}
