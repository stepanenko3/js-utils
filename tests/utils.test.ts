import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Toast from '@stepanenko3/js-toast';
import utils, { dom, form, helpers, http, notify, number, object, translate } from '../index';
import CacheService from '../src/Services/CacheServie';

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    document.body.innerHTML = '';
    delete (window as any).i18n;
});

describe('number', () => {
    it('isNumeric accepts numeric strings', () => {
        expect(number.isNumeric('5')).toBe(true);
        expect(number.isNumeric('-1.5')).toBe(true);
        expect(number.isNumeric(0)).toBe(true);
        expect(number.isNumeric('abc')).toBe(false);
        expect(number.isNumeric('')).toBe(false);
        expect(number.isNumeric('Infinity')).toBe(false);
    });

    it('declOfNum picks the plural form', () => {
        const forms = ['товар', 'товари', 'товарів'];
        expect([1, 2, 5, 11, 21, 22].map((n) => number.declOfNum(n, forms)))
            .toEqual(['товар', 'товари', 'товарів', 'товарів', 'товар', 'товари']);
    });

    it('between', () => {
        expect(number.between(5, 10, 1)).toBe(true);
        expect(number.between(10, 1, 10, false)).toBe(false);
    });
});

describe('object', () => {
    it('extend merges deeply without changing its arguments', () => {
        const a = { x: 1, nested: { a: 1, b: 2 } };
        const result = object.extend(a, { nested: { b: 3 }, y: 2 });

        expect(result).toEqual({ x: 1, y: 2, nested: { a: 1, b: 3 } });
        expect(a).toEqual({ x: 1, nested: { a: 1, b: 2 } });
    });

    it('toDotCase and fromDotCase, also with null values', () => {
        const nested = { a: { b: 1, c: null }, d: [1, 2] };

        expect(object.toDotCase(nested)).toEqual({ 'a.b': 1, 'a.c': null, d: [1, 2] });
        expect(object.fromDotCase({ 'a.b': 1, 'a.c': null })).toEqual({ a: { b: 1, c: null } });
    });

    it('httpSerialize nests', () => {
        expect(object.httpSerialize({ q: 'a b', f: { id: [1, 2] } })).toBe('q=a%20b&f%5Bid%5D%5B0%5D=1&f%5Bid%5D%5B1%5D=2');
    });
});

describe('translate', () => {
    it('reads window.i18n, also when it holds null', () => {
        (window as any).i18n = { errors: { code: { 404: 'Not found: {url}' } }, empty: null };

        expect(translate.__('errors.code.404', { url: '/x' })).toBe('Not found: /x');
        expect(translate.i18n('missing', {}, 'fallback')).toBe('fallback');
    });
});

describe('helpers', () => {
    it('requestAnimFrame can be called as a method', async () => {
        await new Promise((resolve) => helpers.requestAnimFrame(resolve));
        await new Promise((resolve) => utils.helpers.requestAnimFrame(resolve));
    });

    it('generateUrl keeps numbers and drops empty parts', () => {
        expect(helpers.generateUrl(['catalog', '', '0', 'shoes'])).toBe('/catalog/0/shoes');
    });

    it('query string helpers', () => {
        expect(helpers.getQueryParamByName('q', 'https://x.test/?a=1&q=hello+world')).toBe('hello world');
        expect(helpers.getQueryParamByName('z', 'https://x.test/?a=1', 'def')).toBe('def');
        expect(helpers.updateQueryStringParameter('/p?page=1&s=a', 'page', '2')).toBe('/p?page=2&s=a');
        expect(helpers.updateQueryStringParameter('/p', 'page', '2')).toBe('/p?page=2');
    });

    it('humanFileSize', () => {
        expect(helpers.humanFileSize(999)).toBe('999 B');
        expect(helpers.humanFileSize(1536, false)).toBe('1.5 KiB');
    });
});

describe('dom', () => {
    it('isVisible handles hidden parents and detached elements', () => {
        document.body.innerHTML = '<div id="outer" style="display:none"><span id="inner">x</span></div><p id="shown">y</p>';

        expect(dom.isVisible('#inner')).toBe(false);
        expect(dom.isVisible('#shown')).toBe(true);
        expect(dom.isVisible(document.createElement('div'))).toBe(true);
        expect(dom.isVisible('#missing')).toBe(false);
    });

    it('meta reads and writes', () => {
        document.head.innerHTML = '<meta name="csrf-token" content="abc">';

        expect(dom.meta('csrf-token')).toBe('abc');
        dom.meta('csrf-token', 'def');
        expect(dom.meta('csrf-token')).toBe('def');
    });
});

