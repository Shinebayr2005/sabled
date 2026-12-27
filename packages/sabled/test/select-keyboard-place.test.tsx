import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Select } from "../src";

const make = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({ value: from + i, label: `Option ${from + i}` }));
const active = () => document.querySelector("[role=option][data-active]")?.textContent;

describe("Select keeps the keyboard's place", () => {
  it("when more options arrive", async () => {
    const user = userEvent.setup();
    let add = () => {};
    function Page() {
      const [options, setOptions] = useState(() => make(1, 5));
      add = () => setOptions((old) => [...old, ...make(old.length + 1, 5)]);
      return <Select aria-label="Number" options={options} />;
    }
    render(<Page />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{End}");
    expect(active()).toBe("Option 5");
    act(() => add());
    expect(active()).toBe("Option 5");
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Option 6");
  });

  it("when the parent draws again with the same options in a new array", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Select aria-label="Number" options={make(1, 5)} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    rerender(<Select aria-label="Number" options={make(1, 5)} />);
    expect(active()).toBe("Option 2");
  });

  it("follows the option when others join before it, and lets go when it is gone", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Select aria-label="Number" options={make(3, 5)} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Option 4");
    rerender(<Select aria-label="Number" options={make(1, 7)} />);
    expect(active()).toBe("Option 4");
    rerender(<Select aria-label="Number" options={make(5, 3)} />);
    expect(active()).toBeUndefined();
  });

  it("after each choice of several", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select aria-label="Number" multiple options={make(1, 5)} onChange={onChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith([2, 3]);
    expect(active()).toBe("Option 3");
  });

  it("starts a search from the top again", async () => {
    const user = userEvent.setup();
    render(<Select aria-label="Number" searchable options={make(1, 30)} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}{ArrowDown}2");
    expect(active()).toBeUndefined();
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Option 2");
  });
});

describe("Select opens at the chosen option", () => {
  it("draws it in a long list, and the arrows go on from it", async () => {
    const user = userEvent.setup();
    render(<Select aria-label="Number" options={make(1, 5000)} defaultValue={3000} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { selected: true }).textContent).toBe("Option 3000");
    expect(screen.getAllByRole("option").length).toBeLessThan(400);
    expect(active()).toBeUndefined();
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Option 3001");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowUp}");
    expect(active()).toBe("Option 2999");
  });
});
