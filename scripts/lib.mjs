// A tiny 3D engine that writes animated SVG: no libraries, no scripts inside the images.
export const THEMES = {
  light: { ink: '#15181e', mute: '#59616e', line: '#c9ced6', face: '#1b1f27', empty: '#e6e9ee' },
  dark: { ink: '#f2f4f7', mute: '#9aa3b0', line: '#3a414c', face: '#f4f5f7', empty: '#222831' },
};
export const TOY = { tomato: '#f0533a', marigold: '#f5ae2e', teal: '#17a398', cobalt: '#4169e8' };

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** k < 0 darker, k > 0 lighter. */
export const tint = (hex, k) => '#' + rgb(hex).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
export const n1 = (v) => { const s = v.toFixed(1); return s.endsWith('.0') ? s.slice(0, -2) : s === '-0' ? '0' : s; };
export const pts = (p) => p.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' ');

/** Turn round the upright axis by `yaw`, look down by `pitch`. Returns [screen x, screen y, nearness]. */
export const view = (yaw, pitch) => {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return ([x, y, z]) => {
    const a = x * cy + z * sy, b = -x * sy + z * cy;
    return [a, -y * cp + b * sp, b * cp + y * sp];
  };
};

/** A polygon with one shape per frame. `still` is the frame shown when motion is off. */
export const moving = (frames, attrs, dur, begin = 0) => {
  const same = frames.every((f) => f === frames[0]);
  return `<polygon points="${frames[0]}" ${attrs}>${same ? '' : `<animate attributeName="points" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" values="${frames.join(';')}"/>`}</polygon>`;
};

/** The moving picture, and a still one for people who ask their system for less motion. */
export const svg = ({ w, h, title, desc, css = '', body, still }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${title}</title><desc id="d">${desc}</desc><style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}.still{display:none}${css}@media (prefers-reduced-motion:reduce){.move{display:none}.still{display:inline}*{animation:none!important}}</style><g class="move">${body}</g><g class="still">${still}</g></svg>\n`;
