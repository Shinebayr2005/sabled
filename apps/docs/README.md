# sabled docs

The documentation site for [sabled](https://www.npmjs.com/package/sabled). It is built with Vite and renders the library's real, built package from `packages/sabled`.

## Develop

From the repository root:

```sh
npm install
npm run build   # build the library once (the docs import its dist)
npm run dev     # docs at http://localhost:5173
```

`npm run dev` regenerates the prop tables and the search index from the library's TypeScript types (`scripts/gen-props.mjs`, `scripts/gen-search.mjs`).

## Deploy

The site is a static single-page app with real paths (`/components/button`). Every host must serve `index.html` for paths that are not files. The library must be built before the docs.

### Vercel

1. Import the repository and set **Root Directory** to `apps/docs`.
2. Leave the framework preset alone. `vercel.json` sets the install and build commands, the output folder, the SPA rewrite (static files are served first) and long caching for `/assets`.

### Netlify

1. Import the repository and set **Base directory** to `apps/docs`.
2. `netlify.toml` sets the build command, the `dist` publish folder, Node 20, the SPA redirect and asset caching.

### Anything else

```sh
npm ci
npm run build
npm run build -w sabled-docs   # output: apps/docs/dist
```

Serve `apps/docs/dist`, falling back to `index.html` for unknown paths.
