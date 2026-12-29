# Smoke-test apps

Real apps that install **sabled from npm** (not the workspace), to check the
published package the way users get it: build, SSR, tree-shaking, CSS
loading and dark mode.

They are not part of the npm workspaces on purpose. To try the local build
before publishing, install a tarball instead: `npm pack -w sabled` at the
repo root, then `npm i ../../sabled-<version>.tgz` in an example.

```sh
cd examples/vite-app && npm install && npm run build && npm run preview
cd examples/next-app && npm install && npm run build && npm start
cd examples/dashboard && npm install && npm run dev
cd examples/orders && npm install && npm run dev:npm
```

`dashboard` is a small admin app (users table, drawer form, settings) built
the way a real team would use sabled. Bugs found while building it are fixed
in the library, so it doubles as a long-running usage test.

`orders` is an order-management system in Mongolian: login, charts, a table the
"server" pages, filters it saves, order forms, a command palette and a switch
that makes every request fail. `npm run dev` runs it on the workspace build,
`npm run dev:npm` on the published one.
