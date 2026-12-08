declare module "*.css" {
  const content: string;
  export default content;
}

/** Replaced by the app's bundler; see utils/deprecate.ts. */
declare const process: { env: { NODE_ENV?: string } };
