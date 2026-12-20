// Specs pages: the same eight sections for every component, read from its `*.specs.js` file.
// The "Production ready" page runs the same checks, so the table can't drift from the docs.
import React from 'react';
import { Canvas, Markdown, useOf } from '@storybook/addon-docs/blocks';
import tokens from '../../dist/tokens.json';
import { contrast } from '../lib/contrast.js';
import { L } from './blocks.jsx';

const cell = { padding: '8px 12px', borderBottom: '1px solid var(--color-border)', textAlign: 'left', verticalAlign: 'top' };
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 13 };

// Bilingual Markdown: both versions render, CSS shows the one that matches <html lang>.
const Md = ({ text }) =>
  text ? (
    <>
      <div className="l-es"><Markdown>{text.es}</Markdown></div>
      <div className="l-en"><Markdown>{text.en}</Markdown></div>
    </>
  ) : null;

const H2 = ({ n, es, en }) => (
  <h2>
    {n}. <L es={es} en={en} />
  </h2>
);

// Custom properties a component's CSS reads, in order of first use. Names outside the token groups
// (like --poster, set inline per card) are the component's own hooks, listed apart.
const groups = new Set(Object.keys({ ...tokens.light, ...tokens.shared }).map((k) => k.split('-')[0]));
const allVars = (css = '') => [...new Set([...css.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]))];
export const usedTokens = (css) => allVars(css).filter((n) => groups.has(n.split('-')[0]));
const hooks = (css) => allVars(css).filter((n) => !groups.has(n.split('-')[0]));
const isToken = (name) => name in tokens.light || name in tokens.shared;
const ratio = (fg, bg, theme) => contrast(tokens[theme][`color-${fg}`], tokens[theme][`color-${bg}`]);
const passes = ([fg, bg, min]) => ['light', 'dark'].every((th) => ratio(fg, bg, th) >= min);

export const points = [
  { key: 'use', es: 'Cuándo usarlo', en: 'Use / don\'t use', ok: (s) => Boolean(s.use && s.dontUse) },
  { key: 'anatomy', es: 'Anatomía', en: 'Anatomy', ok: (s) => s.anatomy?.length > 0 },
  { key: 'content', es: 'Contenido', en: 'Content', ok: (s) => s.content?.props?.length > 0 && s.content?.cases?.length > 0 },
  { key: 'variants', es: 'Variantes', en: 'Variants', ok: (s) => s.variants?.length > 0 },
  { key: 'states', es: 'Estados', en: 'States', ok: (s) => s.states?.length > 0 },
  { key: 'tokens', es: 'Tokens', en: 'Tokens', ok: (s) => usedTokens(s.css).length > 0 && usedTokens(s.css).every(isToken) },
  {
    key: 'a11y',
    es: 'Accesibilidad',
    en: 'Accessibility',
    ok: (s) => ['role', 'keyboard', 'focus', 'target', 'screenReader'].every((k) => s.a11y?.[k]) && s.a11y.contrast?.length > 0 && s.a11y.contrast.every(passes),
  },
  { key: 'dodont', es: 'Sí y no', en: 'Do / Don\'t', ok: (s) => Boolean(s.do && s.dont) },
];

export const isReady = (specs) => Boolean(specs) && points.every((p) => p.ok(specs));

const Table = ({ head, children }) => (
  <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14, margin: '12px 0' }}>
    <thead>
      <tr>{head.map((h, i) => <th key={i} style={{ ...cell, fontWeight: 700 }}>{h}</th>)}</tr>
    </thead>
    <tbody>{children}</tbody>
  </table>
);

// Renders stories of the current file by export name.
const Stories = ({ names = [], exports }) =>
  names.filter((n) => exports[n]).map((n) => <Canvas key={n} of={exports[n]} sourceState="none" />);

const Example = ({ kind, item }) => {
  const color = kind === 'do' ? 'var(--color-success)' : 'var(--color-danger)';
  return (
    <div style={{ flex: '1 1 260px', border: `2px solid ${color}`, borderRadius: 12, overflow: 'hidden' }}>
      <div className="l-es docs-story" style={{ padding: 16, background: 'var(--color-bg)' }} dangerouslySetInnerHTML={{ __html: item.html('es') }} />
      <div className="l-en docs-story" style={{ padding: 16, background: 'var(--color-bg)' }} dangerouslySetInnerHTML={{ __html: item.html('en') }} />
      <div style={{ padding: '8px 16px', borderTop: `2px solid ${color}` }}>
        <b style={{ color }}>{kind === 'do' ? <L es="Sí" en="Do" /> : <L es="No" en="Don't" />}</b>
        <Md text={item} />
      </div>
    </div>
  );
};

