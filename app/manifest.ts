import type { MetadataRoute } from "next";
import { brandBlue, siteDescription, siteName } from "@/lib/seo";

// Web app manifest: lets Android / Chrome show the GrowMos icon when the site
// is added to the home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: siteName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: brandBlue,
    icons: [
      { src: "/icons/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
