/**
 * Inline SVG icons for JS-created simulator chrome (transport).
 * Mirrors src/components/Icon.astro: same 24 grid, 1.8 stroke,
 * currentColor, decorative (aria-hidden, focusable="false") — the
 * buttons carrying these icons all keep visible text labels, so the
 * glyphs never carry the accessible name. Built with createElementNS
 * (the security gate in tests/ bans HTML-string sinks in src/).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

// [tag, attrs, children?] tuples drawn on the shared 24 grid.
type NodeSpec = [string, Record<string, string>, NodeSpec[]?];

const PATHS: Record<string, NodeSpec[]> = {
  play: [['path', { d: 'M8.5 5 L19 12 L8.5 19 Z' }]],
  pause: [
    ['path', { d: 'M8.5 5 V19' }],
    ['path', { d: 'M15.5 5 V19' }],
  ],
  speaker: [
    ['path', { d: 'M4 10 V14 H7 L13 18 V6 L7 10 Z' }],
    ['path', { d: 'M16 9.5 Q17.8 12 16 14.5' }],
    ['path', { d: 'M18.5 7 Q20.8 12 18.5 17' }],
  ],
  fit: [
    ['path', { d: 'M4 9 V4 H9' }],
    ['path', { d: 'M15 4 H20 V9' }],
    ['path', { d: 'M20 15 V20 H15' }],
    ['path', { d: 'M9 20 H4 V15' }],
  ],
  help: [
    ['circle', { cx: '12', cy: '12', r: '8.5' }],
    ['path', { d: 'M9.8 9.6 Q10 7.2 12.1 7.2 Q14.2 7.2 14.2 9.3 Q14.2 11.2 12.1 12.3 V13.4' }],
    ['circle', { cx: '12.1', cy: '16.6', r: '1', fill: 'currentColor', stroke: 'none' }],
  ],
  layers: [
    ['path', { d: 'M12 4 L21 9 L12 14 L3 9 Z' }],
    ['path', { d: 'M4.5 13.5 L12 17.8 L19.5 13.5' }],
    ['path', { d: 'M4.5 17.5 L12 21.5 L19.5 17.5' }],
  ],
};

export type UiIconName = keyof typeof PATHS;

function build(spec: NodeSpec): Element {
  const [tag, attrs, children] = spec;
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  for (const child of children ?? []) el.appendChild(build(child));
  return el;
}

export function uiIcon(name: UiIconName, size = 16): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg') as SVGSVGElement;
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const spec of PATHS[name]) svg.appendChild(build(spec));
  return svg;
}
