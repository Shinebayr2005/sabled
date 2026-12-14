import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  Button,
  Card,
  Input,
  Rating,
  createComponent,
  resetTheme,
  setTheme,
  themeVariables,
} from "../src";

it("composes defaults, custom variants and instance props without losing refs", () => {
  const Brand = createComponent(Button, {
    defaults: {
      size: "sm",
      classNames: { startContent: "start" },
      styles: { startContent: { opacity: 0.8 } },
    },
    variants: {
      buy: {
        color: "primary",
        classNames: { startContent: "buy" },
        styles: { startContent: { color: "red" } },
      },
    },
  });
  const ref = createRef<HTMLButtonElement>();
  render(
    <Brand
      customVariant="buy"
      size="lg"
      ref={ref}
      startContent="icon"
      styles={{ startContent: { opacity: 1 } }}
    >
      Pay
    </Brand>,
  );
  expect(ref.current).toBe(screen.getByRole("button"));
  expect(ref.current).toHaveClass("min-h-12", "bg-primary");
  const icon = screen.getByText("icon");
  expect(icon).toHaveClass("start", "buy");
  expect(icon.style.opacity).toBe("1");
  expect(icon.style.color).toBe("red");
  expect(ref.current).not.toHaveAttribute("customVariant");
});

it("keeps native styles and addresses the same parts by class and style", () => {
  render(
    <>
      <Card style={{ opacity: 0.5 }} styles={{ base: { margin: 4 } }} classNames={{ base: "card" }}>
        Example
      </Card>
      <Input
        style={{ padding: 2 }}
        classNames={{ input: "field" }}
        styles={{ input: { color: "blue" } }}
      />
      <Rating count={3} classNames={{ symbol: "star" }} styles={{ symbol: { opacity: 0.9 } }} />
    </>,
  );
  expect(document.querySelector(".card")).toHaveStyle({ opacity: "0.5", margin: "4px" });
  expect(screen.getByRole("textbox")).toHaveClass("field");
  expect(screen.getByRole("textbox").style.color).toBe("blue");
  expect(screen.getByRole("textbox").style.padding).toBe("2px");
  expect(document.querySelectorAll(".star")).toHaveLength(3);
  expect(document.querySelector(".star")).toHaveStyle({ opacity: "0.9" });
});

it("preserves explicit input padding when adornments toggle", () => {
  const field = (visible: boolean) => (
    <Input startContent={visible && "$"} styles={{ input: { paddingLeft: 32 } }} />
  );
  const { rerender } = render(field(false));
  for (const visible of [true, false, true]) {
    rerender(field(visible));
    expect(screen.getByRole("textbox").style.paddingLeft).toBe("32px");
  }
});

it("applies and resets the same scoped variables that static themes export", () => {
  const target = document.createElement("div");
  const options = {
    spacing: "5px",
    density: "compact",
    shadow: "0 0 transparent",
    borderWidth: "3px",
    fontSize: "18px",
  } as const;
  setTheme({ ...options, target });
  expect(themeVariables(options)["--sb-density"]).toBe("0.875");
  expect(target.style.length).toBe(5);
  for (const [key, value] of Object.entries(themeVariables(options)))
    expect(target.style.getPropertyValue(key)).toBe(value);
  resetTheme(target);
  expect(target.style.length).toBe(0);
});
