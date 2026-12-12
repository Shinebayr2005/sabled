import { createElement } from "react";
import App from "./App";
import { InitialPath } from "./router";
export { metadata } from "./seo";
export default function StaticApp({ path }: { path: string }) {
  return createElement(InitialPath.Provider, { value: path }, createElement(App));
}
