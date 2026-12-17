// The last 26 weeks of contributions as a block of buildings; a slow wave runs through them.
import { THEMES, TOY, n1, pts, svg, tint, view } from './lib.mjs';
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
export function city(mode, narrow, weeks) {
  const theme = THEMES[mode], last = weeks.slice(narrow ? -16 : -26), cols = last.length;
  const W = narrow ? 440 : 880, yaw = narrow ? 0.62 : 0.42, pitch = 0.6, v = view(yaw, pitch);
  const k = (W - 24) / (cols * Math.cos(yaw) + 7 * Math.sin(yaw)), size = 0.84;
  const max = Math.max(1, ...last.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)));
  const rise = narrow ? 84 : 120, up = Math.cos(pitch);
  const left = 12, top = rise * up + 14 + cols * k * Math.sin(yaw) * Math.sin(pitch);
  const at = (x, z, y = 0) => { const p = v([x * k, 0, z * k]); return [left + p[0], top + p[1] - y]; };
  const H = Math.ceil(at(0, 7)[1] + (narrow ? 44 : 50));
  const ramp = mode === 'dark' ? [theme.empty, tint(TOY.teal, -0.45), tint(TOY.teal, -0.15), tint(TOY.teal, 0.12), tint(TOY.teal, 0.42)] : [theme.empty, tint(TOY.teal, 0.62), tint(TOY.teal, 0.3), TOY.teal, tint(TOY.teal, -0.3)];
  const tiles = [];
  last.forEach((w, i) => w.contributionDays.forEach((d) => {
    const z = d.weekday, l = LEVEL[d.contributionLevel];
    const h = d.contributionCount ? (6 + (rise - 6) * Math.sqrt(d.contributionCount / max)) * up : 2;
    const [x0, x1, z0, z1] = [i, i + size, z, z + size];
    const shape = (y) => ({ l: pts([at(x0, z1, y), at(x1, z1, y), at(x1, z1), at(x0, z1)]), r: pts([at(x1, z1, y), at(x1, z0, y), at(x1, z0), at(x1, z1)]), t: pts([at(x0, z0, y), at(x1, z0, y), at(x1, z1, y), at(x0, z1, y)]) });
    const a = shape(h), b = shape(Math.max(3, h * 0.72)), c = ramp[l];
    const face = (f, fill) => `<polygon points="${a[f]}" fill="${fill}">${d.contributionCount ? `<animate attributeName="points" values="${a[f]};${b[f]};${a[f]}" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="5s" begin="${n1(-5 + i * 0.16 + z * 0.1)}s" repeatCount="indefinite"/>` : ''}</polygon>`;
    tiles.push({ o: v([i, 0, z])[2], s: face('l', tint(c, -0.16)) + face('r', tint(c, -0.32)) + face('t', c) });
  }));
  tiles.sort((p, q) => p.o - q.o);
  const months = []; let seen = -1;
  last.forEach((w, i) => { const d = new Date(w.contributionDays[0].date + 'T00:00:00Z'), m = d.getUTCMonth(); if (m !== seen && (i === 0 ? d.getUTCDate() <= 21 : true) && i < cols - 1) { const p = at(i, 7.1); months.push(`<text x="${n1(p[0] + 2)}" y="${n1(p[1] + 18)}" font-size="${narrow ? 13 : 14.5}" fill="${theme.mute}">${d.toLocaleString('en', { month: 'short', timeZone: 'UTC' })}</text>`); } seen = m; });
  const total = last.reduce((s, w) => s + w.contributionDays.reduce((q, d) => q + d.contributionCount, 0), 0);
  const body = tiles.map((t) => t.s).join('') + months.join('') + `<text x="${left}" y="${narrow ? 26 : 34}" fill="${theme.ink}" font-size="${narrow ? 21 : 27}" font-weight="700">${total.toLocaleString('en')} contributions</text><text x="${left}" y="${narrow ? 46 : 58}" fill="${theme.mute}" font-size="${narrow ? 14.5 : 17}">in the last ${cols} weeks</text>`;
  return svg({ w: W, h: H, title: 'Contributions', desc: `${total} contributions in the last ${cols} weeks, one block a day, taller for busier days.`, body, still: body.replace(/<animate[^>]*\/>/g, '') });
}
