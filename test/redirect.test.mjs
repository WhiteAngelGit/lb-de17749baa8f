// Runs the redirect script from index.html and 404.html against crafted URLs.
// Usage: node --test test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const T = "https://whiteangelgit.github.io/rccr9rzhqley7cbsjacstt0ygafy0874zz8k9f7d72yewjncv0r1wznos7xagoaf37d6e3dwexyx2zt4ppj2cvnfs8lw3fyynhy3/";
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const script = (html) => html.match(/<script>([\s\S]*?)<\/script>/)[1];

function run(src, href) {
  const loc = new URL(href);
  let dest = null;
  const location = { pathname: loc.pathname, search: loc.search, hash: loc.hash, replace: (u) => { dest = u; } };
  vm.runInNewContext(src, { location, URL });
  return dest;
}

const SRC = "https://whiteangelgit.github.io/lb-de17749baa8f";
const cases = [
  ["/", T],
  ["", T],
  ["/p/001.jpg", T + "p/001.jpg"],
  ["/?a=1#top", T + "?a=1#top"],
  ["/p/?x=%22%3E#h", T + "p/?x=%22%3E#h"],
  // repo path is case-insensitive on GitHub Pages
  ["https://whiteangelgit.github.io/LB-DE17749BAA8F/p/", T + "p/"],
  // only the exact repo segment is stripped
  ["https://whiteangelgit.github.io/lb-de17749baa8fx/p/", T + "lb-de17749baa8fx/p/"],
  // protocol-relative / host injection attempts stay on target
  ["//evil.example/", T + "evil.example/"],
  ["/%2F%2Fevil.example", T + "%2F%2Fevil.example"],
];

for (const f of ["index.html", "404.html"]) {
  const src = script(read(f));
  for (const [path, want] of cases) {
    test(`${f}: ${path || "(empty)"}`, () => {
      const got = run(src, path.startsWith("https:") ? path : SRC + path);
      assert.ok(got.startsWith(T), `left target site: ${got}`);
      if (want) assert.equal(got, want);
      assert.equal(new URL(got).host, "whiteangelgit.github.io");
    });
  }
}

// Browsers already resolve %2e%2e in the page's own URL, so these raw
// pathnames cannot normally reach the script; the guard is defence in depth.
for (const f of ["index.html", "404.html"]) {
  const src = script(read(f));
  for (const pathname of ["/lb-de17749baa8f/%2e%2e/other-repo/", "/lb-de17749baa8f/%2E%2E/%2E%2E/x", "/lb-de17749baa8f/p/%2e%2e/%2e%2e/x"]) {
    test(`${f}: raw ${pathname} falls back to the target root`, () => {
      let dest = null;
      vm.runInNewContext(src, { URL, location: { pathname, search: "?q=1", hash: "", replace: (u) => { dest = u; } } });
      assert.equal(dest, T);
    });
  }
}

test("index.html and 404.html are identical", () => {
  assert.equal(read("index.html"), read("404.html"));
});

test("meta refresh and link point to the target", () => {
  const html = read("index.html");
  assert.ok(html.includes(`content="0;url=${T}"`));
  assert.ok(html.includes(`href="${T}"`));
});
