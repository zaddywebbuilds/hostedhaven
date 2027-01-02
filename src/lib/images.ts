import manifest from '../data/images.json';

export type ImgEntry = { base: string; ratio: number; widths: number[] };
export type CmsPhoto  = { url: string };
export type AnyImage  = ImgEntry | CmsPhoto;

export function isCmsPhoto(im: AnyImage): im is CmsPhoto {
  return 'url' in im;
}
export function imgUrl(im: AnyImage): string {
  return isCmsPhoto(im) ? im.url : `/images/${im.base}-1280.webp`;
}
export function imgThumbUrl(im: AnyImage): string {
  return isCmsPhoto(im) ? im.url : `/images/${im.base}-640.webp`;
}

const m = manifest as unknown as { properties: Record<string, ImgEntry[]>; brand: Record<string, ImgEntry> };

export function propertyImages(slug: string): ImgEntry[] {
  return m.properties?.[slug] ?? [];
}

// Every processed photo, indexed by the public URL of each of its widths. The
// admin lists a property's photos as URLs so Megan can see, reorder and remove
// them, and this maps each one back to its manifest entry. Without it a listed
// photo would render as a single flat image and the gallery would lose its
// responsive srcset.
const byUrl = new Map<string, ImgEntry>();
for (const list of Object.values(m.properties ?? {})) {
  for (const entry of list) {
    for (const w of entry.widths) byUrl.set(`/images/${entry.base}-${w}.webp`, entry);
  }
}

/** Photos in the order the admin lists them, falling back to the processed set. */
export function resolveImages(slug: string, cmsPhotos?: string[]): AnyImage[] {
  if (!cmsPhotos || cmsPhotos.length === 0) return propertyImages(slug);
  // A known URL keeps its responsive variants; anything uploaded stays as-is.
  return cmsPhotos.map((url) => byUrl.get(url) ?? { url });
}

export function coverImage(slug: string): ImgEntry | undefined {
  return propertyImages(slug)[0];
}

/** The cover a property actually shows: the first photo as ordered in the
 *  admin, falling back to the manifest when none has been set. coverImage
 *  alone ignores that order, so a card kept showing the old first photo
 *  after Megan reordered a gallery. */
export function coverFor(p: { slug: string; photos?: string[] }): ImgEntry | undefined {
  const first = p.photos?.[0];
  if (first) {
    const entry = byUrl.get(first);
    if (entry) return entry;
  }
  return propertyImages(p.slug)[0];
}

export function brandImage(key: string): ImgEntry | undefined {
  return m.brand?.[key];
}
