# Release Notes

## 2.0.0 (unreleased)

- Published as a built ES module with type declarations (it was TypeScript source with no `main`).
- Requires `@stepanenko3/js-toast` 2 (which no longer depends on this package) and axios 1.
- Fixed: `number.isNumeric('5')` was `false` for every string (so `helpers.generateUrl()` dropped numeric parts
  given as strings).
- Fixed: `helpers.requestAnimFrame(cb)` threw "Illegal invocation" in browsers (unbound), and importing the
  package without a `window` (SSR) threw.
- Fixed: `http.handleError()` built a broken redirect link (missing quote), threw for a response without
  data, and could show "10:60" for a rate limit.
- Fixed: `object.toDotCase()` and so `translate.__()` threw on `null` values.
- Fixed: `dom.isVisible()` threw for an element outside the page.
- Fixed: `form.setInputValue()` never unchecked a radio group for an unknown value.
- Fixed: toasts from `notify.show()` ignored `opacity` (typo).
- Built with Vite 8 and TypeScript 7; tests (Vitest, jsdom) and CI.
