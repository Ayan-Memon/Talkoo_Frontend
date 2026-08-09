const SITE_URL =
  process.env.NEXT_FRONTEND_URL|| "https://talkoo.vercel.app";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/signup", ],
        disallow: ["/profile"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}