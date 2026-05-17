import type { NextConfig } from "next";
import path from "node:path";

const upstreamBookingApi =
  process.env.BOOKING_API_UPSTREAM ?? "https://test-booking-api.bid.workers.dev";

const config: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: process.cwd(),
  sassOptions: {
    includePaths: [path.join(process.cwd(), "src/styles")],
    silenceDeprecations: ["legacy-js-api"],
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // The upstream test API doesn't send CORS headers, so we proxy every call
  // through Next.js: the browser hits same-origin /api/booking/* and we
  // forward server-side. Keep this server-only — never expose the upstream
  // URL to the client bundle.
  async redirects() {
    return [
      { source: "/", destination: "/booking", permanent: false },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/api/booking/:path*",
        destination: `${upstreamBookingApi}/:path*`,
      },
    ];
  },
};

export default config;
