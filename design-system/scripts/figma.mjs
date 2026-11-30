// Writes Figma-ready variable files (DTCG JSON, one file per collection and mode) to dist/figma/.
// Import them in Figma: Local variables > Import. Values are resolved, so each file stands alone.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const src = JSON.parse(readFileSync(new URL('tokens/tokens.json', root), 'utf8'));
const get = (path) => path.split('.').reduce((o, k) => o?.[k], src);
const resolve = (v) => (typeof v === 'string' && v.startsWith('{') ? resolve(get(v.slice(1, -1)).$value) : v);

// Converts a token group to Figma-friendly tokens: colors stay hex, px and ms become numbers.
const convert = (node) =>
  Object.fromEntries(
    Object.entries(node)
      .filter(([k]) => !k.startsWith('$'))
      .map(([k, v]) => {
        if (!('$value' in v)) return [k, convert(v)];
        const value = resolve(v.$value);
        const out =
          v.$type === 'color'
            ? { $type: 'color', $value: value }
            : typeof value === 'number' || /^-?[\d.]+(px|ms)$/.test(value)
              ? { $type: 'number', $value: parseFloat(value) }
              : { $type: 'string', $value: value };
        if (v.$description) out.$description = v.$description;
        return [k, out];
      }),
  );

const out = new URL('dist/figma/', root);
mkdirSync(out, { recursive: true });
const files = {
  'primitives.tokens.json': { color: convert(src.primitive.color) },
  'theme.light.tokens.json': convert(src.theme.light),
  'theme.dark.tokens.json': convert(src.theme.dark),
  'base.tokens.json': convert({
    font: { size: src.font.size, weight: src.font.weight, 'line-height': src.font['line-height'] },
    space: src.space,
    size: src.size,
    radius: src.radius,
    border: src.border,
  }),
};
for (const [name, data] of Object.entries(files)) writeFileSync(new URL(name, out), JSON.stringify(data, null, 2) + '\n');
console.log(`figma: ${Object.keys(files).length} files in dist/figma/`);
