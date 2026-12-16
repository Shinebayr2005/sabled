import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { Form, Input, Confirm } from "../src";

it("preserves repeated field order and keeps submissions independent", () => {
  const save = vi.fn();
  render(
    <Form aria-label="Batch" onSubmit={save}>
      {["A", "", "B", "A"].map((value, i) => (
        <input key={i} type="hidden" name="id" value={value} />
      ))}
    </Form>,
  );
  const form = screen.getByRole("form");
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(save.mock.calls[0][0].id).toEqual(["A", "", "B", "A"]);
  expect(save.mock.calls[1][0].id).not.toBe(save.mock.calls[0][0].id);
});

for (const action of ["edit", "reset"]) {
  it(
    "allows a new validation after " + action + " without unlocking an in-flight write",
    async () => {
      const finishes: Array<() => void> = [];
      const wait = () => new Promise<void>((resolve) => finishes.push(resolve));
      const save = vi.fn(wait);
      const validate = vi.fn(wait);
      const capture = vi.fn();
      render(
        <Form aria-label="Draft" onChangeCapture={capture} validate={validate} onSubmit={save}>
          <Input name="id" label="ID" defaultValue="old" />
        </Form>,
      );
      const form = screen.getByRole("form");
      const input = screen.getByRole("textbox");
      fireEvent.submit(form);
      if (action === "reset") fireEvent.reset(form);
      else fireEvent.change(input, { target: { value: "new" } });
      expect(form).not.toHaveAttribute("aria-busy");
      fireEvent.submit(form);
      expect(validate).toHaveBeenCalledTimes(2);
      await act(async () => finishes[1]());
      expect(save).toHaveBeenCalledWith(
        { id: action === "edit" ? "new" : "old" },
        expect.anything(),
      );
      await act(async () => finishes[0]());
      fireEvent.change(input, { target: { value: "another" } });
      expect(capture).toHaveBeenCalled();
      fireEvent.reset(form);
      fireEvent.submit(form);
      expect(form).toHaveAttribute("aria-busy", "true");
      expect(validate).toHaveBeenCalledTimes(2);
      expect(save).toHaveBeenCalledTimes(1);
      await act(async () => finishes[2]());
      expect(form).not.toHaveAttribute("aria-busy");
    },
  );
}

it("discards a late result when a hidden field changes without a change event", async () => {
  let finish!: () => void;
  const save = vi.fn();
  const view = (id: string) => (
    <Form
      aria-label="Order"
      validate={() =>
        new Promise<void>((r) => {
          finish = r;
        })
      }
      onSubmit={save}
    >
      <input type="hidden" name="id" value={id} />
    </Form>
  );
  const { rerender } = render(view("A"));
  fireEvent.submit(screen.getByRole("form"));
  rerender(view("B"));
  await act(async () => finish());
  expect(save).not.toHaveBeenCalled();
});

for (const action of ["reset", "unmount"]) {
  it("never submits obsolete validation after " + action, async () => {
    let release!: () => void;
    const validate = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const save = vi.fn();
    const view = render(
      <Form aria-label="Record" validate={validate} onSubmit={save}>
        <Input name="id" label="ID" />
      </Form>,
    );
    const form = screen.getByRole("form");
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(validate).toHaveBeenCalledTimes(1);
    if (action === "reset") fireEvent.reset(form);
    else view.unmount();
    await act(async () => release());
    expect(save).not.toHaveBeenCalled();
    if (action === "reset") {
      fireEvent.submit(form);
      await act(async () => release());
      expect(save).toHaveBeenCalledTimes(1);
    }
  });
}

it("ignores synchronous confirm reentry and unlocks after a failed write", async () => {
  let reject!: (reason: Error) => void;
  const write = vi
    .fn()
    .mockImplementationOnce(() => {
      screen.getByRole("button", { name: "Confirm" }).click();
      return new Promise<void>((_, fail) => {
        reject = fail;
      });
    })
    .mockResolvedValue(undefined);
  const done = vi.fn();
  render(<Confirm title="Approve" onConfirm={write} afterClose={done} />);
  const button = screen.getByRole("button", { name: "Confirm" });
  fireEvent.click(button);
  expect(write).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(document, { key: "Escape" });
  await act(async () => reject(new Error("offline")));
  expect(done).not.toHaveBeenCalled();
  fireEvent.click(button);
  await waitFor(() => expect(done).toHaveBeenCalledWith(true));
  expect(write).toHaveBeenCalledTimes(2);
});
