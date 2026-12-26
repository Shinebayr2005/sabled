/** Every component lets the caller's className win, and no class prop skips merge(). */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { merge } from "../src/utils/cx";
import { BASE } from "./base-cases";
import { MORE } from "./more-cases";

const MINE =
  "rounded-[7px] p-7 m-3 bg-red-500 text-lime-500 text-[13px] border-[3px] size-9 hidden";

describe("className wins over the component's own classes", () => {
  for (const [name, make] of Object.entries({ ...BASE, ...MORE }))
    it(name, () => {
      render(make({ className: MINE }));
      for (const el of document.querySelectorAll('[class~="rounded-[7px]"]')) {
        const all = el.getAttribute("class")!.split(/\s+/).filter(Boolean);
        const own = all.filter((c) => !MINE.split(" ").includes(c));
        const left = merge(own.join(" "), MINE).split(" ");
        expect(own.filter((c) => !left.includes(c))).toEqual([]);
      }
      cleanup();
    });
});

it("no class prop is joined next to our utilities without merge()", () => {
  const skipped: string[] = [];
  const files = (readdirSync("src", { recursive: true }) as string[]).filter((f) =>
    f.endsWith(".tsx"),
  );
  const isUsers = (n: ts.Node) =>
    (ts.isIdentifier(n) && /^(className|\w+ClassName)$/.test(n.text)) ||
    (ts.isPropertyAccessExpression(n) && /(^|\.)classNames$/.test(n.expression.getText()));
  for (const file of files) {
    const text = readFileSync(join("src", file), "utf8");
    const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node: ts.Node) => {
      const joins =
        ts.isTemplateExpression(node) ||
        ts.isArrayLiteralExpression(node) ||
        (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) ||
        (ts.isCallExpression(node) && node.expression.getText() === "cx");
      if (joins) {
        let users = false;
        const own: string[] = [];
        const look = (n: ts.Node): void => {
          if (isUsers(n)) users = true;
          else if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n))
            own.push(n.text);
          else if (ts.isTemplateTail(n)) own.push(n.text);
          ts.forEachChild(n, look);
        };
        look(node);
        const utilities = own
          .join(" ")
          .split(/\s+/)
          .filter((c) => c && !/^sb(-|$)/.test(c));
        if (users && utilities.length) skipped.push(`${file}: ${node.getText().slice(0, 80)}`);
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  expect(skipped.join("\n")).toBe("");
});
