// Banner: a ruled notebook page with washi tape with handwritten text, highlighter swipes and pen doodles.
// Everything animates once (highlighters swipe on, doodles draw themselves) and then stays still.
const fs = require('fs');
const A = require('path').join(__dirname, '..', 'assets') + '/';
const FONT = "'Klee One','Hiragino Maru Gothic ProN','Yu Gothic UI',sans-serif";
const INK = '#5b4636';
const f1 = n => n.toFixed(1);

// seeded random, so the hand-drawn wobble is the same every build
let seed;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const j = a => (rnd() * 2 - 1) * a;

// a highlighter swipe: wobbly top and bottom edges, slanted chisel-tip ends
function highlighter(x, y, w, h) {
  const top = [], bot = [];
  for (let px = x; px <= x + w; px += 14) top.push([px + j(1), y + j(1.4)]);
  for (let px = x + w; px >= x; px -= 14) bot.push([px + j(1), y + h + j(1.4)]);
  top.push([x + w + 4, y + 2 + j(1)]);
  bot.unshift([x + w, y + h + j(1)]);
  bot.push([x - 4, y + h - 2 + j(1)]);
  return 'M' + [...top, ...bot].map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
}

// once-only animations; the final frame is the resting state, so it still looks right if animation is off
const swipe = (id, x, y, w, h, start) => `<clipPath id="${id}"><rect x="${x - 6}" y="${y - 4}" width="${w + 14}" height="${h + 8}">
      <animate attributeName="width" values="0;0;${w + 14}" keyTimes="0;${f1(start / (start + 0.5))};1" dur="${start + 0.5}s" fill="freeze"/></rect></clipPath>`;
const draw = (start, dur = 0.7) => `<animate attributeName="stroke-dashoffset" values="1;1;0" keyTimes="0;${(start / (start + dur)).toFixed(2)};1" dur="${start + dur}s" fill="freeze"/>`;
const pen = (d, colour, start, width = 2.2, extra = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" ${extra}>${draw(start)}</path>`;

// a slightly lopsided five-point star drawn in one stroke
function star(cx, cy, r) {
  const pts = [];
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; pts.push([cx + r * Math.cos(a) + j(1.2), cy + r * Math.sin(a) + j(1.2)]); }
  return 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
}
// a five-petal sakura outline
function sakura(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 5, b = a + 2 * Math.PI / 5;
    const p = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    const [x0, y0] = p(a, r * 0.25), [c1x, c1y] = p(a + 0.25, r * 1.25), [nx, ny] = p(a + Math.PI / 5, r * 0.82), [c2x, c2y] = p(b - 0.25, r * 1.25), [x1, y1] = p(b, r * 0.25);
    d += `${i ? 'L' : 'M'}${f1(x0)} ${f1(y0)} Q${f1(c1x)} ${f1(c1y)} ${f1(nx)} ${f1(ny)} Q${f1(c2x)} ${f1(c2y)} ${f1(x1)} ${f1(y1)} `;
  }
  return d + 'Z';
}

// the four seasons: what drifts across the page, and which flower or charm is doodled under "I'm"
const fall = [ // paths for things that fall from the top
  ['9s', '-5s', 'M480 -20 C520 36 440 84 500 210'], ['11s', '-2s', 'M620 -20 C580 48 680 102 600 210'],
  ['10s', '-4s', 'M360 -20 C410 54 330 108 400 210'], ['12s', '-6s', 'M830 -20 C790 42 860 96 800 210'], ['13s', '-1s', 'M250 -20 C300 60 200 114 280 210']];
