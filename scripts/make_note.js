// "currently" sticky note for the About me section: a yellow note held on with washi tape.
// To update it, change the ITEMS below (end = where the text finishes, so the doodle sits just after it),
// then rerun this and embed_fonts.js.
const fs = require('fs');
const OUT = require('path').join(__dirname, '..', 'assets', 'currently.svg');
const FONT = "'Klee One','Hiragino Maru Gothic ProN','Yu Gothic UI',sans-serif";
const INK = '#5b4636';
const ITEMS = [
  { label: 'learning', value: 'data analytics', doodle: 'chart', end: 156 },
  { label: 'reading', value: 'Sherlock Holmes', doodle: 'magnifier', end: 180 },
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const DOODLES = {
  // three little bars and a baseline
  chart: (x, y) => `<path d="M${x} ${y} h22 M${x + 3} ${y} v-7 M${x + 10} ${y} v-13 M${x + 17} ${y} v-10" stroke="#8fb8d8" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  // a round lens and a handle
  magnifier: (x, y) => `<circle cx="${x + 8}" cy="${y - 10}" r="6.5" stroke="#e98aa0" stroke-width="2.2" fill="none"/><path d="M${x + 12.8} ${y - 5.2} L${x + 20} ${y + 2}" stroke="#e98aa0" stroke-width="2.6" stroke-linecap="round"/>`,
};

let body = '', y = 104;
for (const it of ITEMS) {
  body += `<text x="44" y="${y}" font-size="13" fill="#c76f86">${esc(it.label)}</text>
    <text x="44" y="${y + 22}" font-size="17" fill="${INK}">${esc(it.value)}</text>
    <g opacity=".6">${DOODLES[it.doodle] ? DOODLES[it.doodle](it.end + 8, y + 20) : ''}</g>`;
  y += 52;
}
const alt = 'A sticky note that says: currently ' + ITEMS.map(i => `${i.label} ${i.value}`).join(', ');

fs.writeFileSync(OUT, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 230" width="240" height="230" role="img" aria-label="${esc(alt)}">
  <defs>
    <filter id="sh" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="1" dy="4" stdDeviation="4" flood-color="#8a6f5a" flood-opacity=".22"/></filter>
    <pattern id="stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#bfe3d0"/><rect width="4" height="10" fill="#e3f4ea"/></pattern>
  </defs>
  <g transform="rotate(2 120 120)">
    <path d="M22 24 H218 V196 Q214 206 200 208 H22 Z" fill="#fff1b8" filter="url(#sh)"/>
    <path d="M200 208 Q214 206 218 196 Q206 198 200 208 Z" fill="#f4dc8f"/>
    <g stroke="#f0d98a" stroke-width="1"><line x1="34" y1="132" x2="206" y2="132"/><line x1="34" y1="184" x2="206" y2="184"/></g>
    <path d="M40 57.5 L72 56.8 L104 57.6 L136 56.6 L145 57.2 L148 66 L144 75.2 L118 75.8 L86 75 L54 75.9 L38 74.6 L41 66 Z" fill="#ffd6e2" opacity=".85"/>
    <g font-family="${FONT}">
      <text x="44" y="70" font-size="24" fill="${INK}">currently...</text>
      ${body}
    </g>
  </g>
  <rect x="84" y="6" width="76" height="26" fill="url(#stripes)" opacity=".9" transform="rotate(-5 122 19)"/>
</svg>
`);
console.log('note written');
