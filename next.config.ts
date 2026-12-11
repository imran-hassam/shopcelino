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
  // Old WordPress addresses (from when shopcelino.com was the WordPress site) still work.
  async redirects() {
    const WP = "https://wp.shopcelino.com";
    return [
      { source: "/product-category/:parent/:slug", destination: "/shop?category=:slug", permanent: true },
      { source: "/product-category/:slug", destination: "/shop?category=:slug", permanent: true },
      { source: "/my-account/:path*", destination: `${WP}/my-account/:path*`, permanent: false },
      { source: "/wp-admin/:path*", destination: `${WP}/wp-admin/:path*`, permanent: false },
      { source: "/wp-login.php", destination: `${WP}/wp-login.php`, permanent: false },
      { source: "/wp-content/:path*", destination: `${WP}/wp-content/:path*`, permanent: true },
    ];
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
