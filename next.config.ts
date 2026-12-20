import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Content-Security-Policy:
  // - 'unsafe-inline' on script/style is required because Next.js emits inline
  //   bootstrap + JSON-LD scripts/styles; a strict nonce policy would require
  //   deeper middleware refactoring and is tracked separately.
  // - 'unsafe-eval' is included only in development — React's HMR / Fast Refresh
  //   use eval() to reconstruct callstacks across module boundaries. Production
  //   builds never use eval(), so we omit it there.
  // - frame-ancestors 'none' replaces X-Frame-Options for modern browsers
  //   (we keep X-Frame-Options for legacy UAs).
  // - GA4 endpoints, Vercel Blob, Google Fonts, Font Awesome CDN, Calendly
  //   are explicit allowlist entries.
  // - data:/blob: on img-src allow Next/Image generated sources.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://*.googletagmanager.com`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.vercel-storage.com https://*.public.blob.vercel-storage.com",
      "frame-src 'self' https://calendly.com https://www.google.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self' https://calendly.com",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/images/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Production only: in `next dev`, chunk filenames are NOT content-hashed,
      // so a year-long immutable cache makes the browser keep stale CSS/JS
      // after edits (Next.js warns about this at startup).
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/_next/static/(.*)",
              headers: [
                { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
              ],
            },
          ]
        : []),
    ];
  },
  async redirects() {
    return [
      // Apex growmos.com → www.growmos.com (canonical host)
      {
        source: "/:path*",
        has: [{ type: "host", value: "growmos.com" }],
        destination: "https://www.growmos.com/:path*",
        permanent: true,
      },
      // Localhost-style dev port on www → strip port
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.growmos.com:3000" }],
        destination: "https://www.growmos.com/:path*",
        permanent: true,
      },
      // Legacy single-service pages → the 3 core pillars. Permanent so search
      // rankings and bookmarks carry over.
      ...[
        ["/meta-ads", "/services/online-presence"],
        ["/google-ads", "/services/online-presence"],
        ["/social-media-management", "/services/online-presence"],
        ["/ai-video-editing", "/services/online-presence"],
        ["/data-pipeline-engineering", "/services/gtm-engineering"],
        ["/cloud-data-warehousing", "/services/gtm-engineering"],
        ["/bi-dashboards", "/services/gtm-engineering"],
        ["/bi-reporting-ai", "/services/gtm-engineering"],
        ["/crm-data-integration", "/services/gtm-engineering"],
        ["/reverse-etl-activation", "/services/ai-automation"],
        ["/custom-software-development", "/services/ai-automation"],
        // Interim slugs from the first restructure draft
        ["/services/business-strategy", "/services/online-presence"],
        ["/services/data-intelligence", "/services/gtm-engineering"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
      { source: "/services", destination: "/#services", permanent: false },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 960, 1040, 1280, 1440, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 520, 720],
    remotePatterns: [
      { protocol: "https", hostname: "**.vercel-storage.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "flagcdn.com" },
    ],
  },
};

export default nextConfig;