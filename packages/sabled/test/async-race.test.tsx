import React, { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, Combobox, Form, Input } from "../src";

/**
 * Async races: answers that arrive late, twice, out of order, after the user
 * moved on, or after the component is gone.
 */

const deferred = <T = void,>() => {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

afterEach(() => vi.restoreAllMocks());

describe("Form submit races", () => {
  const Order = ({
    onSubmit,
    validate,
  }: {
    onSubmit: (v: unknown) => unknown;
    validate?: () => Promise<Record<string, string> | void>;
  }) => (
    <Form onSubmit={onSubmit} validate={validate}>
      <Input name="item" label="Item" defaultValue="Tea" />
      <Button type="submit">Place order</Button>
    </Form>
  );

  it("a double click on submit during an async submit sends once", async () => {
    const save = deferred();
    const onSubmit = vi.fn(() => save.promise);
    render(<Order onSubmit={onSubmit} />);
    const button = screen.getByRole("button", { name: "Place order" });
    await userEvent.dblClick(button);
    await userEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await act(async () => save.resolve());
    await userEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("Enter pressed repeatedly in a field while saving sends once", async () => {
    const save = deferred();
    const onSubmit = vi.fn(() => save.promise);
    render(<Order onSubmit={onSubmit} />);
    const field = screen.getByLabelText("Item");
    await userEvent.type(field, "{Enter}{Enter}{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await act(async () => save.resolve());
  });

  it("a rejected submit unlocks the form for a retry and does not leak the rejection", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    try {
      const onSubmit = vi
        .fn<(v: unknown) => Promise<void>>()
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce();
      const { container } = render(<Order onSubmit={onSubmit} />);
      const form = container.querySelector("form")!;
      await userEvent.click(screen.getByRole("button", { name: "Place order" }));
      await waitFor(() => expect(form).not.toHaveAttribute("aria-busy"));
      await userEvent.click(screen.getByRole("button", { name: "Place order" }));
      expect(onSubmit).toHaveBeenCalledTimes(2);
      await new Promise((r) => setTimeout(r, 0));
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      process.off("unhandledRejection", unhandled);
    }
  });

  it("a rejected validate never submits, unlocks, and does not leak the rejection", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    try {
      const onSubmit = vi.fn();
      const validate = vi
        .fn<() => Promise<void>>()
        .mockRejectedValueOnce(new Error("offline"))
        .mockResolvedValueOnce();
      const { container } = render(<Order onSubmit={onSubmit} validate={validate} />);
      await userEvent.click(screen.getByRole("button", { name: "Place order" }));
      await waitFor(() => expect(container.querySelector("form")).not.toHaveAttribute("aria-busy"));
      expect(onSubmit).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole("button", { name: "Place order" }));
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
      await new Promise((r) => setTimeout(r, 0));
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      process.off("unhandledRejection", unhandled);
    }
  });

  it("unmounting while a submit is pending logs nothing and settles quietly", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const save = deferred();
    const { unmount } = render(<Order onSubmit={() => save.promise} />);
    await userEvent.click(screen.getByRole("button", { name: "Place order" }));
    unmount();
    await act(async () => save.resolve());
    expect(error).not.toHaveBeenCalled();
  });

  it("validation that finishes after unmount never calls onSubmit", async () => {
    const check = deferred<void>();
    const onSubmit = vi.fn();
    const { unmount } = render(<Order onSubmit={onSubmit} validate={() => check.promise} />);
    await userEvent.click(screen.getByRole("button", { name: "Place order" }));
    unmount();
    await act(async () => check.resolve());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("an older validation answering after a newer submit is ignored", async () => {
    const first = deferred<Record<string, string>>();
    const second = deferred<void>();
    const answers = [first.promise, second.promise];
    const onSubmit = vi.fn();
    render(<Order onSubmit={onSubmit} validate={() => answers.shift()!} />);
    await userEvent.click(screen.getByRole("button", { name: "Place order" }));
    // editing drops the first check; the second submit starts a new one
    await userEvent.type(screen.getByLabelText("Item"), "s");
    await userEvent.click(screen.getByRole("button", { name: "Place order" }));
    await act(async () => second.resolve());
    await act(async () => first.resolve({ item: "Sold out" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({ item: "Teas" });
    expect(screen.queryByText("Sold out")).toBeNull();
  });
});

describe("Combobox server search races", () => {
  type City = { value: string; label: string };
  const all: City[] = ["Berlin", "Bern", "Bergen", "Bari"].map((c) => ({ value: c, label: c }));

  /** Options and loading come from the parent, as with a server search. */
  const Search = ({ results, loading = false }: { results: City[]; loading?: boolean }) => {
    const [value, setValue] = useState<string | null>(null);
    return (
      <>
        <Combobox
          label="City"
          options={results}
          filter={false}
          loading={loading}
          value={value}
          onValueChange={setValue}
        />
        <output>{value ?? "none"}</output>
      </>
    );
  };

  it("keeps the highlighted option when fresh results reorder the list", async () => {
    const { rerender } = render(<Search results={all} />);
    const box = screen.getByRole("combobox", { name: "City" });
    await userEvent.type(box, "Ber");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("option", { name: "Bergen" })).toHaveAttribute("data-active");
    // the debounced answer for "Ber" arrives, ranked differently
    rerender(<Search results={[all[2], all[0], all[1]]} />);
    expect(screen.getByRole("option", { name: "Bergen" })).toHaveAttribute("data-active");
    await userEvent.keyboard("{Enter}");
    expect(document.querySelector("output")).toHaveTextContent("Bergen");
  });

  it("moves to the first result when the highlighted one disappears", async () => {
    const { rerender } = render(<Search results={all} />);
    const box = screen.getByRole("combobox", { name: "City" });
    await userEvent.type(box, "B");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("option", { name: "Bari" })).toHaveAttribute("data-active");
    rerender(<Search results={all.slice(0, 3)} />);
    expect(screen.getByRole("option", { name: "Berlin" })).toHaveAttribute("data-active");
    expect(box.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { name: "Berlin" }).id,
    );
  });

  it("stays open and points at nothing while loading with no results", async () => {
    const { rerender } = render(<Search results={all} />);
    const box = screen.getByRole("combobox", { name: "City" });
    await userEvent.type(box, "Zz");
    rerender(<Search results={[]} loading />);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(box).not.toHaveAttribute("aria-activedescendant");
    await userEvent.keyboard("{Enter}");
    expect(document.querySelector("output")).toHaveTextContent("none");
    rerender(<Search results={[all[1]]} />);
    await userEvent.keyboard("{Enter}");
    expect(document.querySelector("output")).toHaveTextContent("Bern");
  });

  it("an option clicked just as results change picks what was clicked", async () => {
    const { rerender } = render(<Search results={all} />);
    await userEvent.type(screen.getByRole("combobox", { name: "City" }), "Be");
    const bern = screen.getByRole("option", { name: "Bern" });
    rerender(<Search results={[all[1], all[0]]} />);
    fireEvent.click(bern);
    expect(document.querySelector("output")).toHaveTextContent("Bern");
  });
});
