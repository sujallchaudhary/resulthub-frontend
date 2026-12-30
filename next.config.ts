import type { NextConfig } from "next";

/** How long Cloudflare may keep a page. Matches `revalidate` in src/app/layout.tsx. */
const EDGE_TTL = 86400;

const nextConfig: NextConfig = {
  output: "standalone",
  // No longer than the shortest page lifetime (lib/cacheBriefly.ts), so Next leaves out
  // stale-while-revalidate. Browsers obey that header too, and would show yesterday's results
  // from their own cache, which we can't purge.
  expireTime: 60,
  experimental: {
    // Student pages are made on demand. Keep them in memory, not in tens of thousands of files.
    isrFlushToDisk: false,
  },
  async headers() {
    const admin = [
      // Admin dashboard: never index, never cache, never frame.
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "no-store" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    // Next marks these "max-age=0, must-revalidate", which sends every crawler to the origin.
    const crawlerFile = [{ key: "Cache-Control", value: `public, max-age=0, s-maxage=${EDGE_TTL}` }];
    return [
      { source: "/admin/:path*", headers: admin },
      { source: "/admin", headers: admin },
      { source: "/sitemap.xml", headers: crawlerFile },
      { source: "/robots.txt", headers: crawlerFile },
    ];
  },
};

export default nextConfig;
