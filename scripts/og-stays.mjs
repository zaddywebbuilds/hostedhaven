// Per-stay social share images (1200×630 JPG) so shared stay links preview with that home.
// WebP previews are unreliable on WhatsApp, LinkedIn and iMessage, so these are JPG.
//   node scripts/og-stays.mjs
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
const manifest = JSON.parse(await fs.readFile(path.join(root, 'src', 'data', 'images.json'), 'utf8'));
const propDir = path.join(root, 'src', 'data', 'properties');

// Properties moved from one TypeScript array to a file each in Nov 2026. This
// script still scraped the old array, so it silently produced nothing from then
// on and any property added since had no share image at all.
const files = (await fs.readdir(propDir)).filter((f) => f.endsWith('.json'));
const props = [];
for (const f of files) {
  props.push(JSON.parse(await fs.readFile(path.join(propDir, f), 'utf8')));
}

// Take the cover and the city from the property itself, so the share image is
// the photo Megan put first in the admin and nothing has to be kept in step here.
const coverBaseFor = (p) => {
  const first = p.photos?.[0];
  if (first) return first.replace(/^\/images\//, '').replace(/-\d+\.webp$/, '');
  return null;
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');


const logo = await sharp(path.join(pub, 'images', 'brand', 'hosted-havens-logo-stacked-640.webp')).resize({ width: 150 }).toBuffer();
const logoMeta = await sharp(logo).metadata();
const outDir = path.join(pub, 'images', 'og', 'stays');
await fs.mkdir(outDir, { recursive: true });

let made = 0;
for (const prop of props) {
  const slug = prop.slug;
  const name = prop.name;
  const list = manifest.properties[slug];
  if (!list?.length) { console.warn('no photos for', slug); continue; }
  const wanted = coverBaseFor(prop);
  const cover = (wanted && list.find((e) => e.base === wanted)) || list[0];
  const photo = await sharp(path.join(pub, 'images', `${cover.base}-1280.webp`)).resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();

  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".42" stop-color="#2E2C16" stop-opacity="0"/>
      <stop offset="1" stop-color="#2E2C16" stop-opacity=".88"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="48" y="40" width="${logoMeta.width + 36}" height="${logoMeta.height + 28}" rx="18" fill="#FAF3E0" fill-opacity=".94"/>
  <text x="60" y="540" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="62" fill="#FAF3E0">${esc(name)}</text>
  <text x="62" y="588" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#E7CBA7" letter-spacing="1">Book direct with Hosted Havens · ${(prop.city || 'San Antonio')}, TX</text>
</svg>`;

  await sharp(photo)
    .composite([{ input: Buffer.from(overlay) }, { input: logo, top: 54, left: 66 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(outDir, `${slug}.jpg`));
  made++;
}
console.log(`og images written: ${made}/${props.length}`);
