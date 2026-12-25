// Original, hand-written SVG artwork. Static strings only.

export const star = `
<svg class="star" viewBox="0 0 160 70" aria-hidden="true">
  <path class="star-tail" d="M76 34C52 40 30 52 6 66c30-8 54-16 76-24z"/>
  <path class="star-body" d="M92 4l6 22 24 6-24 6-6 24-6-24-24-6 24-6z"/>
  <circle cx="134" cy="16" r="2"/><circle cx="24" cy="18" r="1.5"/><circle cx="146" cy="54" r="1.5"/>
</svg>`;

const crown = (x: number, jewel: string) => `
  <g transform="translate(${x} 0)">
    <path class="crown" d="M4 40L0 8l14 14L24 2l10 20L48 8l-4 32z"/>
    <rect class="crown" x="4" y="43" width="40" height="7" rx="2"/>
    <circle cx="24" cy="30" r="5" fill="${jewel}"/>
  </g>`;

export const crowns = `
<svg class="crowns" viewBox="0 0 180 52" aria-hidden="true">
  ${crown(0, '#c8385a')}${crown(66, '#2f7de1')}${crown(132, '#2e9e6b')}
</svg>`;

export const stage = `
<svg class="stage" viewBox="0 0 240 240" aria-hidden="true">
  <g class="paper">
    <g class="paper-folded">
      <path fill="#fff6df" d="M92 112h56v44H92z"/>
      <path fill="#e8d9b0" d="M92 112l28 22 28-22z"/>
    </g>
  </g>
  <g class="hat">
    <ellipse cx="120" cy="140" rx="78" ry="17" fill="#2a1a52"/>
    <ellipse cx="120" cy="140" rx="54" ry="10" fill="#0a0620"/>
    <path fill="#3d2673" d="M66 140c2 30 7 58 14 74 12 12 68 12 80 0 7-16 12-44 14-74-14 13-94 13-108 0z"/>
    <path fill="#f5c451" d="M70 165c18 11 82 11 100 0l-3 16c-18 10-76 10-94 0z"/>
    <path fill="#fff1c2" d="M120 172l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
  </g>
</svg>`;
