// Second antd + HeroUI comparison round (0.6): the remaining older components.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { SelectOption } from "../src";
import {
  Avatar,
  Badge,
  Card,
  Progress,
  RadioGroup,
  Select,
  Spinner,
  Textarea,
  confirm,
  message,
} from "../src";

describe("forwardRef on older components", () => {
  it("Card, Avatar, Badge, Progress, Spinner and Select forward their ref", () => {
    const refs = Array.from({ length: 6 }, () => createRef<HTMLElement>());
    render(
      <>
        <Card ref={refs[0] as React.Ref<HTMLDivElement>}>body</Card>
        <Avatar ref={refs[1] as React.Ref<HTMLDivElement>} name="Ann Lee" />
        <Badge ref={refs[2]} content="3" />
        <Progress ref={refs[3] as React.Ref<HTMLDivElement>} value={40} aria-label="p" />
        <Spinner ref={refs[4] as React.Ref<HTMLDivElement>} />
        <Select
          ref={refs[5] as React.Ref<HTMLDivElement>}
          aria-label="Fruit"
          options={[{ value: "a", label: "Apple" }]}
        />
      </>,
    );
    for (const r of refs) expect(r.current).toBeInstanceOf(HTMLElement);
    expect(refs[5].current).toHaveAttribute("role", "combobox");
  });
});

describe("Card", () => {
  it("title, extra and cover render in order", () => {
    render(
      <Card title="Plan" extra={<a href="#x">More</a>} cover={<img alt="cover" src="x.png" />}>
        Body
      </Card>,
    );
    expect(screen.getByText("Plan")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "More" })).toBeInTheDocument();
    expect(screen.getByAltText("cover")).toBeInTheDocument();
  });

  it("loading hides the body and sets aria-busy", () => {
    const { container } = render(<Card loading>Secret</Card>);
    expect(screen.queryByText("Secret")).toBeNull();
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
  });

  it("disabled blocks presses on a pressable card", () => {
    const onClick = vi.fn();
    render(
      <Card pressable disabled onClick={onClick}>
        Go
      </Card>,
    );
    const card = screen.getByRole("button");
    expect(card).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Enter on a pressable card calls onClick once", () => {
    const onClick = vi.fn();
    render(
      <Card pressable onClick={onClick}>
        Go
      </Card>,
    );
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Avatar", () => {
  it("default initials use the first two words, trimming spaces", () => {
    render(<Avatar name="  ada   king lovelace " />);
    expect(screen.getByText("AK")).toBeInTheDocument();
  });

  it("getInitials and icon override the defaults", () => {
    const { rerender } = render(<Avatar name="Ada" getInitials={() => "Z"} />);
    expect(screen.getByText("Z")).toBeInTheDocument();
    rerender(<Avatar icon={<span data-testid="icon" />} />);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("a new src is tried again after the previous one failed", () => {
    const { container, rerender } = render(<Avatar src="bad.png" name="Ada" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    rerender(<Avatar src="good.png" name="Ada" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "good.png");
  });
});

describe("Spinner", () => {
  it("classNames reach the label and wrapper", () => {
    const { container } = render(
      <Spinner label="Wait" classNames={{ label: "lbl", wrapper: "wrap" }}>
        <p>content</p>
      </Spinner>,
    );
    expect(screen.getByText("Wait")).toHaveClass("lbl");
    expect(container.firstChild).toHaveClass("wrap");
  });
});

describe("Textarea", () => {
  it("clearable empties the field and calls onClear + onValueChange", () => {
    const onClear = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Textarea
        aria-label="Note"
        defaultValue="hello"
        clearable
        onClear={onClear}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(onClear).toHaveBeenCalled();
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("forwards its ref to the textarea", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea aria-label="Note" ref={ref} />);
    expect(ref.current?.tagName).toBe("TEXTAREA");
  });
});

describe("RadioGroup", () => {
  it("options render radios and onValueChange fires", () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Plan"
        options={["Free", { value: "pro", label: "Pro", disabled: true }]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("radio", { name: "Pro" })).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: "Free" }));
    expect(onValueChange).toHaveBeenCalledWith("Free");
  });
});

describe("Select", () => {
  // SelectOption is exported, so apps can type their option lists
  const options: SelectOption[] = [
    { value: "a", label: "Apple" },
    { value: "b", label: "Banana" },
    { value: "c", label: "Cherry" },
  ];

  it("onValueChange and onOpenChange fire", () => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Select
        aria-label="Fruit"
        options={options}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
      />,
    );
    const box = screen.getByRole("combobox");
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(box, { key: "End" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("c");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("maxTagCount shows the first labels and +N", () => {
    render(
      <Select
        aria-label="Fruit"
        multiple
        options={options}
        defaultValue={["a", "b", "c"]}
        maxTagCount={1}
      />,
    );
    expect(screen.getByText("Apple, +2")).toBeInTheDocument();
  });
});

describe("confirm()", () => {
  it("showCancel=false hides cancel; content can be a node", async () => {
    let result: Promise<boolean> | undefined;
    await act(async () => {
      result = confirm({ title: "Done", content: <strong>Saved</strong>, showCancel: false });
    });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    });
    await expect(result).resolves.toBe(true);
  });
});

describe("message()", () => {
  it("the same key updates one message instead of stacking", async () => {
    vi.useFakeTimers();
    try {
      let a = 0;
      let b = 0;
      act(() => {
        a = message({ key: "save", text: "Saving…", type: "loading", persistent: true });
      });
      act(() => {
        b = message({ key: "save", text: "Saved", type: "success" });
      });
      expect(b).toBe(a);
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(screen.getAllByText(/Sav/)).toHaveLength(1);
      expect(screen.getByText("Saved")).toBeInTheDocument();
      act(() => message.dismiss(a));
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
