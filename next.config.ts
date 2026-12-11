import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Only the homepage hero photo goes through Vercel's image optimisation
  // (resized + cached at the edge, because the WordPress server is slow).
  images: {
    // WordPress (and its media) lives at wp.shopcelino.com; shopcelino.com itself is this site.
    remotePatterns: [new URL("https://wp.shopcelino.com/wp-content/uploads/**")],
    qualities: [80],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
