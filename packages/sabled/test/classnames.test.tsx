import React from "react";
import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";
import {
  Avatar,
  Badge,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Textarea,
  confirm,
  message,
} from "../src";

/** classNames={{ slot }} lands on the right inner element of each component. */
describe("classNames slots", () => {
  it("Input", () => {
    render(
      <Input
        label="Email"
        description="Help"
        classNames={{ base: "s-base", label: "s-label", input: "s-input", helper: "s-helper" }}
      />,
    );
    expect(screen.getByLabelText("Email")).toHaveClass("s-input");
    expect(screen.getByText("Email")).toHaveClass("s-label");
    expect(screen.getByText("Help")).toHaveClass("s-helper");
    expect(screen.getByLabelText("Email").closest(".s-base")).not.toBeNull();
  });

  it("Textarea", () => {
    render(<Textarea label="Bio" classNames={{ textarea: "s-ta", label: "s-label" }} />);
    expect(screen.getByLabelText("Bio")).toHaveClass("s-ta");
    expect(screen.getByText("Bio")).toHaveClass("s-label");
  });

  it("Select", () => {
    render(
      <Select
        label="Fruit"
        options={[{ value: "a", label: "Apple" }]}
        placeholder="Pick"
        classNames={{ trigger: "s-trigger", label: "s-label", value: "s-value" }}
      />,
    );
    expect(screen.getByRole("combobox")).toHaveClass("s-trigger");
    expect(screen.getByText("Fruit")).toHaveClass("s-label");
    expect(screen.getByText("Pick").closest(".s-value")).not.toBeNull();
  });

  it("Checkbox and Radio", () => {
    render(
      <>
        <Checkbox label="Agree" classNames={{ label: "c-label", input: "c-input" }} />
        <RadioGroup name="g" label="Plan" classNames={{ label: "g-label", wrapper: "g-wrap" }}>
          <Radio value="a" classNames={{ label: "r-label" }}>
            A
          </Radio>
        </RadioGroup>
      </>,
    );
    expect(screen.getByText("Agree")).toHaveClass("c-label");
    expect(screen.getByRole("checkbox")).toHaveClass("c-input");
    expect(screen.getByText("Plan")).toHaveClass("g-label");
    expect(screen.getByRole("radiogroup")).toHaveClass("g-wrap");
    expect(screen.getByText("A")).toHaveClass("r-label");
  });

  it("Card, Avatar, Badge, Progress", () => {
    render(
      <>
        <Card header="H" footer="F" classNames={{ header: "k-h", body: "k-b", footer: "k-f" }}>
          Body
        </Card>
        <Avatar name="Jane Doe" classNames={{ fallback: "a-fb" }} />
        <Badge content="3" classNames={{ badge: "b-badge" }}>
          <span>Inbox</span>
        </Badge>
        <Progress value={40} label="Up" classNames={{ label: "p-label", indicator: "p-ind" }} />
      </>,
    );
    expect(screen.getByText("H")).toHaveClass("k-h");
    expect(screen.getByText("Body")).toHaveClass("k-b");
    expect(screen.getByText("F")).toHaveClass("k-f");
    expect(screen.getByText("JD")).toHaveClass("a-fb");
    expect(screen.getByText("3")).toHaveClass("b-badge");
    expect(screen.getByText("Up")).toHaveClass("p-label");
    expect(document.querySelector(".p-ind")).not.toBeNull();
  });

  it("Modal", () => {
    render(
      <Modal
        isOpen
        onClose={() => {}}
        title="T"
        footer="F"
        className="m-panel"
        classNames={{ title: "m-title", body: "m-body", footer: "m-footer" }}
      >
        Body
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("m-panel");
    expect(screen.getByText("T")).toHaveClass("m-title");
    expect(screen.getByText("Body")).toHaveClass("m-body");
    expect(screen.getByText("F")).toHaveClass("m-footer");
  });

  it("confirm() and message() accept classNames", async () => {
    act(() => {
      confirm({
        title: "Sure?",
        content: "Text",
        classNames: { title: "q-title", content: "q-c" },
      });
      message.info({ text: "Hi", classNames: { title: "msg-title" } });
    });
    expect(await screen.findByText("Sure?")).toHaveClass("q-title");
    expect(screen.getByText("Text")).toHaveClass("q-c");
    expect(await screen.findByText("Hi")).toHaveClass("msg-title");
  });
});
