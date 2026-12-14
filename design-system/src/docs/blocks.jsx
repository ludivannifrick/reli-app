// Doc blocks that read the generated tokens, so the docs can never drift from the CSS.
import React from 'react';
import tokens from '../../dist/tokens.json';
import { contrast } from '../lib/contrast.js';
import { pairs } from '../lib/pairs.js';

// Text in both languages; CSS shows the one that matches <html lang>.
export const L = ({ es, en }) => (
  <>
    <span className="l-es">{es}</span>
    <span className="l-en">{en}</span>
  </>
);

export const TypeSample = () => (
  <div style={{ fontFamily: 'Rubik', margin: '16px 0' }}>
    <div style={{ fontWeight: 700, fontSize: 40, lineHeight: 1.2, marginBottom: 4 }}>
      <b style={{ fontSize: 'inherit' }}>
        <L es="Mi" en="My" /> <span style={{ color: 'var(--color-primary)', font: 'inherit' }}><L es="videoteca" en="library" /></span>
      </b>
    </div>
    <div style={{ fontSize: 18, lineHeight: 1.5 }}>
      <L es="¿Ya la viste? Tiene un 8,7 en IMDb y 97% en Rotten Tomatoes." en="Seen it yet? It has 8.7 on IMDb and 97% on Rotten Tomatoes." />{' '}
      <b><L es="Recomendar" en="Recommend" /></b>
    </div>
  </div>
);

export const VoiceSample = () => (
  <div style={{ fontFamily: 'Rubik', fontWeight: 700, fontSize: 18, background: 'var(--color-accent)', color: 'var(--color-text-on-accent)', display: 'inline-block', padding: '8px 12px', borderRadius: 16, margin: '8px 0 16px' }}>
    <L es="Sí, me quedé todo el domingo." en="Yep, spent all Sunday on it." />
  </div>
);

const cell = { padding: '8px 12px', borderBottom: '1px solid var(--color-border)', textAlign: 'left', verticalAlign: 'middle' };
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 13 };

const Table = ({ head, rows }) => (
  <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14 }}>
    <thead>
      <tr>{head.map((h) => <th key={typeof h === 'string' ? h : h.props.es} style={{ ...cell, fontWeight: 700 }}>{h}</th>)}</tr>
    </thead>
    <tbody>{rows}</tbody>
  </table>
);

const Chip = ({ hex }) => (
  <span style={{ display: 'inline-block', width: 28, height: 28, borderRadius: 8, background: hex, border: '1px solid rgb(0 0 0 / 0.15)', verticalAlign: 'middle' }} />
);

export const Palette = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
    {Object.entries(tokens.primitive).map(([name, hex]) => (
      <div key={name} style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
        <div style={{ height: 64, background: hex }} />
        <div style={{ padding: '8px 10px', fontSize: 13, lineHeight: 1.4 }}>
          <b>{name}</b>
          <div style={mono}>{hex}</div>
        </div>
      </div>
    ))}
  </div>
);

export const SemanticColors = () => (
  <Table
    head={['Token', <L es="Pochoclo (claro)" en="Pochoclo (light)" />, <L es="Función de noche (oscuro)" en="Función de noche (dark)" />]}
    rows={Object.keys(tokens.light).map((k) => (
      <tr key={k}>
        <td style={{ ...cell, ...mono }}>--{k}</td>
        <td style={cell}><Chip hex={tokens.light[k]} /> <span style={mono}>{tokens.light[k]}</span></td>
        <td style={cell}><Chip hex={tokens.dark[k]} /> <span style={mono}>{tokens.dark[k]}</span></td>
      </tr>
    ))}
  />
);

export const ContrastTable = () => (
  <Table
    head={[<L es="Uso" en="Use" />, <L es="Par" en="Pair" />, <L es="Mínimo" en="Minimum" />, <L es="Claro" en="Light" />, <L es="Oscuro" en="Dark" />]}
    rows={pairs.map(([fg, bg, min, use]) => {
      const res = ['light', 'dark'].map((t) => {
        const f = tokens[t][`color-${fg}`];
        const b = tokens[t][`color-${bg}`];
        const r = contrast(f, b);
        return (
          <td key={t} style={cell}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: b, color: f, border: `2px solid ${f}`, borderRadius: 6, padding: '2px 8px', fontWeight: 700 }}>Aa</span>
              <span style={mono}>{r.toFixed(2)}:1</span>
              <span>{r >= min ? <L es="✓ pasa" en="✓ pass" /> : <L es="✗ no pasa" en="✗ fail" />}</span>
            </span>
          </td>
        );
      });
      return (
        <tr key={fg + bg}>
          <td style={cell}>{use}</td>
          <td style={{ ...cell, ...mono }}>{fg} / {bg}</td>
          <td style={cell}>{min}:1</td>
          {res}
        </tr>
      );
    })}
  />
);

const sharedBy = (prefix) => Object.entries(tokens.shared).filter(([k]) => k.startsWith(prefix));

export const TypeScale = () => (
  <Table
    head={['Token', <L es="Tamaño" en="Size" />, <L es="Muestra" en="Sample" />]}
    rows={sharedBy('font-size').map(([k, v]) => (
      <tr key={k}>
        <td style={{ ...cell, ...mono }}>--{k}</td>
        <td style={{ ...cell, ...mono }}>{v}</td>
        <td style={{ ...cell, fontFamily: tokens.shared['font-family-base'], fontSize: v, lineHeight: 1.25, fontWeight: parseInt(v) >= 18 ? 700 : 400 }}>
          <L es="¿Ya la viste? Tiene un 8,1 en IMDb" en="Seen it yet? It has 8.1 on IMDb" />
        </td>
      </tr>
    ))}
  />
);

export const SpaceScale = () => (
  <Table
    head={['Token', <L es="Valor" en="Value" />, '']}
    rows={sharedBy('space').map(([k, v]) => (
      <tr key={k}>
        <td style={{ ...cell, ...mono }}>--{k}</td>
        <td style={{ ...cell, ...mono }}>{v}</td>
        <td style={cell}><span style={{ display: 'inline-block', height: 16, width: v, background: 'var(--color-primary)', borderRadius: 4 }} /></td>
      </tr>
    ))}
  />
);

export const RadiusScale = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
    {sharedBy('radius').map(([k, v]) => (
      <div key={k} style={{ fontSize: 13 }}>
        <div style={{ width: 88, height: 64, background: 'var(--color-accent)', border: '2px solid var(--color-text)', borderRadius: v }} />
        <div style={mono}>--{k}</div>
        <div style={mono}>{v}</div>
      </div>
    ))}
  </div>
);

export const ShadowScale = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, padding: 16, background: 'var(--color-bg)', borderRadius: 12 }}>
    {sharedBy('shadow').map(([k, v]) => (
      <div key={k} style={{ width: 160, padding: 16, borderRadius: 16, background: 'var(--color-surface)', boxShadow: v, fontSize: 13 }}>
        <b style={mono}>--{k}</b>
        <div style={{ ...mono, marginTop: 6, color: 'var(--color-text-muted)' }}>{v}</div>
      </div>
    ))}
  </div>
);

export const MotionTable = () => (
  <Table
    head={['Token', <L es="Valor" en="Value" />]}
    rows={sharedBy('motion').map(([k, v]) => (
      <tr key={k}>
        <td style={{ ...cell, ...mono }}>--{k}</td>
        <td style={{ ...cell, ...mono }}>{v}</td>
      </tr>
    ))}
  />
);
