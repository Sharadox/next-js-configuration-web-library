import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BROWSER_LIST } from "@sharadox/next-js-configuration-web-library/browser-list";

/** Whether the application folder has its own browser list (package.json `browserslist`, `.browserslistrc`, `browserslist`). */
function hasOwnBrowserList(root: string): boolean {
  if ([".browserslistrc", "browserslist"].some((file) => existsSync(join(root, file)))) return true;
  const packageFile = join(root, "package.json");
  if (!existsSync(packageFile)) return false;
  return "browserslist" in (JSON.parse(readFileSync(packageFile, "utf8")) as object);
}

/**
 * Gives Next.js the shared `BROWSER_LIST` through the `BROWSERSLIST` environment variable, which Next.js reads when it
 * builds or serves (after loading next.config): its JavaScript and CSS compilers then target those browsers. Nothing
 * changes when the application has its own list (package.json `browserslist`, `.browserslistrc`, `browserslist`) or
 * the environment already names one (`BROWSERSLIST`, `BROWSERSLIST_CONFIG`). `defineNextConfiguration` calls it.
 *
 * @example
 * applyBrowserList(fileURLToPath(new URL("./", import.meta.url)));
 * process.env.BROWSERSLIST; // "chrome >= 120, edge >= 120, firefox >= 121, safari >= 16.4"
 */
export function applyBrowserList(root: string, environment: Record<string, string | undefined> = process.env): void {
  if (environment.BROWSERSLIST || environment.BROWSERSLIST_CONFIG || hasOwnBrowserList(root)) return;
  environment.BROWSERSLIST = BROWSER_LIST.join(", ");
}
