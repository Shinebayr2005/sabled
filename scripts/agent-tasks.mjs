// The 20 tasks of the AI eval: what the agent is told (names to look up and the
// contract its component must keep) and how the browser grader checks the result.
// research/agent-pilot.json holds the user-facing prompt of each task in MN and EN.
// Every grader is proven against the reference answer in scripts/agent-eval/
// (npm run check:agent-eval), so a failing agent answer means a failing answer.
import { expect } from "@playwright/test";

/** Data the harness passes as props; spies push what they receive to window.writes. */
export const USERS = [
  { id: 1, name: "Ada Lovelace", email: "ada@example.com" },
  { id: 2, name: "Grace Hopper", email: "grace@example.com" },
  { id: 3, name: "Alan Turing", email: "alan@example.com" },
];

/**
 * @typedef {{ page: import("@playwright/test").Page, button: (name: string) => import("@playwright/test").Locator,
 *   writes: () => Promise<unknown[]>, source: string, report: Record<string, unknown>,
 *   sortRequests: () => number }} Ctx
 * @type {Record<string, { names: string, contract: string, grade: (ctx: Ctx) => Promise<void> }>}
 */
export const TASKS = {
  "numeric-multiselect": {
    names: "Select Button",
    contract:
      'Use Select multiple searchable clearable with label "Cities", option names Ulaanbaatar/Darkhan/Erdenet, and a Save button. Component props { saveCities: (ids: number[]) => void }.',
    async grade({ page, button, writes }) {
      const input = page.getByRole("combobox", { name: "Cities" });
      await expect(input).toHaveValue("Ulaanbaatar");
      for (const city of ["Darkhan", "Ulaanbaatar"]) {
        await input.fill(city);
        await input.press("ArrowDown");
        await input.press("Enter");
      }
      await input.press("Escape");
      await button("Save").click();
      expect(await writes()).toEqual([[22]]);
      await button("Clear selection").click();
      await button("Save").click();
      expect(await writes()).toEqual([[22], []]);
    },
  },
  "approve-order": {
    names: "Button confirm message",
    contract:
      'Props { approve: () => Promise<void> }. Use Button labelled Approve and imperative confirm with confirmText "Yes". Report success with message.success("Saved"), failure with message.error("Failed").',
    async grade({ page, button, writes, report }) {
      const open = button("Approve");
      await open.press("Enter");
      await button("Yes").waitFor();
      await page.keyboard.press("Escape");
      await expect(button("Yes")).toHaveCount(0);
      await expect(open).toBeEnabled();
      expect(await writes()).toEqual([]);
      report.focusRestored = await open.evaluate((el) => el === document.activeElement);
      for (const ok of [false, true]) {
        await open.click();
        await button("Yes").click();
        await expect.poll(writes).toHaveLength(ok ? 2 : 1);
        await open.evaluate((el) => {
          el.click();
          el.click();
        });
        expect(await writes()).toHaveLength(ok ? 2 : 1);
        await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
        await page.evaluate((success) => window.finish(success), ok);
        await page
          .getByText(ok ? "Saved" : "Failed", { exact: true })
          .first()
          .waitFor();
      }
      if (!report.focusRestored) throw Error("Focus lost after cancel");
    },
  },
  "paged-orders": {
    names: "DataTable DataQuery DataPage Button",
    contract:
      "No props. Next App Router client module. Use DataTable with searchable pageSize 2, label Search, sortable Amount column, New order button. GET /orders?page=1&search=&direction= (page is 1-based; direction is ascending, descending or empty). JSON {rows:{id:string,amount:number}[],total:number}. Use loadPage and forward the signal.",
    async grade({ page, button, source, sortRequests }) {
      if (!/^["']use client["']/.test(source)) throw Error("Missing client boundary");
      await page.getByText("row1", { exact: true }).waitFor();
      await page.getByText("2", { exact: true }).first().click();
      await page.getByText("row2", { exact: true }).waitFor();
      const input = page.getByRole("textbox", { name: "Search" });
      await input.fill("new");
      await page.getByText("new1", { exact: true }).waitFor();
      await button("Amount").click();
      await button("Retry").click();
      await page.getByText("new1", { exact: true }).waitFor();
      expect(sortRequests()).toBe(2);
    },
  },
  "signup-form": {
    names: "Form Input Checkbox Button",
    contract:
      'Props { register: (values: { email: string; password: string }) => void }. Inputs labelled "Email" and "Password" (type password), a Checkbox labelled "I accept the terms" and a submit Button "Create account". The email needs an @, the password at least 8 characters, and the terms must be accepted: show each problem as that field\'s error message, mark the field invalid, and call register only when all pass.',
    async grade({ page, button, writes }) {
      const email = page.getByLabel("Email", { exact: true });
      const password = page.getByLabel("Password", { exact: true });
      await button("Create account").click();
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await email.fill("ada@example.com");
      await password.fill("short");
      await button("Create account").click();
      await expect(password).toHaveAttribute("aria-invalid", "true");
      expect(await writes()).toEqual([]);
      await password.fill("long-enough");
      await button("Create account").click();
      expect(await writes()).toEqual([]);
      await page.getByRole("checkbox", { name: "I accept the terms" }).check();
      await button("Create account").click();
      await expect.poll(writes).toEqual([{ email: "ada@example.com", password: "long-enough" }]);
    },
  },
  "user-search": {
    names: "Table Input",
    contract:
      'Props { users: { id: number; name: string; email: string }[] }. An Input labelled "Search" filters the users by name, ignoring case. A Table with aria-label "Users" and columns "Name" and "Email" lists them. When nothing matches, the table shows "No users".',
    async grade({ page }) {
      const table = page.getByRole("table", { name: "Users" });
      await expect(table.getByRole("row")).toHaveCount(USERS.length + 1);
      const search = page.getByRole("textbox", { name: "Search" });
      await search.fill("GRACE");
      await expect(table.getByRole("row")).toHaveCount(2);
      await expect(table.getByRole("cell", { name: "Grace Hopper", exact: true })).toBeVisible();
      await search.fill("zzz");
      await expect(page.getByText("No users", { exact: true })).toBeVisible();
    },
  },
  "settings-save": {
    names: "Switch Button",
    contract:
      'Props { initial: boolean; save: (enabled: boolean) => void }. A Switch labelled "Email notifications" starts at initial. Button "Save" stays disabled until the switch differs from the last saved value; clicking it calls save once.',
    async grade({ page, button, writes }) {
      const save = button("Save");
      await expect(save).toBeDisabled();
      await page.getByText("Email notifications", { exact: true }).click();
      await expect(save).toBeEnabled();
      await save.click();
      await expect.poll(writes).toEqual([true]);
      await expect(save).toBeDisabled();
    },
  },
  "profile-tabs": {
    names: "Tabs Tab",
    contract:
      'No props. Tabs with aria-label "Account" and the tabs "Profile", "Billing" and "Security". Each panel shows a heading "<tab name> settings", for example "Billing settings".',
    async grade({ page }) {
      await expect(page.getByRole("heading", { name: "Profile settings" })).toBeVisible();
      await page.getByRole("tab", { name: "Billing" }).click();
      await expect(page.getByRole("heading", { name: "Billing settings" })).toBeVisible();
      await page.getByRole("tab", { name: "Billing" }).press("ArrowRight");
      await expect(page.getByRole("tab", { name: "Security" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(page.getByRole("heading", { name: "Security settings" })).toBeVisible();
    },
  },
  "rename-modal": {
    names: "Modal Input Button",
    contract:
      'Props { name: string; rename: (name: string) => void }. Button "Rename" opens a Modal titled "Rename project" with an Input labelled "Name" holding the current name. Button "Save" calls rename with the trimmed new name and closes the modal; "Cancel" closes it without calling rename.',
    async grade({ page, button, writes }) {
      const dialog = page.getByRole("dialog", { name: "Rename project" });
      await button("Rename").click();
      await expect(dialog.getByLabel("Name", { exact: true })).toHaveValue("Atlas");
      await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
      await expect(dialog).toHaveCount(0);
      expect(await writes()).toEqual([]);
      await button("Rename").click();
      await dialog.getByLabel("Name", { exact: true }).fill("  Borealis ");
      await dialog.getByRole("button", { name: "Save", exact: true }).click();
      await expect(dialog).toHaveCount(0);
      expect(await writes()).toEqual(["Borealis"]);
    },
  },
  "due-date": {
    names: "DatePicker Button",
    contract:
      'Props { save: (day: string) => void }. A DatePicker labelled "Due date" that opens on January 2026. Button "Save" calls save with the chosen day as "YYYY-MM-DD", the day the user picked in their own time zone.',
    async grade({ page, button, writes }) {
      // the browser runs at UTC+8, where toISOString() reports the day before
      await page
        .getByRole("button", { name: /Due date/ })
        .or(page.getByRole("combobox", { name: /Due date/ }))
        .first()
        .click();
      await page.getByRole("grid").getByText("15", { exact: true }).click();
      await button("Save").click();
      await expect.poll(writes).toEqual(["2026-01-15"]);
    },
  },
  "export-notify": {
    names: "Button notification",
    contract:
      'Props { exportData: () => Promise<void> }. Button "Export" calls exportData. While it runs, the button shows loading and a second export cannot start. On success call notification.success with the title "Export ready"; on failure notification.error with the title "Export failed".',
    async grade({ page, button, writes }) {
      const run = button("Export");
      for (const ok of [false, true]) {
        await run.click();
        await expect.poll(writes).toHaveLength(ok ? 2 : 1);
        await run.evaluate((el) => {
          el.click();
          el.click();
        });
        expect(await writes()).toHaveLength(ok ? 2 : 1);
        await page.evaluate((success) => window.finish(success), ok);
        await page
          .getByText(ok ? "Export ready" : "Export failed", { exact: true })
          .first()
          .waitFor();
        await expect(run).toBeEnabled();
      }
    },
  },
  quantity: {
    names: "NumberInput Button",
    contract:
      'Props { add: (quantity: number) => void }. A NumberInput labelled "Quantity", from 1 to 10, starting at 1. Button "Add to cart" calls add with the current quantity.',
    async grade({ page, button, writes }) {
      const input = page.getByRole("spinbutton", { name: "Quantity" });
      await input.press("ArrowUp");
      await input.press("ArrowUp");
      await button("Add to cart").click();
      await input.fill("50");
      await input.press("Tab");
      await button("Add to cart").click();
      await expect.poll(writes).toEqual([3, 10]);
    },
  },
  "page-count": {
    names: "Pagination",
    contract:
      'No props. Pagination over 5 pages starting at page 1, with previous and next buttons, and the text "Page N of 5" for the current page below it.',
    async grade({ page, button }) {
      await expect(page.getByText("Page 1 of 5", { exact: true })).toBeVisible();
      await button("Page 3").click();
      await expect(page.getByText("Page 3 of 5", { exact: true })).toBeVisible();
      await button("Next page").click();
      await expect(page.getByText("Page 4 of 5", { exact: true })).toBeVisible();
    },
  },
  faq: {
    names: "Accordion AccordionItem",
    contract:
      'No props. An Accordion with the items "Shipping", "Returns" and "Payments", all closed at first and only one open at a time. Each item\'s text is "<title> answer.", for example "Returns answer.".',
    async grade({ page, button }) {
      await expect(page.getByText("Returns answer.", { exact: true })).toBeHidden();
      await button("Returns").click();
      await expect(page.getByText("Returns answer.", { exact: true })).toBeVisible();
      await button("Payments").click();
      await expect(page.getByText("Payments answer.", { exact: true })).toBeVisible();
      await expect(page.getByText("Returns answer.", { exact: true })).toBeHidden();
    },
  },
  "row-actions": {
    names: "Dropdown Button",
    contract:
      'Props { act: (key: string) => void }. Button "Actions" opens a Dropdown menu with the items Edit, Duplicate and Delete (keys "edit", "duplicate", "delete"). Choosing an item calls act with its key.',
    async grade({ page, button, writes }) {
      await button("Actions").press("Enter");
      await expect(page.getByRole("menu")).toBeVisible();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("menu")).toHaveCount(0);
      await button("Actions").click();
      await page.getByRole("menuitem", { name: "Delete" }).click();
      await expect.poll(writes).toEqual(["duplicate", "delete"]);
    },
  },
  wizard: {
    names: "Steps Button",
    contract:
      'No props. Steps with aria-label "Checkout" and the items "Cart", "Shipping" and "Payment". Buttons "Back" and "Next" move between the steps: Back is disabled on the first step and Next on the last. Show the text "Step N of 3".',
    async grade({ page, button }) {
      const at = (n) => expect(page.getByText(`Step ${n} of 3`, { exact: true })).toBeVisible();
      await at(1);
      await expect(button("Back")).toBeDisabled();
      await button("Next").click();
      await at(2);
      await button("Next").click();
      await at(3);
      await expect(button("Next")).toBeDisabled();
      await button("Back").click();
      await at(2);
    },
  },
  tags: {
    names: "TagsInput Button",
    contract:
      'Props { save: (tags: string[]) => void }. A TagsInput labelled "Tags" that allows no duplicates and at most 3 tags. Button "Save" calls save with the tags.',
    async grade({ page, button, writes }) {
      const input = page.getByRole("textbox", { name: "Tags" });
      for (const tag of ["react", "vue", "react", "svelte", "solid"]) {
        // a field may stop taking text once it holds the maximum
        if (!(await input.isEditable())) break;
        await input.fill(tag);
        await input.press("Enter");
      }
      await button("Save").click();
      await expect.poll(writes).toEqual([["react", "vue", "svelte"]]);
    },
  },
  "filters-drawer": {
    names: "Drawer Checkbox Button",
    contract:
      'Props { apply: (filters: { onlyActive: boolean }) => void }. Button "Filters" opens a Drawer titled "Filters" with a Checkbox "Only active". Button "Apply" calls apply and closes the drawer.',
    async grade({ page, button, writes, report }) {
      const drawer = page.getByRole("dialog", { name: "Filters" });
      await button("Filters").click();
      await drawer.getByRole("checkbox", { name: "Only active" }).check();
      await drawer.getByRole("button", { name: "Apply", exact: true }).click();
      await expect(drawer).toHaveCount(0);
      expect(await writes()).toEqual([{ onlyActive: true }]);
      report.focusRestored = await button("Filters").evaluate(
        (el) => el === document.activeElement,
      );
    },
  },
  "plan-radio": {
    names: "RadioGroup Button",
    contract:
      'Props { choose: (plan: "free" | "pro" | "team") => void }. A RadioGroup labelled "Plan" with Free, Pro and Team (values free, pro and team), Free selected. Button "Continue" calls choose with the selected value.',
    async grade({ page, button, writes }) {
      const free = page.getByRole("radio", { name: "Free" });
      await expect(free).toBeChecked();
      await free.focus();
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("radio", { name: "Pro" })).toBeChecked();
      await button("Continue").click();
      await expect.poll(writes).toEqual(["pro"]);
    },
  },
  volume: {
    names: "Slider",
    contract:
      'No props. A Slider labelled "Volume" from 0 to 100 starting at 50, with the text "Volume: N%" beside it that follows the slider as it moves.',
    async grade({ page }) {
      const slider = page.getByRole("slider", { name: "Volume" });
      await expect(page.getByText("Volume: 50%", { exact: true })).toBeVisible();
      await slider.focus();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText("Volume: 51%", { exact: true })).toBeVisible();
      await page.keyboard.press("End");
      await expect(page.getByText("Volume: 100%", { exact: true })).toBeVisible();
    },
  },
  rating: {
    names: "Rating Button",
    contract:
      'Props { rate: (stars: number) => void }. A Rating with aria-label "Your rating", 5 stars and nothing chosen. Button "Submit" is disabled until a rating is chosen, then calls rate with it.',
    async grade({ page, button, writes }) {
      await expect(button("Submit")).toBeDisabled();
      const stars = page.getByRole("slider", { name: "Your rating" });
      await stars.focus();
      for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
      await button("Submit").click();
      await expect.poll(writes).toEqual([4]);
    },
  },
};
