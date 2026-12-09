import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select, Tooltip } from "../src";

const options = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
];

/** A card with overflow:hidden, like the docs demo boxes or a real app's cards. */
const Clipping: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div data-testid="clip" style={{ overflow: "hidden", height: 40 }}>
    {children}
  </div>
);

describe("Select dropdown portal", () => {
  it("renders the listbox outside overflow-hidden ancestors", async () => {
    render(
      <Clipping>
        <Select options={options} placeholder="Pick" aria-label="Framework" />
      </Clipping>,
    );
    await userEvent.click(screen.getByText("Pick"));
    const listbox = await screen.findByRole("listbox");
    expect(screen.getByTestId("clip").contains(listbox)).toBe(false);
    expect(listbox.style.position).toBe("fixed");
  });

  it("selecting an option in the portalled list still works", async () => {
    const onChange = vi.fn();
    render(
      <Clipping>
        <Select options={options} placeholder="Pick" aria-label="Framework" onChange={onChange} />
      </Clipping>,
    );
    await userEvent.click(screen.getByText("Pick"));
    await userEvent.click(await screen.findByRole("option", { name: "Vue" }));
    expect(onChange).toHaveBeenCalledWith("vue");
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("clicking outside closes it", async () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        <Select options={options} placeholder="Pick" aria-label="Framework" />
      </>,
    );
    await userEvent.click(screen.getByText("Pick"));
    await screen.findByRole("listbox");
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });
});

describe("Tooltip portal", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("renders the tooltip outside overflow-hidden ancestors", () => {
    render(
      <Clipping>
        <Tooltip content="Hint" delay={0}>
          <button type="button">Target</button>
        </Tooltip>
      </Clipping>,
    );
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Target" }).parentElement!);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    const tooltip = screen.getByRole("tooltip");
    expect(screen.getByTestId("clip").contains(tooltip)).toBe(false);
    expect(tooltip.style.position).toBe("fixed");
    // still linked to its trigger for screen readers
    expect(screen.getByRole("button", { name: "Target" })).toHaveAttribute(
      "aria-describedby",
      tooltip.id,
    );
    expect(screen.getByRole("button", { name: "Target" })).toHaveAccessibleDescription("Hint");
  });
});
