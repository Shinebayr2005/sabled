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

## Production output

Build with Node 24. The build renders the existing landing header and Hero to HTML and hydrates them in React. Each guide and component route includes static metadata and a no-script reference. Serve the generated directory index for a route before falling back to the SPA.

Set `DOCS_ORIGIN` to the public HTTPS origin for absolute canonical URLs, social images and sitemap generation. The default is https://sabled.vercel.app. The build renders each page in English and Mongolian (/mn), checks its headings and metadata, and generates a shared sitemap.

The generated `/llms.txt`, `/llms-full.txt` and `/sabled-api.json` files document the workspace version. Examples under `src/blocks` are typechecked with the docs. Documentation snippets can refer to state defined in the surrounding example.

## Deploy

The site is a static single-page app with real paths (`/components/button`). Every host must serve `index.html` for paths that are not files. The library must be built before the docs.

### Vercel

1. Import the repository and set **Root Directory** to `apps/docs`.
2. Leave the framework preset alone. `vercel.json` sets the install and build commands, the output folder, static routes with a 404 page and long caching for `/assets`.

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
