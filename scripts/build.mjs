// node scripts/build.mjs   draws every image in assets/
import fs from 'node:fs';
import { key, keys } from './key.mjs';
import { stack } from './stack.mjs';
import { wordmark } from './wordmark.mjs';

const out = (name, s) => { fs.writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), s); console.log(name, `${(s.length / 1024).toFixed(0)} KB`); };
const each = (name, draw) => { for (const mode of ['light', 'dark']) for (const narrow of [false, true]) out(`${name}-${mode}${narrow ? '-narrow' : ''}`, draw(mode, narrow)); };

each('name', wordmark);
each('stack', stack);
for (const k of keys) out(`key-${k}`, key(k));
