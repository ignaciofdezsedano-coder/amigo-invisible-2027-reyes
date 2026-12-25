// Original, hand-written SVG artwork. Static strings only.

export const star = `
<svg class="star" viewBox="0 0 160 70" aria-hidden="true">
  <path class="star-tail" d="M76 34C52 40 30 52 6 66c30-8 54-16 76-24z"/>
  <path class="star-body" d="M92 4l6 22 24 6-24 6-6 24-6-24-24-6 24-6z"/>
  <circle cx="134" cy="16" r="2"/><circle cx="24" cy="18" r="1.5"/><circle cx="146" cy="54" r="1.5"/>
</svg>`;

// The three kings, caught mid-moment: a laugh, a peek into a present, a wave.
const ink = '#2a1a2e';
const crown = (jewel: string) => `
  <g transform="translate(0 9)">
  <path fill="#f5c451" d="M-22-30l-3-24 13 11 12-18 12 18 13-11-3 24z"/>
  <rect fill="#e0a92e" x="-23" y="-33" width="46" height="7" rx="3"/>
  <circle cx="0" cy="-41" r="3.5" fill="${jewel}"/>
  </g>`;
const cheeks = `<g fill="#e8707a" opacity="0.45"><circle cx="-14" cy="4" r="5"/><circle cx="14" cy="4" r="5"/></g>`;
const robe = (main: string, trim: string) => `
  <path fill="${main}" d="M-24 24C-40 44-44 80-46 108h92C44 80 40 44 24 24z"/>
  <path fill="${trim}" d="M-7 30h14l5 78h-24z"/>`;
const hand = (x: number, y: number, skin: string) => `<circle cx="${x}" cy="${y}" r="7" fill="${skin}"/>`;
const sleeve = (d: string, colour: string) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="13" stroke-linecap="round"/>`;

const melchor = `
<g transform="translate(58 78)">
  ${robe('#b4304f', '#f5c451')}
  <circle r="23" fill="#f2c9a5"/>
  <path fill="#f4f1ea" d="M-23-4c-6 22 3 42 23 50 20-8 29-28 23-50-6 12-13 12-23 9-10 3-17 3-23-9z"/>
  ${cheeks}
  <g fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round">
    <path d="M-13-6q5-6 10 0M3-6q5-6 10 0"/>
  </g>
  <path fill="#7a1f35" d="M-9 11q9 13 18 0z"/>
  <path fill="#fff" d="M-12 11q6-7 12-2 6-5 12 2-7 3-12 0-5 3-12 0z"/>
  ${crown('#2f7de1')}
  ${sleeve('M-25 40Q-34 66-14 68', '#8f2440')}${sleeve('M25 40Q34 66 14 68', '#8f2440')}
  <rect x="-15" y="54" width="30" height="24" rx="3" fill="#2e9e6b"/>
  <path stroke="#fff1c2" stroke-width="4" d="M0 54v24M-15 64h30"/>
  ${hand(-15, 68, '#f2c9a5')}${hand(15, 68, '#f2c9a5')}
</g>`;

const gaspar = `
<g transform="translate(150 76)">
  ${robe('#2a62b8', '#fff1c2')}
  <g transform="rotate(9)">
    <circle r="23" fill="#e9b48c"/>
    <path fill="#a4532a" d="M-23-2c-2 20 8 33 23 34 15-1 25-14 23-34-5 13-13 14-23 11-10 3-18 2-23-11z"/>
    ${cheeks}
    <g fill="#fff"><circle cx="-8" cy="-6" r="6"/><circle cx="8" cy="-6" r="6"/></g>
    <g fill="${ink}"><circle cx="-6" cy="-4" r="3"/><circle cx="10" cy="-4" r="3"/></g>
    <path fill="none" stroke="#7a3b1c" stroke-width="2.5" stroke-linecap="round" d="M-14-13.5q6-4 11-1M3-15q6-2 10 2"/>
    <ellipse cx="2" cy="13" rx="4" ry="5" fill="#7a1f35"/>
    ${crown('#c8385a')}
  </g>
  ${sleeve('M-25 40Q-36 70-16 70', '#1f4c93')}${sleeve('M25 40Q42 46 24 42', '#1f4c93')}
  <rect x="-16" y="60" width="34" height="26" rx="3" fill="#c8385a"/>
  <path stroke="#f5c451" stroke-width="4" d="M1 60v26"/>
  <path fill="#e25c79" d="M-19 55l37-11 3 8-37 11z"/>
  ${hand(-17, 72, '#e9b48c')}${hand(22, 45, '#e9b48c')}
</g>`;

const baltasar = `
<g transform="translate(242 78)">
  ${robe('#22805a', '#f5c451')}
  <circle r="23" fill="#8a5636"/>
  <path fill="#241612" d="M-23-1c0 18 9 29 23 30 14-1 23-12 23-30-5 12-13 14-23 11-10 3-18 1-23-11z"/>
  ${cheeks}
  <circle cx="-8" cy="-6" r="3" fill="${ink}"/>
  <path fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" d="M3-6q5-5 10 0"/>
  <path fill="#fff" d="M-10 10q10 14 20 0z"/>
  ${crown('#2e9e6b')}
  ${sleeve('M25 38Q46 30 44 4', '#186344')}${sleeve('M-25 40Q-34 66-12 66', '#186344')}
  ${hand(44, -1, '#8a5636')}
  <path fill="none" stroke="#fff1c2" stroke-width="2.5" stroke-linecap="round" d="M55-12q6 8 2 18M32-14q-4 5-4 11"/>
  <path fill="#7a3fa0" d="M-20 62h26l4 22h-34z"/>
  <rect x="-22" y="56" width="30" height="8" rx="3" fill="#f5c451"/>
  ${hand(-12, 68, '#8a5636')}
</g>`;

export const kings = `
<svg class="kings" viewBox="-4 12 312 180" role="img" aria-label="Los tres Reyes Magos">
  <ellipse cx="150" cy="184" rx="142" ry="6" fill="#00000055"/>
  ${melchor}${baltasar}${gaspar}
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
