import AxeBuilder from "@axe-core/playwright";
import { test, type Page } from "@playwright/test";
import { settled } from "./helpers";

const elementProps = [
  "ariaActiveDescendantElement",
  "ariaControlsElements",
  "ariaDescribedByElements",
  "ariaDetailsElements",
  "ariaErrorMessageElements",
  "ariaFlowToElements",
  "ariaLabelledByElements",
  "ariaOwnsElements",
];

/**
 * AxeBuilder that works around a crash in Playwright's Firefox 159 build:
 * reading `ariaLabelledByElements` on some React-rendered dialogs kills the
 * page. In Firefox the element-reference properties read as null during the
 * scan, so axe resolves the same ids from the attributes and every rule runs.
 *
 * Every scan first waits for running animations: text that is still fading in
 * has less contrast than it ends up with.
 */
export default class Axe extends AxeBuilder {
  readonly #page: Page;

  constructor(options: { page: Page }) {
    super(options);
    this.#page = options.page;
  }

  override async analyze() {
    await settled(this.#page);
    if (test.info().project.name === "firefox") {
      await this.#page.evaluate((props) => {
        for (const p of props)
          Object.defineProperty(Element.prototype, p, { configurable: true, get: () => null });
      }, elementProps);
    }
    return super.analyze();
  }
}