export const Specs = () => {
  const { csfFile, preparedMeta } = useOf('meta', ['meta']);
  const s = preparedMeta.parameters.specs;
  const ex = csfFile.moduleExports;
  const tk = usedTokens(s.css);
  return (
    <>
      <H2 n={1} es="Cuándo usarlo" en="Use / don't use" />
      <Table head={[<L es="Usalo" en="Use" />, <L es="No lo uses" en="Don't use" />]}>
        <tr>
          <td style={cell}><Md text={s.use} /></td>
          <td style={cell}><Md text={s.dontUse} /></td>
        </tr>
      </Table>

      <H2 n={2} es="Anatomía" en="Anatomy" />
      <Table head={['#', <L es="Parte" en="Part" />, <L es="Clase" en="Class" />, '']}>
        {s.anatomy.map((a, i) => (
          <tr key={a.part}>
            <td style={cell}>{i + 1}</td>
            <td style={cell}><b><L es={a.name.es} en={a.name.en} /></b></td>
            <td style={{ ...cell, ...mono }}>{a.part}</td>
            <td style={cell}><Md text={a} /></td>
          </tr>
        ))}
      </Table>

      <H2 n={3} es="Contenido" en="Content" />
      <Table head={['Prop', <L es="Tipo" en="Type" />, '']}>
        {s.content.props.map((p) => (
          <tr key={p.name}>
            <td style={{ ...cell, ...mono }}>{p.name}{p.required ? ' *' : ''}</td>
            <td style={{ ...cell, ...mono }}>{p.type}</td>
            <td style={cell}><Md text={p} /></td>
          </tr>
        ))}
      </Table>
      <h3><L es="Casos límite" en="Edge cases" /></h3>
      <Stories names={s.content.cases} exports={ex} />

      <H2 n={4} es="Variantes" en="Variants" />
      <Table head={[<L es="Variante" en="Variant" />, <L es="Cuándo" en="When" />]}>
        {s.variants.map((v) => (
          <tr key={v.name}>
            <td style={{ ...cell, ...mono }}>{v.name}</td>
            <td style={cell}><Md text={v} /></td>
          </tr>
        ))}
      </Table>
      <Stories names={s.variantStories} exports={ex} />

      <H2 n={5} es="Estados" en="States" />
      <Table head={[<L es="Estado" en="State" />, <L es="Qué cambia" en="What changes" />]}>
        {s.states.map((st) => (
          <tr key={st.name}>
            <td style={{ ...cell, ...mono }}>{st.name}</td>
            <td style={cell}><Md text={st} /></td>
          </tr>
        ))}
      </Table>
      <Stories names={s.stateStories} exports={ex} />

      <H2 n={6} es="Tokens" en="Tokens" />
      <p><L es="Leídos del CSS del componente." en="Read from the component's CSS." /></p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {tk.map((name) => (
          <code key={name} style={{ ...mono, color: isToken(name) ? undefined : 'var(--color-danger)' }}>
            --{name}{isToken(name) ? '' : ' ✗'}
          </code>
        ))}
      </div>
      {hooks(s.css).length > 0 && (
        <p>
          <L es="Variables propias:" en="Own variables:" /> {hooks(s.css).map((n) => <code key={n} style={mono}>--{n} </code>)}
        </p>
      )}

      <H2 n={7} es="Accesibilidad" en="Accessibility" />
      <Table head={['', '']}>
        {[
          ['role', 'Rol', 'Role'],
          ['keyboard', 'Teclado', 'Keyboard'],
          ['focus', 'Foco', 'Focus'],
          ['target', 'Área táctil', 'Touch target'],
          ['screenReader', 'Lector de pantalla', 'Screen reader'],
        ].map(([k, es, en]) => (
          <tr key={k}>
            <td style={{ ...cell, width: 160 }}><b><L es={es} en={en} /></b></td>
            <td style={cell}><Md text={s.a11y[k]} /></td>
          </tr>
        ))}
      </Table>
      <h3><L es="Contraste AA en los dos temas" en="AA contrast in both themes" /></h3>
      <Table head={[<L es="Par" en="Pair" />, <L es="Mínimo" en="Minimum" />, <L es="Claro" en="Light" />, <L es="Oscuro" en="Dark" />]}>
        {s.a11y.contrast.map(([fg, bg, min]) => (
          <tr key={fg + bg}>
            <td style={{ ...cell, ...mono }}>{fg} / {bg}</td>
            <td style={{ ...cell, ...mono }}>{min}:1</td>
            {['light', 'dark'].map((th) => {
              const r = ratio(fg, bg, th);
              return (
                <td key={th} style={{ ...cell, ...mono }}>
                  {r.toFixed(2)}:1 {r >= min ? '✓' : '✗'}
                </td>
              );
            })}
          </tr>
        ))}
      </Table>

      <H2 n={8} es="Sí y no" en="Do / Don't" />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <Example kind="do" item={s.do} />
        <Example kind="dont" item={s.dont} />
      </div>
    </>
  );
};

// Every component file, for the Production ready table.
const modules = import.meta.glob('../components/*.stories.js', { eager: true });
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const ReadyTable = () => {
  const rows = Object.values(modules)
    .map((m) => m.default)
    .sort((a, b) => a.title.localeCompare(b.title));
  const ready = rows.filter((m) => isReady(m.parameters?.specs)).length;
  return (
    <>
      <p>
        <b>{ready} / {rows.length}</b> <L es="listos" en="ready" />
      </p>
      <Table head={[<L es="Componente" en="Component" />, ...points.map((p, i) => <span key={p.key} title={p.en}>{i + 1}</span>), <L es="Estado" en="Status" />]}>
        {rows.map((m) => {
          const s = m.parameters?.specs;
          const ok = isReady(s);
          return (
            <tr key={m.title}>
              <td style={cell}><a href={`?path=/docs/${slug(m.title)}--specs`} target="_top">{m.title.split('/').pop()}</a></td>
              {points.map((p) => (
                <td key={p.key} style={{ ...cell, textAlign: 'center' }}>{s && p.ok(s) ? '✓' : '–'}</td>
              ))}
              <td style={{ ...cell, fontWeight: 700, color: ok ? 'var(--color-success)' : 'var(--color-text-muted)' }}>{ok ? 'Ready' : 'Missing'}</td>
            </tr>
          );
        })}
      </Table>
    </>
  );
};
