// Embed trimmed copies of Inter (English) and Klee One (Japanese) into each profile SVG,
// holding only the letters each file uses, so every visitor sees the same fonts.
// Inter matches ericasaffron.com; the Japanese stays in the handwritten Klee One, since Inter has no Japanese.
const fs = require('fs'), { execFileSync } = require('child_process');
const S = require('os').tmpdir().replace(/\\/g, '/'); // scratch space for font subsets
const A = require('path').join(__dirname, '..', 'assets') + '/';
const PY = process.env.PYTHON || 'python'; // needs fonttools and brotli
const F = require('path').join(__dirname, 'fonts') + '/'; // Inter and Klee One .ttf files (not committed)
const INTER = { 400: 'Inter-Regular.ttf', 500: 'Inter-Medium.ttf', 600: 'Inter-SemiBold.ttf', 700: 'Inter-Bold.ttf' };
const JP = { 400: 'KleeOne-Regular.ttf', 500: 'KleeOne-SemiBold.ttf', 600: 'KleeOne-SemiBold.ttf', 700: 'KleeOne-SemiBold.ttf' };
const STACK = `'Inter','Klee One','Hiragino Maru Gothic ProN','Yu Gothic UI',sans-serif`;
const files = ['seasons/banner-spring.svg', 'seasons/banner-summer.svg', 'seasons/banner-autumn.svg', 'seasons/banner-winter.svg',
  'card-callout.svg', 'card-tarot.svg', 'card-habits.svg', 'currently.svg',
  'game-pusheen.svg', 'game-fifa.svg', 'game-warped.svg', 'game-nfs.svg'];
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
const isJP = ch => /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(ch);

function subset(font, chars, out) {
  fs.writeFileSync(out + '.txt', chars);
  execFileSync(PY, ['-I', '-m', 'fontTools.subset', F + font, `--text-file=${out}.txt`, '--flavor=woff2', `--output-file=${out}`, '--layout-features=kern,liga,palt']);
  return fs.readFileSync(out).toString('base64');
}

for (const f of files) {
  let t = fs.readFileSync(A + f, 'utf8').replace(/<style id="embedded-fonts">[\s\S]*?<\/style>/, ''); // safe to re-run
  t = t.replace(/font-family="[^"]*"/g, `font-family="${STACK}"`);
  if (f.startsWith('game-')) t = t.replace(/<text (?![^>]*font-weight)/g, '<text font-weight="600" ');
  // collect the characters used at each weight
  const used = {};
  for (const m of t.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)) {
    const w = (m[1].match(/font-weight="(\d+)"/) || [, '400'])[1];
    used[w] = (used[w] || '') + decode(m[2].replace(/<[^>]+>/g, ''));
  }
  let css = '';
  for (const [w, text] of Object.entries(used)) {
    const chars = [...new Set(text.replace(/\s/g, '') + ' ')];
    const latin = chars.filter(c => !isJP(c)).join(''), jp = chars.filter(isJP).join('');
    const base = S + '/sub-' + f.replace('seasons/', '').replace('.svg', '') + '-' + w;
    if (latin.trim()) css += `@font-face{font-family:'Inter';font-weight:${w};src:url(data:font/woff2;base64,${subset(INTER[w], latin, base + '-inter.woff2')}) format('woff2')}`;
    if (jp) css += `@font-face{font-family:'Klee One';font-weight:${w};src:url(data:font/woff2;base64,${subset(JP[w], jp, base + '-jp.woff2')}) format('woff2')}`;
  }
  t = t.replace('<defs>', `<defs><style id="embedded-fonts">${css}</style>`);
  fs.writeFileSync(A + f, t);
  console.log(f, Object.keys(used).join('/'), Math.round(fs.statSync(A + f).size / 1024) + ' KB');
}
// the live banner is a copy of the current season's (the GitHub Action keeps it current)
const m = new Date().getMonth() + 1, now = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
fs.copyFileSync(A + 'seasons/banner-' + now + '.svg', A + 'banner.svg');
console.log('banner.svg =', now);
