/**
 * The oldest browsers every Sharadox site supports: the first versions that understand `:dir()` and the other modern
 * selectors the interface libraries use. Next.js compiles JavaScript and CSS for them; with its own defaults, its CSS
 * compiler rewrites `:dir()` into `:lang()` and breaks right-to-left rules. `defineNextConfiguration` gives this list
 * to Next.js, unless the site has its own.
 *
 * @example
 * BROWSER_LIST.join(", "); // "chrome >= 120, edge >= 120, firefox >= 121, safari >= 16.4"
 */
export const BROWSER_LIST = ["chrome >= 120", "edge >= 120", "firefox >= 121", "safari >= 16.4"] as const;
