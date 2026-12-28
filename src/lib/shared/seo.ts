export const SITE_NAME = "DvorakType";
export const DEFAULT_TITLE =
  "DvorakType | Aprende mecanografía Dvorak en español";
export const DEFAULT_DESCRIPTION =
  "Aprende el teclado Dvorak en español gratis, con lecciones interactivas " +
  "para Dvorak Español, Latinoamericano y US Internacional y práctica libre.";

export type PageUrl = Pick<URL, "origin" | "pathname">;

/** Canonical URL of a page: origin and path, without query string or hash. */
export function canonicalUrl(url: PageUrl): string {
  return `${url.origin}${url.pathname}`;
}

export type MetaTag =
  { name: string; content: string } | { property: string; content: string };

/** Title and tags of a page. What a page leaves out gets the site's defaults. */
export function pageMeta(
  page: { title: string; description: string } | undefined,
  url: PageUrl,
): { title: string; canonical: string; meta: MetaTag[] } {
  const title = page?.title ?? DEFAULT_TITLE;
  const description = page?.description ?? DEFAULT_DESCRIPTION;
  const canonical = canonicalUrl(url);
  return {
    title,
    canonical,
    meta: [
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "es_ES" },
      { property: "og:image", content: `${url.origin}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "DvorakType: aprende mecanografía Dvorak en español",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "author", content: "Ulises Vargas" },
    ],
  };
}

/** The site as structured data, ready for a <script type="application/ld+json">. */
export function siteJsonLd(origin: string): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: `${origin}/`,
    description: DEFAULT_DESCRIPTION,
    inLanguage: "es",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  }).replace(/</g, "\\u003c");
}
