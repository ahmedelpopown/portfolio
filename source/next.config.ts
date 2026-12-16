import type { NextConfig } from "next";

/**
 * The site is a static export and has to work at any base path, because a
 * GitHub Pages project site is served from /<repo>/ rather than the root.
 *
 * NEXT_PUBLIC_BASE_PATH  e.g. "/ahmed-portfolio" - set at build time.
 * NEXT_PUBLIC_SITE_URL   e.g. "https://user.github.io/ahmed-portfolio" - the
 *                        public address, used for the absolute og:image URL.
 *
 * With both unset the build is exactly what a local `npx serve out` gives you.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Static HTML export: `next build` writes a plain `out/` folder that can be
  // dropped on Vercel, Netlify, GitHub Pages or any static host.
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  // trailing slash makes /work/ resolve to /work/index.html on Pages
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;