const SEASONS = {
  spring: {
    words: 'sakura petals drifting across it', doodleWord: 'a sakura flower',
    def: '<path id="p" d="M0-9C5-9 8-4 6 2 4 7 0 9 0 9S-4 7-6 2C-8-4-5-9 0-9Z M0-9 L-1.5-5 0-6.5 1.5-5Z"/>',
    colours: ['#f4a7b6', '#f4a7b6', '#f7c6d0', '#f4a7b6', '#f7c6d0'], paths: fall, scale: [1, .8, 1, 1, 1],
    doodle: () => `<g transform="rotate(14 482 148)">${pen(sakura(482, 148, 12), '#e98aa0', 2.8, 2)}${pen('M482 148 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0', '#e98aa0', 3.2, 1.6)}</g>`,
  },
  summer: {
    words: 'little goldfish swimming across it', doodleWord: 'a furin wind chime',
    def: '<g id="p"><path d="M-7 0 L-13 -5 L-11.5 0 L-13 5 Z"/><path d="M-8 0 C-6 -5.5 4 -5.5 8 0 C4 5.5 -6 5.5 -8 0 Z"/><circle cx="4" cy="-1.2" r="1" fill="#5b4636"/></g>',
    colours: ['#f08a6e', '#f4a7b6', '#f2b84b'], scale: [1.6, 1.3, 1.45],
    paths: [['16s', '-6s', 'M-30 64 C180 44 380 96 580 62 S820 86 940 70'], ['19s', '-13s', 'M-30 150 C200 128 420 168 640 140 S860 150 940 132'], ['22s', '-2s', 'M-30 110 C240 92 460 128 700 104 S880 116 940 100']],
    doodle: () => `<g transform="rotate(-8 482 146)">${pen('M471 146 C471 132 493 132 493 146 Z M482 134 V129', '#8fb8d8', 2.8, 2)}${pen('M482 146 V153 M478.5 153 H485.5 V164 H478.5 Z', '#e98aa0', 3.2, 1.8)}</g>`,
  },
  autumn: {
    words: 'momiji leaves drifting across it', doodleWord: 'a momiji leaf',
    def: '<path id="p" d="M0-9 L2-4 L7-6 L5-1 L9 1 L4 3 L5 8 L0 5 L-5 8 L-4 3 L-9 1 L-5-1 L-7-6 L-2-4 Z"/>',
    colours: ['#e9876b', '#f2b84b', '#d9734e', '#f2b84b', '#e9876b'], paths: fall, scale: [1, .8, 1, .9, 1],
    doodle: () => `<g transform="rotate(12 482 146)">${pen('M482 132 L485 140 L494 137 L490 145 L497 149 L488 151 L490 159 L482 155 L474 159 L476 151 L467 149 L474 145 L470 137 L479 140 Z M482 163 L482 141 M482 151 L472 145 M482 151 L492 145', '#e9876b', 2.8, 2)}</g>`,
  },
  winter: {
    words: 'snowflakes drifting down it', doodleWord: 'a heart',
    def: '<path id="p0" d="M0 0L0.0 -6.5M0.0 -3.4L1.6 -5.0M0.0 -3.4L-1.6 -5.0M0.0 -5.2L1.1 -6.3M0.0 -5.2L-1.1 -6.3M0 0L5.6 -3.2M2.9 -1.7L5.1 -1.1M2.9 -1.7L3.5 -3.8M4.5 -2.6L6.0 -2.2M4.5 -2.6L4.9 -4.0M0 0L5.6 3.2M2.9 1.7L3.5 3.8M2.9 1.7L5.1 1.1M4.5 2.6L4.9 4.0M4.5 2.6L6.0 2.2M0 0L0.0 6.5M0.0 3.4L-1.6 5.0M0.0 3.4L1.6 5.0M0.0 5.2L-1.1 6.3M0.0 5.2L1.1 6.3M0 0L-5.6 3.2M-2.9 1.7L-5.1 1.1M-2.9 1.7L-3.5 3.8M-4.5 2.6L-6.0 2.2M-4.5 2.6L-4.9 4.0M0 0L-5.6 -3.3M-2.9 -1.7L-3.5 -3.8M-2.9 -1.7L-5.1 -1.1M-4.5 -2.6L-4.9 -4.0M-4.5 -2.6L-6.0 -2.2" fill="none" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/><path id="p1" d="M0 0L0.0 -6.5M0.0 -4.9L1.1 -6.5M0.0 -4.9L-1.1 -6.5M0 0L5.6 -3.2M4.2 -2.4L6.2 -2.3M4.2 -2.4L5.1 -4.3M0 0L5.6 3.2M4.2 2.4L5.1 4.3M4.2 2.4L6.2 2.3M0 0L0.0 6.5M0.0 4.9L-1.1 6.5M0.0 4.9L1.1 6.5M0 0L-5.6 3.2M-4.2 2.4L-6.2 2.3M-4.2 2.4L-5.1 4.3M0 0L-5.6 -3.3M-4.2 -2.5L-5.1 -4.3M-4.2 -2.5L-6.2 -2.3M0.0 -2.6L2.3 -1.3L2.3 1.3L0.0 2.6L-2.3 1.3L-2.3 -1.3Z" fill="none" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/><path id="p2" d="M0 0L0.0 -7.0M0.0 -2.4L1.1 -3.2M0.0 -2.4L-1.1 -3.2M0.0 -3.9L1.6 -5.0M0.0 -3.9L-1.6 -5.0M0.0 -5.4L1.1 -6.2M0.0 -5.4L-1.1 -6.2M0 0L6.1 -3.5M2.1 -1.2L3.3 -0.6M2.1 -1.2L2.2 -2.6M3.4 -1.9L5.1 -1.1M3.4 -1.9L3.5 -3.8M4.7 -2.7L5.9 -2.1M4.7 -2.7L4.8 -4.1M0 0L6.1 3.5M2.1 1.2L2.2 2.6M2.1 1.2L3.3 0.6M3.4 1.9L3.5 3.8M3.4 1.9L5.1 1.1M4.7 2.7L4.8 4.1M4.7 2.7L5.9 2.1M0 0L0.0 7.0M0.0 2.4L-1.1 3.2M0.0 2.4L1.1 3.2M0.0 3.9L-1.6 5.0M0.0 3.9L1.6 5.0M0.0 5.4L-1.1 6.2M0.0 5.4L1.1 6.2M0 0L-6.1 3.5M-2.1 1.2L-3.3 0.6M-2.1 1.2L-2.2 2.6M-3.4 1.9L-5.1 1.1M-3.4 1.9L-3.5 3.8M-4.7 2.7L-5.9 2.1M-4.7 2.7L-4.8 4.1M0 0L-6.1 -3.5M-2.1 -1.2L-2.2 -2.6M-2.1 -1.2L-3.3 -0.6M-3.4 -2.0L-3.5 -3.8M-3.4 -2.0L-5.1 -1.1M-4.7 -2.7L-4.8 -4.1M-4.7 -2.7L-5.9 -2.1" fill="none" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/><path id="p3" d="M0 0L0.0 -6.8M0.0 -4.6L1.4 -5.4M0.0 -4.6L-1.4 -5.4M0 0L5.9 -3.4M4.0 -2.3L5.4 -1.5M4.0 -2.3L4.0 -3.9M0 0L5.9 3.4M4.0 2.3L4.0 3.9M4.0 2.3L5.4 1.5M0 0L0.0 6.8M0.0 4.6L-1.4 5.4M0.0 4.6L1.4 5.4M0 0L-5.9 3.4M-4.0 2.3L-5.4 1.5M-4.0 2.3L-4.0 3.9M0 0L-5.9 -3.4M-4.0 -2.3L-4.0 -3.9M-4.0 -2.3L-5.4 -1.5M0 0L1.8 -3.1M0 0L3.6 0.0M0 0L1.8 3.1M0 0L-1.8 3.1M0 0L-3.6 0.0M0 0L-1.8 -3.1" fill="none" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/><path id="p4" d="M0 0L0.0 -6.0M0.0 -3.0L1.2 -4.4M0.0 -3.0L-1.2 -4.4M0.0 -4.4L1.1 -6.0M0.0 -4.4L-1.1 -6.0M0 0L5.2 -3.0M2.6 -1.5L4.4 -1.2M2.6 -1.5L3.2 -3.2M3.8 -2.2L5.8 -2.0M3.8 -2.2L4.7 -4.0M0 0L5.2 3.0M2.6 1.5L3.2 3.2M2.6 1.5L4.4 1.2M3.8 2.2L4.7 4.0M3.8 2.2L5.8 2.0M0 0L0.0 6.0M0.0 3.0L-1.2 4.4M0.0 3.0L1.2 4.4M0.0 4.4L-1.1 6.0M0.0 4.4L1.1 6.0M0 0L-5.2 3.0M-2.6 1.5L-4.4 1.2M-2.6 1.5L-3.2 3.2M-3.8 2.2L-5.8 2.0M-3.8 2.2L-4.7 4.0M0 0L-5.2 -3.0M-2.6 -1.5L-3.2 -3.2M-2.6 -1.5L-4.4 -1.2M-3.8 -2.2L-4.7 -4.0M-3.8 -2.2L-5.8 -2.0" fill="none" stroke-width=".75" stroke-linecap="round" stroke-linejoin="round"/>', ids: ['p0', 'p1', 'p2', 'p3', 'p4'],
    colours: ['#6f9fd3', '#ffffff', '#a9cbe8', '#4f86c2', '#ffffff'], paths: fall.map(([d, b, p]) => [parseFloat(d) * 1.3 + 's', b, p]), scale: [1.6, 1.3, 1.8, 1.4, 1.5], stroke: true,
    doodle: () => `<g transform="rotate(-10 482 148) translate(482 148) scale(.7) translate(-838 -117)">${pen('M838 112 C830 104 820 110 826 118 L838 130 L850 118 C856 110 846 104 838 112', '#e98aa0', 2.8, 3.1)}</g>`,
  },
};

