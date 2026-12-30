// Game credit stickers: pastel kawaii die-cut stickers in different shapes, holding the official
// icons Erica provided (recoloured). Only some stickers peel, each from a different corner.
const fs = require('fs');
const OUT = process.env.OUT || require('path').join(__dirname, '..', 'assets') + '/';
const ICON_SUFFIX = process.env.ICON_SUFFIX || '-240tint'; // each logo tinted to match its sticker colour
const ICONS = require('path').join(__dirname, 'icons') + '/'; // the recoloured game logos (not committed)
const FONT = "'Klee One','Hiragino Maru Gothic ProN','Yu Gothic UI',sans-serif";
const INK = '#6b4a45';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f1 = n => n.toFixed(1);

// a rounded rectangle with a scalloped (wavy) edge
function scallop(x, y, w, h, r, amp, period) {
  const pts = [];
  const segs = [[x + r, y, x + w - r, y, 0, -1], [x + w, y + r, x + w, y + h - r, 1, 0], [x + w - r, y + h, x + r, y + h, 0, 1], [x, y + h - r, x, y + r, -1, 0]];
  const corners = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  let s = 0;
  const push = (px, py, nx, ny) => { const o = amp * (0.5 + 0.5 * Math.cos(2 * Math.PI * s / period)); pts.push([px + nx * o, py + ny * o]); };
  for (let i = 0; i < 4; i++) {
    const [x1, y1, x2, y2, nx, ny] = segs[i], len = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(len / 2);
    for (let k = 0; k < n; k++) { const t = k / n; push(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, nx, ny); s += len / n; }
    const [cx, cy, a0] = corners[i], arc = Math.PI * r / 2, m = Math.ceil(arc / 2);
    for (let k = 0; k < m; k++) { const a = (a0 + 90 * k / m) * Math.PI / 180; push(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)); s += arc / m; }
  }
  return 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
}

const SHAPES = {
  cloud: 'M52 136 C28 137 16 119 25 104 C11 95 16 70 38 70 C35 45 61 33 81 43 C91 22 124 20 138 40 C161 31 184 50 175 73 C192 81 190 111 171 117 C173 131 161 138 146 136 Z',
  pill: 'M61 28 H139 A47 47 0 0 1 139 122 H61 A47 47 0 0 1 61 28 Z',
  scallop: scallop(22, 20, 156, 112, 30, 5, 18),
  oval: 'M12 75 A88 63 0 1 1 188 75 A88 63 0 1 1 12 75 Z',
  card: 'M40 12 H160 A26 26 0 0 1 186 38 V112 A26 26 0 0 1 160 138 H40 A26 26 0 0 1 14 112 V38 A26 26 0 0 1 40 12 Z',
};

// peels: the region cut away from the sticker, and the curled-back flap that replaces it
const PEELS = {
  topLeft: { cut: 'M60.0 20.0 L8.0 62.0 L0 62 L0 0 L60 0 Z', flap: 'M60.0 20.0 L8.0 62.0 L31.8 63.3 Q46.4 64.1 51.6 47.4 Z' },
  bottomRight: { cut: 'M196.0 110.0 L158.0 148.0 L158 150 L200 150 L200 110 Z', flap: 'M196.0 110.0 L158.0 148.0 L163.0 129.4 Q166.0 118.0 177.4 115.0 Z' },
};

const stickers = [
  { file: 'game-pusheen.svg', icon: 'pusheen', shape: 'cloud', fill: '#fde1ea', rot: -4, size: [96, 96], iconY: 26, textY: 120, lines: ["Pusheen's Place"] },
  { file: 'game-fifa.svg', icon: 'fifa', shape: 'pill', fill: '#d9f2e6', rot: 3, size: [104, 58], iconY: 36, textY: 110, lines: ['FIFA Heroes'], peel: 'topLeft' },
  { file: 'game-warped.svg', icon: 'warped', shape: 'oval', fill: '#fff1c7', rot: -2, size: [116, 63], iconY: 24, textY: 104, lines: ['Warped Kart', 'Racers'] },
  { file: 'game-nfs.svg', icon: 'nfs', shape: 'card', fill: '#e7e1f7', rot: 2.5, size: [124, 48], iconY: 28, textY: 102, lines: ['Need for Speed', 'Unbound'], peel: 'bottomRight' },
];

for (const s of stickers) {
  const [w, h] = s.size;
  const img = `<image href="data:image/png;base64,${fs.readFileSync(ICONS + s.icon + ICON_SUFFIX + '.png').toString('base64')}" x="${100 - w / 2}" y="${s.iconY}" width="${w}" height="${h}"/>`;
  const title = s.lines.join(' ') + (s.small ? ` (${s.small})` : '');
  const text = s.lines.map((l, i) => `<text x="100" y="${s.textY + i * 17}" text-anchor="middle" font-family="${FONT}" font-size="${l.length > 18 ? 13.5 : 15.5}" fill="${INK}">${esc(l)}</text>`).join('')
    + (s.small ? `<text x="100" y="${s.textY + 15}" text-anchor="middle" font-family="${FONT}" font-size="10.5" fill="#9a7b74">${esc(s.small)}</text>` : '');
  const shape = SHAPES[s.shape], peel = s.peel && PEELS[s.peel];
  fs.writeFileSync(OUT + s.file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150" width="200" height="150" role="img" aria-label="${esc(title)}">
  <defs>
    <filter id="sh" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#b08a84" flood-opacity=".28"/></filter>
    ${peel ? `<filter id="soften"><feGaussianBlur stdDeviation=".6"/></filter><mask id="peel"><rect width="200" height="150" fill="#fff"/><path d="${peel.cut}" fill="#000"/></mask>
    <linearGradient id="back" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f7f1ee"/><stop offset="1" stop-color="#e8ddd9"/></linearGradient>
    <filter id="flapSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#8a6660" flood-opacity=".3"/></filter>` : ''}
  </defs>
  <g transform="rotate(${s.rot} 100 75)">
    <g${peel ? ' mask="url(#peel)"' : ''}>
      <path d="${shape}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round" filter="url(#sh)"/>
      <path d="${shape}" fill="${s.fill}"/>
      ${img}
      ${text}
    </g>
    ${peel ? `<path d="${peel.flap}" fill="url(#back)" stroke="#f3ebe7" stroke-width="3" stroke-linejoin="round" filter="url(#flapSh)"/>` : ''}
  </g>
</svg>
`);
}
console.log('stickers written');
