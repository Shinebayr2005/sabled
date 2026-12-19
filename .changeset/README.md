# Changesets

Every PR that changes the published `sabled` package adds a changeset:

```sh
npm run changeset
```

Pick the bump (patch = fix, minor = feature or breaking change while on 0.x)
and write one line for the CHANGELOG. `npm run version-packages` applies the
pending changesets; `npm run release` builds and publishes.

## Publishing from CI with provenance

Pushing a `sabled@x.y.z` tag runs every CI check again on that commit, then the
`publish` job publishes the archive `check:release` verified, byte for byte,
with npm provenance (`scripts/publish-archive.mjs`). It refuses an archive from
another commit or version, one changed after its checks, or one built from
uncommitted changes, and skips a version that is already on npm.

One-time setup on npmjs.com: package `sabled` → Settings → Trusted Publisher →
GitHub Actions, repository `Shinebayr2005/sabled`, workflow `ci.yml`. No npm
token is stored in GitHub. Until that is set, publish by hand with
`npm run release` as before; the tag push then finds the version on npm and
publishes nothing.

`node scripts/publish-archive.mjs --dry-run` runs every check and `npm publish
--dry-run` locally.
