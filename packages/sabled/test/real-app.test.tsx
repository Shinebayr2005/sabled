// Bugs found while building examples/dashboard with the packed library.
import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Avatar, AvatarGroup, DateRangePicker, Input, Menu, Textarea } from "../src";
import { merge } from "../src/utils/cx";

describe("real-app findings", () => {
  it("a width class from the caller replaces w-full instead of fighting it", () => {
    expect(merge("w-full", "w-72")).toBe("w-72");
    expect(merge("w-full", "max-w-xs sm:w-80")).toBe("w-full max-w-xs sm:w-80");
    expect(merge("w-full")).toBe("w-full");
    const { container } = render(
      <>
        <DateRangePicker aria-label="Period" className="w-72" />
        <Input aria-label="Name" className="w-60" />
        <Textarea aria-label="Bio" className="w-96" />
      </>,
    );
    for (const el of container.querySelectorAll(".w-72, .w-60, .w-96"))
      expect(el.classList.contains("w-full")).toBe(false);
  });

  it("AvatarGroup takes its size from small avatars and overlaps them lightly", () => {
    render(
      <AvatarGroup max={2} aria-label="Team">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Alan Turing" size="sm" />
        <Avatar name="Grace Hopper" size="sm" />
      </AvatarGroup>,
    );
    const more = screen.getByRole("img", { name: "1 more" });
    expect(more.className).toContain("h-8");
    expect(more.className).toContain("-ms-1.5");
  });

  it("Menu items without href are buttons a keyboard can reach", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(
      <Menu
        onSelectedKeyChange={(k) => picked.push(k)}
        items={[
          { key: "a", label: "Overview" },
          { key: "b", label: "Users" },
        ]}
      />,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Overview" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(picked).toEqual(["b"]);
  });
});
