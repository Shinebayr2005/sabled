import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const read = (path: string) => JSON.parse(readFileSync(file(path), "utf8"));

interface Row {
  name: string;
  type: string;
  default?: string;
  required: boolean;
  description: string;
}

/** Component names a page shows: <PropTable of="X">, <Playground of="X">, <Example playground="X">. */
const namesIn = (code: string) => [
  ...new Set([...code.matchAll(/\b(?:of|playground)="(\w+)"/g)].map((m) => m[1])),
];

const PAGE = /[\\/]pages[\\/]components[\\/](\w+)Docs\.tsx$/;
/** Functions, not components: their pages list the options by hand. */
const byHand = new Set(["Notification", "Hooks"]);

const MN = "virtual:page-props-mn/";

/**
 * Puts the prop data a component page shows into that page's own chunk, and
 * its Mongolian descriptions into a chunk only Mongolian readers load. All of
 * props.json is 395 kB, and a page shows one or two components from it.
 */
export const pageProps = (): Plugin => {
  const propsOf = (names: string[], page: string) => {
    const all: Record<string, Row[]> = read("./src/generated/props.json");
    for (const name of names)
      if (!all[name] && !byHand.has(name))
        throw new Error(`${page}: no component "${name}" in generated/props.json`);
    return Object.fromEntries(names.filter((name) => all[name]).map((name) => [name, all[name]]));
  };
  return {
    name: "docs-page-props",
    enforce: "pre",
    resolveId: (id) => (id.startsWith(MN) ? "\0" + id : undefined),
    load(id) {
      if (!id.startsWith("\0" + MN)) return;
      const source = `./src/pages/components/${id.slice(MN.length + 1)}Docs.tsx`;
      const code = readFileSync(file(source), "utf8");
      const mn: Record<string, string> = read("./src/props-mn.json");
      const common: Record<string, string> = read("./src/common-props.json");
      const texts = Object.values(propsOf(namesIn(code), source))
        .flat()
        .map((p) => p.description || common[p.name]);
      // descriptions written on the page itself
      const own = Object.keys(mn).filter((text) => code.includes(JSON.stringify(text)));
      const found = [...new Set([...texts, ...own])].filter((text) => text && mn[text]);
      return `export default ${JSON.stringify(Object.fromEntries(found.map((text) => [text, mn[text]])))}`;
    },
    transform(code, id) {
      const page = PAGE.exec(id)?.[1];
      if (!page || !/<(PropTable|Playground)\b|playground=/.test(code)) return;
      // after the page's own code, so its line numbers stay the same
      return {
        code:
          code +
          `\nimport { addPageProps } from "../../components/pageProps";` +
          `\naddPageProps(${JSON.stringify(propsOf(namesIn(code), id))}, () => import("${MN}${page}"));\n`,
        map: null,
      };
    },
  };
};
