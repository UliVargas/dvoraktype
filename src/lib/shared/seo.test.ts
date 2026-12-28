import { describe, expect, it } from "vitest";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  type MetaTag,
  canonicalUrl,
  pageMeta,
  siteJsonLd,
} from "./seo";

const home = new URL("https://dvoraktype.com/");
const contentOf = (meta: MetaTag[], key: string) =>
  meta
    .filter((m) => ("name" in m ? m.name : m.property) === key)
    .map((m) => m.content);

describe("canonicalUrl", () => {
  it("drops the query string and hash", () => {
    expect(
      canonicalUrl(
        new URL("https://dvoraktype.com/practica/?utm_source=x#top"),
      ),
    ).toBe("https://dvoraktype.com/practica/");
  });
});

describe("pageMeta", () => {
  it("uses the page's title and description once, also for Open Graph", () => {
    const { title, meta } = pageMeta(
      { title: "Práctica | DvorakType", description: "Practica Dvorak." },
      home,
    );
    expect(title).toBe("Práctica | DvorakType");
    expect(contentOf(meta, "description")).toEqual(["Practica Dvorak."]);
    expect(contentOf(meta, "og:title")).toEqual(["Práctica | DvorakType"]);
    expect(contentOf(meta, "og:description")).toEqual(["Practica Dvorak."]);
  });

  it("falls back to the site's title and description", () => {
    const { title, meta } = pageMeta(undefined, home);
    expect(title).toBe(DEFAULT_TITLE);
    expect(contentOf(meta, "description")).toEqual([DEFAULT_DESCRIPTION]);
    expect(contentOf(meta, "og:title")).toEqual([DEFAULT_TITLE]);
  });

  it("adds the share image as an absolute URL, the site name, locale and Twitter card", () => {
    const { meta } = pageMeta(undefined, home);
    expect(contentOf(meta, "og:image")).toEqual([
      "https://dvoraktype.com/og-image.png",
    ]);
    expect(contentOf(meta, "og:site_name")).toEqual(["DvorakType"]);
    expect(contentOf(meta, "og:locale")).toEqual(["es_ES"]);
    expect(contentOf(meta, "twitter:card")).toEqual(["summary_large_image"]);
  });
});

describe("siteJsonLd", () => {
  it("describes the site and can't close its script tag", () => {
    const json = siteJsonLd("https://dvoraktype.com</script>");
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toMatchObject({
      "@type": "WebApplication",
      name: "DvorakType",
      inLanguage: "es",
    });
  });
});
