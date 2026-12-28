import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import {
  Alert,
  DatePicker,
  NumberFormatter,
  Pagination,
  Pill,
  Rating,
  Result,
  Select,
  Table,
  setLocale,
} from "../src";
import { mn } from "../src/locales";
import { dateWords } from "../src/utils/words";
import { validityMessage } from "../src/utils/validity";

afterEach(() => act(() => setLocale()));

/** Every text the components pass to t() or say(). */
const usedWords = () => {
  const used = new Set<string>();
  const src = __dirname + "/../src/";
  for (const file of readdirSync(src, { recursive: true }) as string[]) {
    if (!/\.tsx?$/.test(file)) continue;
    const tree = ts.createSourceFile(file, readFileSync(src + file, "utf8"), 99, true, 4);
    const walk = (node: ts.Node) => {
      if (ts.isCallExpression(node) && /^(t|word|say|translate)$/.test(node.expression.getText())) {
        const text = node.arguments[node.expression.getText() === "say" ? 1 : 0];
        const texts = (at: ts.Node) => {
          // the test of a choice is no text: `mode === "month" ? "Months" : "Years"`
          if (ts.isConditionalExpression(at)) return [at.whenTrue, at.whenFalse].forEach(texts);
          if (ts.isStringLiteralLike(at)) used.add(at.text);
        };
        if (text) texts(text);
      }
      ts.forEachChild(node, walk);
    };
    walk(tree);
  }
  return used;
};

describe("setLocale", () => {
  it("has a Mongolian text for every text of the components, with the same values", () => {
    const words = mn.words as Record<string, string>;
    const used = usedWords();
    expect(used.size).toBeGreaterThan(200);
    expect([...used].filter((text) => !(text in words))).toEqual([]);
    const values = (text: string) => [...text.matchAll(/\{\d\}/g)].map(String).sort().join();
    for (const [en, own] of Object.entries(words)) expect(values(own), en).toBe(values(en));
  });

  it("is followed by every component that writes a text", () => {
    const deaf: string[] = [];
    const src = __dirname + "/../src/components/";
    for (const file of readdirSync(src, { recursive: true }) as string[]) {
      // confirm() makes its texts when it opens
      if (!file.endsWith(".tsx") || /api\.tsx$/.test(file)) continue;
      const text = readFileSync(src + file, "utf8");
      const tree = ts.createSourceFile(file, text, 99, true, 4);
      const walk = (node: ts.Node) => {
        if (
          ts.isCallExpression(node) &&
          /^(t|word|say)$/.test(node.expression.getText()) &&
          node.arguments[0] &&
          !ts.isTemplateExpression(node.arguments[0]) && // a local t() of its own
          /utils\/(locale|words)"/.test(text)
        ) {
          let component: ts.Node | undefined;
          for (let at: ts.Node = node; at.parent; at = at.parent)
            if (at.parent.kind === ts.SyntaxKind.SourceFile) component = at;
          const name = component!.getText();
          if (!/useWords\(\)/.test(name) && !name.startsWith("export const rangePresets"))
            deaf.push(`${file}: ${node.getText()}`);
        }
        ts.forEachChild(node, walk);
      };
      walk(tree);
    }
    expect(deaf).toEqual([]);
  });

  it("changes names and texts on the page at once, and back", () => {
    render(
      <>
        <Pagination total={10} defaultPage={2} />
        <Pill onRemove={() => {}}>Bat</Pill>
        <Alert title="A" closable />
        <Result status="404" />
        <Table columns={[{ key: "a", title: "A" }]} data={[]} />
        <Select options={[{ value: "x", label: "X" }]} label="S" />
        <Rating defaultValue={3} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Next page" })).toBeTruthy();
    act(() => setLocale(mn));
    expect(screen.getByRole("button", { name: "Дараагийн хуудас" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Хасах: Bat" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Хаах" })).toBeTruthy();
    expect(screen.getByText("Хуудас олдсонгүй")).toBeTruthy();
    expect(screen.getByText("Мэдээлэл алга")).toBeTruthy();
    expect(screen.getByText("Сонгоно уу...")).toBeTruthy();
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("5-с 3");
    act(() => setLocale());
    expect(screen.getByRole("button", { name: "Next page" })).toBeTruthy();
    expect(screen.getByText("Page not found")).toBeTruthy();
  });

  it("is the locale of dates and numbers without one of their own", () => {
    setLocale(mn);
    render(
      <>
        <NumberFormatter value={5000} currency="MNT" />
        <DatePicker label="A" defaultValue={new Date(2026, 11, 28)} />
        <DatePicker label="B" locale="en" />
      </>,
    );
    expect(document.body.textContent).toContain("₮");
    expect(document.body.textContent).toContain("2026 оны");
    expect(document.body.textContent).toContain("Select a date");
  });

  it("keeps your own texts, and English for what a language leaves out", () => {
    setLocale({ code: "de", words: { "Next page": "Nächste Seite" } });
    render(<Pagination total={3} aria-label="Pages" />);
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nächste Seite" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeTruthy();
  });

  it("gives form messages in the page's language", () => {
    const input = document.createElement("input");
    input.required = true;
    expect(validityMessage(input)).toBe("Fill in this field");
    setLocale(mn);
    expect(validityMessage(input)).toBe(mn.words["Fill in this field"]);
    setLocale({ code: "de", words: { "Fill in this field": "Bitte ausfüllen" } });
    expect(validityMessage(input)).toBe("Bitte ausfüllen");
  });

  it('is in the server\'s HTML too, and locale="mn" still needs no setLocale', () => {
    expect(renderToString(<DatePicker locale="mn" />)).toContain(dateWords["Select a date"]);
    setLocale(mn);
    expect(renderToString(<Pagination total={3} />)).toContain("Дараагийн хуудас");
  });
});
