import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

const dependencies = Object.keys(pkg.dependencies);

export default defineConfig({
    build: {
        target: 'es2022',
        lib: {
            entry: fileURLToPath(new URL('./index.ts', import.meta.url)),
            fileName: 'js-utils',
            formats: ['es'],
        },
        rolldownOptions: {
            // Dependencies stay imports (installed with the package), also their subpaths.
            external: (id) => dependencies.some((dep) => id === dep || id.startsWith(`${dep}/`)),
        },
    },
    test: {
        environment: 'jsdom',
        // With requestAnimationFrame, like a browser.
        environmentOptions: { jsdom: { pretendToBeVisual: true } },
    },
});
