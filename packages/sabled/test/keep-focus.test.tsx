import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Carousel, Pagination, TagsInput, TimePicker, Transfer } from "../src";
import * as speech from "../src/utils/announce";

afterEach(() => vi.restoreAllMocks());

const press = (name: string | RegExp) => {
  const button = screen.getByRole("button", { name });
  button.focus();
  fireEvent.click(button);
};

it("Pagination keeps the focus when Next turns off on the last page", () => {
  render(<Pagination total={2} />);
  press("Next page");
  expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  expect(document.activeElement).toHaveAttribute("aria-current", "page");
});

it("simple Pagination hands the focus to the other arrow", () => {
  render(<Pagination total={2} simple />);
  press("Next page");
  expect(screen.getByRole("button", { name: "Previous page" })).toHaveFocus();
});

it("Carousel hands the focus to the other arrow at the end", () => {
  render(
    <Carousel aria-label="Photos">
      <div>One</div>
      <div>Two</div>
    </Carousel>,
  );
  press("Next slide");
  expect(screen.getByRole("button", { name: "Previous slide" })).toHaveFocus();
});

it("a slide's own button that turns disabled is left alone", () => {
  const Slide = () => {
    const [sent, setSent] = useState(false);
    return (
      <button disabled={sent} onClick={() => setSent(true)}>
        Send
      </button>
    );
  };
  render(
    <Carousel aria-label="Photos">
      <Slide />
      <div>Two</div>
    </Carousel>,
  );
  press("Send");
  expect(screen.getByRole("button", { name: "Next slide" })).not.toHaveFocus();
});

it("Transfer says what moved and stays in the list it left", () => {
  const say = vi.spyOn(speech, "announce");
  render(<Transfer options={["a", "b"]} />);
  const [left, right] = screen.getAllByRole("region");
  fireEvent.click(within(left).getByRole("checkbox", { name: "a" }));
  press("Move 1 to Selected");
  expect(say).toHaveBeenLastCalledWith("Moved a to Selected");
  expect(within(left).getByRole("checkbox", { name: "Select all" })).toHaveFocus();
  fireEvent.click(within(left).getByRole("checkbox", { name: "b" }));
  press("Move 1 to Selected");
  // nothing left on that side
  expect(within(right).getByRole("checkbox", { name: "Select all" })).toHaveFocus();
  fireEvent.click(within(right).getByRole("checkbox", { name: "Select all" }));
  press("Move 2 to Available");
  expect(say).toHaveBeenLastCalledWith("Moved 2 to Available");
  expect(within(left).getByRole("checkbox", { name: "Select all" })).toHaveFocus();
});

it("TagsInput says each tag that is added or removed", () => {
  const say = vi.spyOn(speech, "announce");
  render(<TagsInput label="Skills" />);
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "react" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(say).toHaveBeenLastCalledWith("react added");
  fireEvent.keyDown(input, { key: "Backspace" });
  expect(say).toHaveBeenLastCalledWith("react removed");
});

it("TimePicker opens with its columns named", () => {
  render(<TimePicker label="At" defaultValue="09:30" />);
  fireEvent.click(screen.getByRole("combobox"));
  expect(screen.getByRole("listbox", { name: "Hours" })).toBeInTheDocument();
});
