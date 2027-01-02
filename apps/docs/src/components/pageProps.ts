// Prop data of the component pages opened so far. The docs-page-props plugin
// (page-props.ts) calls addPageProps at the end of every component page.
export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

type Texts = Record<string, string>;

const rows: Record<string, PropRow[]> = {};
const mnTexts: Texts = {};
const loaders = new Set<() => Promise<{ default: Texts }>>();

export const addPageProps = (
  data: Record<string, PropRow[]>,
  loadMn: () => Promise<{ default: Texts }>,
) => {
  Object.assign(rows, data);
  loaders.add(loadMn);
};

export const propsOf = (component: string): PropRow[] | undefined => rows[component];

/** The Mongolian text of a prop description, once loadMnTexts is done. */
export const mnText = (english: string): string | undefined => mnTexts[english];

/** Load the Mongolian descriptions of every page opened since the last call. */
export const loadMnTexts = () =>
  Promise.all(
    [...loaders].map(async (load) => {
      Object.assign(mnTexts, (await load()).default);
      loaders.delete(load);
    }),
  );
