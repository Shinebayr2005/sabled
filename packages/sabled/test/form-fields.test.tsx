import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  Combobox,
  DatePicker,
  Form,
  NumberInput,
  PinInput,
  Rating,
  SegmentedControl,
  Select,
  Slider,
  TagsInput,
  TimePicker,
  TreeSelect,
} from "../src";

const submit = (form: HTMLFormElement) => act(async () => void fireEvent.submit(form));

describe("custom fields in a Form", () => {
  it("required custom fields block the submit and show a message", async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <Form onSubmit={onSubmit}>
        <Combobox label="Owner" name="owner" required options={[{ value: "a", label: "Ada" }]} />
        <DatePicker label="Start" name="start" required />
        <TagsInput label="Tags" name="tags" required />
        <PinInput label="Code" name="code" length={4} required />
        <TimePicker label="At" name="at" required />
      </Form>,
    );
    await submit(container.querySelector("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox", { name: /Owner/ })).toHaveAttribute("aria-invalid", "true");
    // one message per required field
    expect(screen.getAllByText(/fill out|select|Constraints/i).length).toBeGreaterThanOrEqual(5);
  });

  it("submits plain values: a number, not its formatted text; '' for an empty single tree", async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <Form onSubmit={onSubmit}>
        <NumberInput label="Budget" name="budget" defaultValue={1000} />
        <TreeSelect label="Folder" name="folder" data={[{ key: "a", label: "A" }]} />
        <Select
          label="Watchers"
          name="watchers"
          multiple
          defaultValue={["x", "y"]}
          options={[
            { value: "x", label: "X" },
            { value: "y", label: "Y" },
          ]}
        />
      </Form>,
    );
    await submit(container.querySelector("form")!);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ budget: "1000", folder: "", watchers: ["x", "y"] }),
      expect.anything(),
    );
  });

  it("Reset puts custom fields back to their defaults", async () => {
    const { container } = render(
      <Form>
        <SegmentedControl
          name="vis"
          defaultValue="private"
          options={[
            { value: "private", label: "Private" },
            { value: "public", label: "Public" },
          ]}
        />
        <TagsInput label="Tags" name="tags" defaultValue={["react"]} />
        <Rating name="stars" defaultValue={2} />
        <Slider label="P" name="p" defaultValue={3} min={0} max={10} />
        <NumberInput label="N" name="n" defaultValue={5} />
      </Form>,
    );
    const form = container.querySelector("form")!;
    const values = () => Object.fromEntries(new FormData(form));
    fireEvent.click(screen.getByRole("radio", { name: "Public" }));
    fireEvent.click(screen.getByRole("button", { name: /remove react/i }));
    fireEvent.keyDown(screen.getByRole("slider", { name: "P" }), { key: "ArrowRight" });
    expect(values()).toMatchObject({ vis: "public", p: "4" });
    expect(values().tags).toBeUndefined();
    act(() => form.reset());
    await waitFor(() =>
      expect(values()).toMatchObject({ vis: "private", tags: "react", stars: "2", p: "3", n: "5" }),
    );
  });
});
