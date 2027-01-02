The Next.js configuration every Sharadox-style application shares, in one call:

- **Sass:** `src/` and the site library's `distribution/` are on the load path, so `@use "style/token"` finds the library's design helpers.
- **Languages:** `/` redirects to the language the visitor picked before, then their browser's, then the default (`@sharadox/internationalization-web-library`).
- **Security headers on every page:** `nosniff`, a strict referrer policy, no framing, no camera, microphone, geolocation or payment.
- **One 404 everywhere:** `experimental.globalNotFound` is on, so addresses outside every route get the site's own 404 (`src/app/global-not-found.tsx`).
- **Real domain only:** once the site has its own domain, every `*.vercel.app` address (the project alias and each deployment) redirects to the same path on it. Every redirect is temporary (307), so browsers never keep it and any address can be used again later.

## Use

```ts
// next.config.ts
import { defineNextConfiguration } from "@sharadox/next-js-configuration-web-library/next-configuration";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";

export default defineNextConfiguration({
  root: new URL("./", import.meta.url),
  styleLibrary: "@sharadox/sharadox-web-library",
  locales: LOCALES,
  productionDomain: "sharadox.com", // leave out while the site lives on <project>.vercel.app
});
```

Anything else for Next.js goes in `next`. It's merged over these settings, and its `redirects()` and `headers()` are added after them.
