/**
 * Asset paths for a static export that may live under a sub-path.
 *
 * GitHub Pages serves a project site from /<repo>/, so a root-absolute path
 * like /projects/cms.webp 404s there. Every file in `public/` goes through this
 * helper, which prefixes the base path the build was made with.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prefix a path that points at something in `public/`. */
export function asset(path: string): string {
  if (!path || /^https?:|^data:|^mailto:|^tel:|^#/.test(path)) return path;
  return basePath + path;
}

/** The public address of the site, for absolute URLs in metadata. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
