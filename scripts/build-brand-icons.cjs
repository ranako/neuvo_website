// Derive metadata artwork from the existing studio-owned logo.
const fs = require('node:fs');
const sharp = require('sharp');
async function main() {
 const svg = fs.readFileSync('public/images/hero/neuvo-logo.svg', 'utf8');
 const paths = [...svg.matchAll(/<path\b[^>]*\/>/g)].slice(0, 5).map(match => match[0]).join('');
 const mark = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="53" height="42" viewBox="0 0 53 42">' + paths + '</svg>');
 for (const [name, size] of [['neuvo-icon', 192], ['neuvo-apple', 180]]) {
  const input = await sharp(mark).resize({width: Math.round(size * .7), height: Math.round(size * .7), fit: 'contain', background: {r: 243, g: 239, b: 230, alpha: 0}}).png().toBuffer();
  await sharp({create: {width: size, height: size, channels: 4, background: '#F3EFE6'}}).composite([{input, gravity: 'center'}]).png().toFile('public/icons/' + name + '.png');
 }
 const logo = await sharp(Buffer.from(svg)).resize({width: 760}).png().toBuffer();
 await sharp({create: {width: 1200, height: 630, channels: 4, background: '#F3EFE6'}}).composite([{input: logo, gravity: 'center'}]).png().toFile('public/images/search/neuvo-social.png');
}
main().catch(error => {console.error(error.message); process.exitCode = 1;});