describe('form', () => {
    it('laravelErrors turns dot keys into field names', () => {
        expect(form.laravelErrors({ 'items.0.name': ['Required'], email: ['Bad'] }))
            .toEqual({ 'items[0][name]': ['Required'], email: ['Bad'] });
    });

    it('setInputValue checks and unchecks radios and toggles checkboxes', () => {
        document.body.innerHTML = `<form>
            <input type="radio" name="size" value="s" checked><input type="radio" name="size" value="m">
            <input type="checkbox" name="tags" value="a">
        </form>`;
        const formEl = document.querySelector('form')!;
        const changes = vi.fn();
        formEl.addEventListener('change', changes);

        form.setInputValue(formEl, 'size', 'm');
        expect((formEl.querySelector('[value="m"]') as HTMLInputElement).checked).toBe(true);

        form.setInputValue(formEl, 'size', 'xl');
        expect(formEl.querySelector('input[name="size"]:checked')).toBeNull();

        form.setInputValue(formEl, 'tags', 'a');
        expect((formEl.querySelector('[name="tags"]') as HTMLInputElement).checked).toBe(true);
        expect(changes).toHaveBeenCalledTimes(3);
    });
});

describe('notify and http errors', () => {
    let show: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        show = vi.spyOn(Toast, 'show').mockReturnValue(null);
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.spyOn(console, 'log').mockImplementation(() => {});
    });

    it('notify passes opacity to the toast', () => {
        notify.show('Hi');

        expect(show).toHaveBeenCalledWith(expect.objectContaining({ content: 'Hi', opacity: 1 }));
        expect(show.mock.calls[0][0]).not.toHaveProperty('opactiy');
    });

    it('handleError builds a valid redirect link', () => {
        http.handleError({ response: { status: 401, data: { message: 'Log in', redirect: '/login' }, headers: {} } } as any);

        const html = show.mock.calls[0][0].content;
        const link = Object.assign(document.createElement('div'), { innerHTML: html }).querySelector('a')!;
        expect(link.getAttribute('href')).toBe('/login');
        expect(link.textContent).toBe('Log in');
    });

    it('handleError copes with a response without data', () => {
        (window as any).i18n = { errors: { code: { default: 'Something went wrong' } } };

        expect(() => http.handleError({ response: { status: 500, headers: {} } } as any)).not.toThrow();
        expect(show.mock.calls[0][0].content).toBe('Something went wrong');
    });

    it('handleError shows when a rate limit ends, rounded up to the minute', () => {
        (window as any).i18n = { errors: { code: { 429: 'Try again at {time}' } } };
        const reset = new Date(2026, 0, 1, 10, 59, 30);

        http.handleError({ response: { status: 429, data: {}, headers: { 'x-ratelimit-reset': String(reset.getTime() / 1000) } } } as any);

        expect(show.mock.calls[0][0].content).toBe('Try again at 11:00');
    });
});

describe('http', () => {
    it('sends JSON with the CSRF token and caches GET requests', async () => {
        document.head.innerHTML = '<meta name="csrf-token" content="tok">';
        const adapter = vi.fn(async (config: any) => ({ data: { ok: true, url: config.url, headers: config.headers }, status: 200, statusText: 'OK', headers: {}, config }));

        const first = await http.get({ url: '/api/items', autoData: { page: 2 }, cache: true, adapter } as any);
        const second = await http.get({ url: '/api/items', autoData: { page: 2 }, cache: true, adapter } as any);

        expect(adapter).toHaveBeenCalledTimes(1);
        expect(second).toBe(first);
        expect(first.data.url).toBe('/api/items?page=2');
        expect(first.data.headers['X-CSRF-TOKEN']).toBe('tok');

        await http.post({ url: '/api/items', autoData: { name: 'x' }, adapter } as any);
        expect(JSON.parse(adapter.mock.calls[1][0].data)).toEqual({ name: 'x' });
    });
});

describe('cache service', () => {
    it('forgets values after their ttl', () => {
        vi.useFakeTimers();
        const cache = new CacheService();

        cache.set('a', { v: 1 }, { ttl: 100 });
        expect(cache.get('a')).toEqual({ v: 1 });

        vi.advanceTimersByTime(101);
        expect(cache.has('a')).toBe(false);
    });
});
