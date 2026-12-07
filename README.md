# lb-de17749baa8f

Old address of the snowsuit page. GitHub Pages serves `index.html` (root) and
`404.html` (any other path); both forward to the new page and keep the rest of
the path, the query and the hash.

- Keep `index.html` and `404.html` identical.
- To move the target, change the URL in both files (script, meta refresh, link)
  and the `T` constant in `test/redirect.test.mjs`.
- Tests: `node --test test/*.test.mjs` (also run by CI on every push).
