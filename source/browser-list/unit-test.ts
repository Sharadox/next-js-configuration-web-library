import { expect, test } from "vitest";
import { BROWSER_LIST } from "@sharadox/next-js-configuration-web-library/browser-list";

test("targets browsers that understand :dir(), so the CSS compiler keeps right-to-left rules as written", () => {
  expect(BROWSER_LIST).toEqual(["chrome >= 120", "edge >= 120", "firefox >= 121", "safari >= 16.4"]);
});
