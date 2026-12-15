import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { Form, Input, Confirm } from "../src";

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