// text sits at x 112; measured widths in Klee One: "こんにちは! I'm " 299, "Erica" 102, "UX designer" 121, "UX designer / " 135, "researcher" 109
const hl = [
  { id: 'h1', x: 435, y: 66, w: 105, h: 32, fill: '#ffd6e2', start: 1.0 },  // Erica
  { id: 'h2', x: 118, y: 120, w: 124, h: 18, fill: '#fff0b3', start: 1.6 }, // UX designer
  { id: 'h3', x: 259, y: 120, w: 112, h: 18, fill: '#cdf0df', start: 2.0 }, // researcher
];

function build(name) {
  seed = 7;
  const S = SEASONS[name];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 190" width="900" height="190" role="img" aria-labelledby="t d">
  <title id="t">こんにちは! I'm Erica</title>
  <desc id="d">A notebook page held down with washi tape, with ${S.words}. "Erica" is highlighted in pink, and "UX designer / researcher" in yellow and mint, with doodled stars, ${S.doodleWord} and hearts</desc>
  <defs>
    <pattern id="rule" width="900" height="28" patternUnits="userSpaceOnUse" y="22">
      <line x1="0" y1="27.5" x2="900" y2="27.5" stroke="#cfe0ea" stroke-width="1"/>
    </pattern>
    <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f7c6d0"/><circle cx="6" cy="6" r="2" fill="#fff" opacity=".85"/></pattern>
    <pattern id="stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#bfe3d0"/><rect width="4" height="10" fill="#e3f4ea"/></pattern>
    <pattern id="check" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fde7b0"/><rect width="7" height="7" fill="#fbd98a"/><rect x="7" y="7" width="7" height="7" fill="#fbd98a"/></pattern>
    <filter id="soft" x="-5%" y="-5%" width="110%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#8a6f5a" flood-opacity=".18"/>
    </filter>
    ${S.def}
    <filter id="frost" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation=".7" flood-color="#6f9fd3" flood-opacity=".9"/></filter>
    ${hl.map(h => swipe(h.id, h.x, h.y, h.w, h.h, h.start)).join('\n    ')}
  </defs>

  <!-- desk -->
  <rect width="900" height="190" rx="16" fill="#f6efe4"/>

  <!-- notebook page -->
  <g>
    <rect x="28" y="22" width="844" height="146" rx="10" fill="#fffaf2" filter="url(#soft)"/>
    <rect x="28" y="22" width="844" height="146" rx="10" fill="url(#rule)"/>
    <line x1="92" y1="22" x2="92" y2="168" stroke="#f3a9b5" stroke-width="1.5"/>
    <g fill="#f6efe4" stroke="#e6d9c6"><circle cx="56" cy="58" r="7"/><circle cx="56" cy="95" r="7"/><circle cx="56" cy="132" r="7"/></g>

    <!-- highlighter swipes, behind the writing -->
    <g opacity=".75">
      ${hl.map(h => `<path d="${highlighter(h.x, h.y, h.w, h.h)}" fill="${h.fill}" clip-path="url(#${h.id})"/>`).join('\n      ')}
    </g>

    <!-- handwriting -->
    <g font-family="${FONT}" fill="${INK}">
      <text x="118" y="92" font-size="42" font-weight="500">こんにちは！<tspan dx="-5">I'm Erica</tspan><animate attributeName="opacity" values="0;1" dur="1s" fill="freeze"/></text>
      <text x="120" y="134" font-size="21" fill="#7a6352">UX designer / researcher</text>
    </g>

    <!-- pen doodles, kept soft so they don't compete with the writing -->
    <g opacity=".45">
    ${pen(star(604, 126, 9), '#f2b84b', 2.4, 2.2)}
    <g transform="translate(232 156) rotate(12) scale(.55) translate(-838 -117)">${pen('M838 112 C830 104 820 110 826 118 L838 130 L850 118 C856 110 846 104 838 112', '#e98aa0', 3.3, 3.6)}</g>
    ${pen(star(842, 68, 6), '#f2b84b', 3.6, 1.8)}
    ${pen(star(722, 158, 5), '#f2b84b', 3.9, 1.8)}
    ${S.doodle()}
    <g transform="rotate(-16 656 50) translate(-182 -67) ">${pen('M838 112 C830 104 820 110 826 118 L838 130 L850 118 C856 110 846 104 838 112', '#e98aa0', 3.0, 2.2)}</g>
    <g transform="translate(64 0) rotate(30 708 128)">${pen('M720 132 C712 122 698 126 702 136 C705 146 720 144 722 132 C724 118 704 112 694 122', '#8fb8d8', 3.5, 2)}</g>
    </g>
  </g>

  <!-- washi tape -->
  <rect x="58" y="6" width="130" height="34" fill="url(#dots)" opacity=".9" transform="rotate(-6 123 23)"/>
  <rect x="712" y="8" width="140" height="34" fill="url(#stripes)" opacity=".9" transform="rotate(5 782 25)"/>
  <rect x="20" y="152" width="100" height="28" fill="url(#check)" opacity=".9" transform="rotate(4 70 166)"/>

  <!-- the season's motif drifts across a few times, then stops -->
  <g opacity=".85"${S.stroke ? ' filter="url(#frost)"' : ''}>
    ${S.paths.map(([dur, begin, path], i) => `<use href="#${S.ids ? S.ids[i] : 'p'}" ${S.stroke ? `stroke="${S.colours[i]}"` : `fill="${S.colours[i]}"`}${S.scale[i] !== 1 ? ` transform="scale(${S.scale[i]})"` : ''}><animateMotion dur="${dur}" begin="${begin}" repeatCount="3" rotate="auto" fill="freeze" path="${path}"/></use>`).join('\n    ')}
  </g>
</svg>
`;
  fs.writeFileSync(A + 'seasons/banner-' + name + '.svg', svg);
}
fs.mkdirSync(A + 'seasons', { recursive: true });
for (const name of Object.keys(SEASONS)) build(name);
// the live banner starts as the current season; the GitHub Action keeps it up to date after that
const m = new Date().getMonth() + 1, now = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
fs.copyFileSync(A + 'seasons/banner-' + now + '.svg', A + 'banner.svg');
console.log('banners written; live banner is', now);
