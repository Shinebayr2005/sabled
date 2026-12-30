// Writes the GitHub releases that are missing, from packages/sabled/CHANGELOG.md.
// One release for each version on npm; versions that were never published are
// told in the next one that was.
//
//   node scripts/github-releases.mjs             write the texts to dist/github-releases, publish nothing
//   node scripts/github-releases.mjs --publish   create them (needs gh, and their tags on GitHub)
//
// Push missing tags in one push of more than three: GitHub starts no workflow
// for those. A single pushed sabled@x.y.z tag runs CI and its publish job.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const repo = "Shinebayr2005/sabled";
const from = "0.9.10"; // the releases before it were written by hand

const order = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/** The releases to have, oldest first: { version, covers, body }. */
export function releases(changelog, published, first = from) {
  const sections = changelog
    .split(/^## /m)
    .slice(1)
    .map((s) => ({
      version: /^\d+\.\d+\.\d+/.exec(s)?.[0],
      text: s
        .slice(s.indexOf("\n"))
        .replace(/^### Patch Changes\n+/gm, "")
        // changesets puts the commit before the text: "- 4142055: Async races."
        .replace(/^- [0-9a-f]{7}: /gm, "- ")
        .trim(),
    }))
    .filter((s) => s.version && order(s.version, first) >= 0)
    .sort((a, b) => order(a.version, b.version));
  const out = [];
  let waiting = [];
  for (const section of sections) {
    waiting.push(section);
    if (!published.includes(section.version)) continue;
    const { version } = section;
    const covers = waiting.reverse();
    const parts = covers.map((s) =>
      covers.length === 1 ? s.text : `## ${s.version}\n\n${s.text}`,
    );
    const links = [
      `[Changelog](https://github.com/${repo}/blob/sabled@${version}/packages/sabled/CHANGELOG.md)`,
      `[npm](https://www.npmjs.com/package/sabled/v/${version})`,
    ];
    out.push({
      version,
      covers: covers.map((s) => s.version),
      body: [...parts, links.join(" · ")].join("\n\n") + "\n",
    });
    waiting = [];
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const run = (cmd, ...args) =>
    execFileSync(cmd, args, {
      encoding: "utf8",
      shell: cmd === "npm" && process.platform === "win32",
    });
  const publish = process.argv.includes("--publish");
  const published = JSON.parse(run("npm", "view", "sabled", "versions", "--json"));
  const done = JSON.parse(
    run("gh", "release", "list", "--repo", repo, "--limit", "200", "--json", "tagName"),
  ).map((r) => r.tagName);
  const tags = run("git", "ls-remote", "--tags", "origin");
  const changelog = readFileSync("packages/sabled/CHANGELOG.md", "utf8").replaceAll("\r\n", "\n");
  const missing = releases(changelog, published).filter(
    (r) => !done.includes("sabled@" + r.version),
  );
  const dir = "dist/github-releases";
  mkdirSync(dir, { recursive: true });
  const newest = published
    .filter((v) => !v.includes("-"))
    .sort(order)
    .at(-1);
  const untagged = missing.filter((r) => !tags.includes(`refs/tags/sabled@${r.version}\n`));
  for (const { version, covers, body } of missing) {
    const file = `${dir}/${version}.md`;
    writeFileSync(file, body);
    console.log(`${version}  ${covers.length} version(s), ${body.length} characters`);
  }
  if (untagged.length)
    console.log("No tag on GitHub yet: " + untagged.map((r) => "sabled@" + r.version).join(" "));
  if (publish) {
    if (untagged.length) throw new Error("Push the missing tags first");
    for (const { version } of missing)
      console.log(
        run(
          "gh",
          "release",
          "create",
          "sabled@" + version,
          "--repo",
          repo,
          "--verify-tag",
          "--title",
          "sabled " + version,
          "--notes-file",
          `${dir}/${version}.md`,
          `--latest=${version === newest}`,
        ).trim(),
      );
  } else console.log(`${missing.length} missing; texts in ${dir}. --publish creates them.`);
}
