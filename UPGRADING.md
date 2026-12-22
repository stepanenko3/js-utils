# Upgrading

## To 2.0.0

- Import the package root (`import utils from '@stepanenko3/js-utils'` or the named modules); deep imports such
  as `@stepanenko3/js-utils/src/Utils/DomUtil` are no longer published.
- Upgrade `@stepanenko3/js-toast` to 2 and import its styles if you relied on your own CSS before
  (nothing changed there, see its UPGRADING).
- axios 1 instead of 0.27: `http.*` return axios 1 responses.

## To 1.0.0
