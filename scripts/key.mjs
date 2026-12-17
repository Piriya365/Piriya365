// A link as a key that presses itself now and then.
import { TOY, svg, tint } from './lib.mjs';
const KEYS = { email: ['Email', TOY.tomato, '#15181e'], facebook: ['Facebook', TOY.cobalt, '#ffffff'], instagram: ['Instagram', TOY.marigold, '#15181e'] };
export const keys = Object.keys(KEYS);
export function key(id) {
  const [label, c, ink] = KEYS[id], i = keys.indexOf(id), w = 148, h = 60;
  const base = `<path d="M14 24h120l8 24a7 7 0 0 1-7 9H13a7 7 0 0 1-7-9z" fill="${tint(c, -0.38)}"/>`;
  const cap = `<path d="M17 7h114l9 32a6 6 0 0 1-6 8H14a6 6 0 0 1-6-8z" fill="${tint(c, -0.14)}"/><rect x="14" y="4" width="120" height="34" rx="7" fill="${c}"/><path d="M21 6.5h106" stroke="${tint(c, 0.45)}" stroke-width="2" stroke-linecap="round"/><text x="74" y="27" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">${label}</text>`;
  return svg({ w, h, title: label, desc: `${label} button`, css: `.cap{animation:p 6s ${i * 0.35}s infinite cubic-bezier(.3,0,.3,1)}@keyframes p{0%,86%,100%{transform:none}91%{transform:translateY(7px)}}`, body: base + `<g class="cap">${cap}</g>`, still: base + cap });
}
