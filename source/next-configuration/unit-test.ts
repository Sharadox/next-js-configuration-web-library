import { fileURLToPath } from "node:url";
import { describe, expect, test, vi } from "vitest";
import { BROWSER_LIST } from "@sharadox/next-js-configuration-web-library/browser-list";
import { defineLocales } from "@sharadox/internationalization-web-library/locale";
import { defineNextConfiguration } from "@sharadox/next-js-configuration-web-library/next-configuration";
import { SECURITY_HEADERS } from "@sharadox/next-js-configuration-web-library/security-header";

const root = new URL("file:///site/");
const LOCALES = defineLocales({ locales: ["en", "pt"], defaultLocale: "en" });

describe("defineNextConfiguration", () => {
  test("puts the site library's design helpers, src/ and the shared Sass helpers on the Sass load path", () => {
    expect(defineNextConfiguration({ root, styleLibrary: "@sharadox/sharadox-web-library" }).sassOptions).toEqual({
      loadPaths: [
        fileURLToPath("file:///site/node_modules/@sharadox/sharadox-web-library/distribution"),
        fileURLToPath("file:///site/src"),
        fileURLToPath("file:///site/node_modules/@sharadox/style-web-library/distribution"),
      ],
    });
    expect(defineNextConfiguration({ root: "file:///other/" }).sassOptions).toEqual({
      loadPaths: [
        fileURLToPath("file:///other/src"),
        fileURLToPath("file:///other/node_modules/@sharadox/style-web-library/distribution"),
      ],
    });
  });

  test("redirects vercel.app to the real domain, then any address without a language to the visitor's language", async () => {
    const redirects = await defineNextConfiguration({ root, locales: LOCALES, productionDomain: "sharadox.com" })
      .redirects!();
    expect(redirects[0]).toEqual({
      source: "/:path*",
      has: [{ type: "host", value: ".*\\.vercel\\.app" }],
      destination: "https://sharadox.com/:path*",
      permanent: false,
    });
    // The root and every address without a language go to the visitor's language, always temporarily.
    expect(redirects).toContainEqual({ source: "/", destination: "/en", permanent: false });
    expect(redirects.at(-1)).toMatchObject({ destination: "/en/:path", permanent: false });
    expect(redirects.every((redirect) => redirect.permanent === false)).toBe(true);
  });

  test("adds no redirects for a site without locales or a domain yet", async () => {
    expect(await defineNextConfiguration({ root }).redirects!()).toEqual([]);
  });

  test("sends security headers on every page", async () => {
    expect(await defineNextConfiguration({ root }).headers!()).toEqual([
      { source: "/:path*", headers: [...SECURITY_HEADERS] },
    ]);
  });

  test("keeps the application's own settings, redirects and headers", async () => {
    const configuration = defineNextConfiguration({
      root,
      next: {
        poweredByHeader: false,
        sassOptions: { silenceDeprecations: ["import"] },
        redirects: async () => [{ source: "/old", destination: "/new", permanent: false }],
        headers: async () => [{ source: "/a", headers: [{ key: "X-A", value: "1" }] }],
      },
    });
    expect(configuration.poweredByHeader).toBe(false);
    expect(configuration.sassOptions).toMatchObject({ silenceDeprecations: ["import"] });
    expect(await configuration.redirects!()).toEqual([{ source: "/old", destination: "/new", permanent: false }]);
    expect((await configuration.headers!())[1]).toEqual({ source: "/a", headers: [{ key: "X-A", value: "1" }] });
  });
});

test("turns on the global 404 page, keeping the site's own experimental settings", () => {
  expect(defineNextConfiguration({ root: new URL("file:///site/") }).experimental).toEqual({ globalNotFound: true });
  expect(
    defineNextConfiguration({ root: new URL("file:///site/"), next: { experimental: { globalNotFound: false } } })
      .experimental,
  ).toEqual({ globalNotFound: false });
});

test("gives Next.js the shared browser list, so its CSS compiler keeps :dir() for right-to-left rules", () => {
  vi.stubEnv("BROWSERSLIST", undefined);
  vi.stubEnv("BROWSERSLIST_CONFIG", undefined);
  try {
    defineNextConfiguration({ root: new URL("file:///site/") });
    expect(process.env.BROWSERSLIST).toBe(BROWSER_LIST.join(", "));
  } finally {
    vi.unstubAllEnvs();
  }
});
