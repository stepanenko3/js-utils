# Javascript and Typescript Utils

Helpers for the DOM, events, forms, HTTP (axios), toasts, numbers, objects, scrolling and translations.

## Installation

```bash
npm i @stepanenko3/js-utils
```

## Usage

```js
import utils from '@stepanenko3/js-utils';
// or only what you need:
import { dom, http, notify, number } from '@stepanenko3/js-utils';

number.isNumeric('5'); // true
dom.meta('csrf-token');
notify.show('Saved'); // a toast (@stepanenko3/js-toast)
http.get({ url: '/api/items', autoData: { page: 2 }, cache: true });
utils.helpers.requestAnimFrame(() => {});
```

The modules: `array`, `cookie` (js-cookie), `dom`, `event`, `form`, `helpers`, `http`, `notify`, `number`,
`object`, `operator`, `progress` (nprogress), `scroll`, `string`, `translate`.

Translations (`translate.__('errors.code.404')`, also used by `http.handleError`) are read from `window.i18n`.
Toasts need styles: see [@stepanenko3/js-toast](https://github.com/stepanenko3/js-toast).

The package is an ES module with type declarations; it can be imported during server-side rendering (functions
that use the DOM must still run in the browser).

## Development

```bash
npm install
npm test
npm run build
```
