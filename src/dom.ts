import { copy } from './copy';

type Attrs = Record<string, string | boolean | EventListener>;

/** Small element builder. Text is always inserted as text, never as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string | null)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (typeof value === 'function') el.addEventListener(name, value);
    else if (value === true) el.setAttribute(name, '');
    else if (value !== false) el.setAttribute(name, value);
  }
  el.append(...children.filter((c) => c !== null));
  return el;
}

/** Parses trusted, static SVG markup from art.ts. */
export function svg(markup: string): Element {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild!;
}

const dateFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export function errorPanel(onRetry: () => void): HTMLElement {
  return h(
    'div',
    { class: 'card', role: 'alert' },
    h('p', {}, copy.networkError),
    h('button', { class: 'button', type: 'button', click: onRetry }, copy.retry),
  );
}
