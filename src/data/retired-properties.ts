/**
 * Properties that were on the site and have since been removed.
 *
 * Two things outlive a deletion. Astro stops generating the property page, but
 * the copy already uploaded to Hostinger stays put, because the deploy uploads
 * files and never removes them; the old URL keeps serving a stale listing.
 * Articles that linked to the property are also left pointing at it.
 *
 * Naming a slug here republishes its URL as a redirect to the stays index. That
 * overwrites the stale file on the server and keeps old inbound links working.
 *
 * Slugs an article still links to are picked up automatically (see
 * missingPropertyRefs in articles.ts), so this list is only needed for
 * properties nothing links to, which would otherwise be missed.
 */
export const retiredPropertySlugs: string[] = [
  // Removed by Megan from the admin, 2026-11-06.
  'grass-hollow',
  'evergreen-1',
  'evergreen-2',

  // Retired 2026-12-31. Megan took the Collins Garden studios and the Crashpad
  // rooms off the site, and confirmed they come off Airbnb and Hospitable too.
  // All thirteen are listed rather than leaning on the automatic detection,
  // which only catches a slug an article happens to link to: seven of these
  // are not linked anywhere and would have served a plain 404 to anyone
  // arriving from Google or an old booking confirmation.
  's-park-1a',
  's-park-1b',
  's-park-1c',
  's-park-1d',
  's-park-2a',
  's-park-2b',
  's-park-2c',
  's-park-2d',
  'ccp-1',
  'ccp-2',
  'ccp-3',
  'ccp-4',
  'ccp-5',

  // Retired 2027-01-01.
  'retama-hollow',
];
