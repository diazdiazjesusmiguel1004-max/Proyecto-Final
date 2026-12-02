const BASE_URL =
  process.env.NEXTAUTH_URL || "https://frontend-ashy-omega-xrkjafuru8.vercel.app";

// Generacion de robots.txt apuntando al sitemap dinamico (Lab 14 - SEO)
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/panel", "/api/auth/"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
