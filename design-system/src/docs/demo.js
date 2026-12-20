// Small layout helpers for state and edge-case stories.
export const caption = (text) => `<p style="margin:0 0 4px;font-size:13px;color:var(--color-text-muted)">${text}</p>`;

// One block per state. Wrap the element in .s-hover, .s-focus or .s-active and point
// the story's `pseudo` parameter at it (storybook-addon-pseudo-states).
export const states = (items) =>
  `<div style="display:grid;gap:16px;max-width:420px">${items.map(([name, html]) => `<div>${caption(name)}${html}</div>`).join('')}</div>`;
