import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Button, Pagination, Table, Tooltip, message } from "../src";
import * as speech from "../src/utils/announce";

// What VoiceOver needs beyond the attributes (research/screen-reader-log.md).
let said: string[];
beforeEach(() => {
  said = [];
  vi.spyOn(speech, "announce").mockImplementation((text) => void said.push(text));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("Table says how it is sorted, by the title the reader sees", () => {
  render(
    <Table
      rowKey="id"
      columns={[{ key: "name", title: <b>Full name</b>, sortable: true }]}
      data={[{ id: "1", name: "Ada" }]}
    />,
  );
  const sort = screen.getByRole("button", { name: "Full name" });
  fireEvent.click(sort);
  fireEvent.click(sort);
  expect(said).toEqual(["Sorted by Full name, ascending", "Sorted by Full name, descending"]);
});

test("Pagination says the page it went to, once, and nothing when it stays", () => {
  const { unmount } = render(<Pagination total={5} />);
  fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
  fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
  expect(said).toEqual(["Page 3 of 5"]);
  unmount();
  // this one has a status of its own
  render(<Pagination total={5} simple />);
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByRole("status")).toHaveTextContent("Page 2 of 5");
  expect(said).toHaveLength(1);
});

test("an error message is an alert that is not named by its own text", () => {
  act(() => void message.error("No connection"));
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("No connection");
  expect(alert).not.toHaveAttribute("aria-live");
  expect(alert).not.toHaveAttribute("aria-labelledby");
  act(() => message.clear());
});

test("Tooltip describes its control as soon as the keyboard reaches it", () => {
  vi.useFakeTimers();
  render(
    <Tooltip content="Saves your draft">
      <Button>Save</Button>
    </Tooltip>,
  );
  const button = screen.getByRole("button");
  const matches = vi.spyOn(button, "matches");
  // focus from a click waits like the pointer does
  matches.mockReturnValue(false);
  act(() => button.focus());
  expect(button).not.toHaveAccessibleDescription();
  act(() => button.blur());
  matches.mockReturnValue(true);
  act(() => button.focus());
  expect(button).toHaveAccessibleDescription("Saves your draft");
});
