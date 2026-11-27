// Lager site/og.png (delingsbilde) og app-ikoner. Kjøres lokalt ved designendringer, ikke i CI.
// Bruk: npm i --no-save sharp && node tools/make-images.mjs   (eller SHARP=<sti til sharp/lib/index.js>)
import { pathToFileURL } from 'node:url';
const sharp = (await import(process.env.SHARP ? pathToFileURL(process.env.SHARP).href : 'sharp')).default;

const tile = (x, y, s, ch, bg, fg) => `<rect x="${x}" y="${y}" width="${s}" height="${s * 1.08}" rx="${s * 0.14}" fill="${bg}"/><text x="${x + s / 2}" y="${y + s * 0.8}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${s * 0.66}" fill="${fg}">${ch}</text>`;

function og() {
  const s = 104, gap = 12; let x = 90; const y = 150; let t = '';
  for (const [i, ch] of [...'FINNORD'].entries()) {
    t += tile(x, y, s, ch, i < 4 ? '#ffffff' : '#ffc72c', '#14213d');
    x += s + gap + (i === 3 ? 26 : 0);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#14213d"/>
<g opacity="0.07" stroke="#ffffff" stroke-width="2">${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="630"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 100 + 15}" x2="1200" y2="${i * 100 + 15}"/>`).join('')}</g>
${t}
<text x="92" y="380" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="700" fill="#ffffff">Kryssordhjelp, rim og ordlister</text>
<text x="92" y="440" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#c9d1e3">Ord som starter eller slutter på … · ??k?e · bokmål og nynorsk</text>
</svg>`;
}
function icon(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" fill="#14213d"/><rect x="8" y="8" width="48" height="48" rx="6" fill="#ffc72c"/><text x="12" y="22" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" fill="#14213d">1</text><text x="32" y="49" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="34" font-weight="800" fill="#14213d">f</text></svg>`;
}
await sharp(Buffer.from(og())).png({ compressionLevel: 9 }).toFile('site/og.png');
for (const n of [180, 192, 512]) await sharp(Buffer.from(icon(n))).png().toFile(`site/icon-${n}.png`);
console.log('site/og.png og ikoner laget');
