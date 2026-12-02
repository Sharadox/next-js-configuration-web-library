import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { localeRedirects } from "@sharadox/internationalization-web-library/locale-redirect";
import { applyBrowserList } from "@sharadox/next-js-configuration-web-library/browser-list-environment";
import { vercelAppRedirect } from "@sharadox/next-js-configuration-web-library/domain-redirect";
import { SECURITY_HEADERS } from "@sharadox/next-js-configuration-web-library/security-header";
import type { NextConfigurationOptions } from "@sharadox/next-js-configuration-web-library/next-configuration/type";

/**
 * The Next.js configuration of a Sharadox-style application: Sass finds `src/` and the site library's design
 * helpers, `/` follows the visitor's language, every page sends security headers, once the site has its own domain,
 * `*.vercel.app` addresses redirect to it, and Next.js compiles for the shared `BROWSER_LIST` (unless the site has
 * its own list), so CSS keeps `:dir()` for right-to-left rules.
 *
 * @example
 * // next.config.ts
 * export default defineNextConfiguration({ root: new URL("./", import.meta.url), styleLibrary: "@sharadox/sharadox-web-library",
 *   locales: LOCALES, productionDomain: "sharadox.com" });
 */
export function defineNextConfiguration<Locale extends string>({
  root,
  styleLibrary,
  locales,
  productionDomain,
  next = {},
}: NextConfigurationOptions<Locale>): NextConfig {
  const path = (relative: string) => fileURLToPath(new URL(relative, root));
  const loadPaths = [
    ...(styleLibrary ? [path(`node_modules/${styleLibrary}/distribution`)] : []),
    path("src"),
    // style-web-library's shared Sass helpers, which the site library's tokens forward (`@use "style-helper"`).
    path("node_modules/@sharadox/style-web-library/distribution"),
  ];
  // Next.js reads the browser list after loading this file: modern targets keep `:dir()` as written.
  applyBrowserList(path("."));
  return {
    ...next,
    // One 404 page for addresses outside every route too (each site's src/app/global-not-found.tsx).
    experimental: { globalNotFound: true, ...next.experimental },
    sassOptions: { loadPaths, ...next.sassOptions },
    async redirects() {
      return [
        ...(productionDomain ? vercelAppRedirect(productionDomain) : []),
        ...(locales ? localeRedirects(locales) : []),
        ...((await next.redirects?.()) ?? []),
      ];
    },
    async headers() {
      return [{ source: "/:path*", headers: [...SECURITY_HEADERS] }, ...((await next.headers?.()) ?? [])];
    },
  };
}
