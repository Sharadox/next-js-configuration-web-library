import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { BROWSER_LIST } from "@sharadox/next-js-configuration-web-library/browser-list";
import { applyBrowserList } from "@sharadox/next-js-configuration-web-library/browser-list-environment";

/** An environment of variables, like `process.env`. */
type Environment = Record<string, string | undefined>;

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "browser-list-"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

test("gives Next.js the shared browser list when the site has none of its own", () => {
  const environment: Environment = {};
  applyBrowserList(folder, environment);
  expect(environment.BROWSERSLIST).toBe(BROWSER_LIST.join(", "));
  // A folder that doesn't exist (no package.json) has no list of its own either.
  const missing: Environment = {};
  applyBrowserList(join(folder, "missing"), missing);
  expect(missing.BROWSERSLIST).toBe(BROWSER_LIST.join(", "));
});

test("a package.json without a browser list still gets the shared one", () => {
  writeFileSync(join(folder, "package.json"), JSON.stringify({ name: "site" }));
  const environment: Environment = {};
  applyBrowserList(folder, environment);
  expect(environment.BROWSERSLIST).toBe(BROWSER_LIST.join(", "));
});

test("keeps the site's own browser list: package.json, .browserslistrc or browserslist", () => {
  writeFileSync(join(folder, "package.json"), JSON.stringify({ browserslist: ["chrome >= 130"] }));
  const fromPackage: Environment = {};
  applyBrowserList(folder, fromPackage);
  expect(fromPackage).toEqual({});
  for (const file of [".browserslistrc", "browserslist"]) {
    const other = mkdtempSync(join(tmpdir(), "browser-list-"));
    writeFileSync(join(other, file), "chrome >= 130\n");
    const environment: Environment = {};
    applyBrowserList(other, environment);
    expect(environment).toEqual({});
    rmSync(other, { recursive: true, force: true });
  }
});

test("keeps a browser list already given in the environment", () => {
  const list: Environment = { BROWSERSLIST: "chrome >= 130" };
  applyBrowserList(folder, list);
  expect(list).toEqual({ BROWSERSLIST: "chrome >= 130" });
  const file: Environment = { BROWSERSLIST_CONFIG: "./browsers" };
  applyBrowserList(folder, file);
  expect(file).toEqual({ BROWSERSLIST_CONFIG: "./browsers" });
});

test("works on the process environment by default", () => {
  const before = process.env.BROWSERSLIST;
  delete process.env.BROWSERSLIST;
  try {
    applyBrowserList(folder);
    expect(process.env.BROWSERSLIST).toBe(BROWSER_LIST.join(", "));
  } finally {
    if (before === undefined) delete process.env.BROWSERSLIST;
    else process.env.BROWSERSLIST = before;
  }
});
