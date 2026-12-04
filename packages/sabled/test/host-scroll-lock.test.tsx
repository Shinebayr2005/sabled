import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal, confirm, message } from "../src";
import { lockScroll, unlockScroll } from "../src/utils/scrollLock";

afterEach(() => {
  act(() => message.clear());
});

describe("shared imperative host", () => {
  it("messages and confirm dialogs share one React root", async () => {
    let answer: Promise<boolean>;
    act(() => {
      message.info("One");
      message.info({ text: "Two", priority: "high" });
      answer = confirm({ title: "Three" });
    });
    await screen.findByText("One");
    await screen.findByText("Two");
    await screen.findByText("Three");
    expect(document.querySelectorAll("[data-sabled-host]")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await answer!; // let it close (and release its scroll lock)
  });
});

describe("shared scroll lock", () => {
  it("counts nested locks and restores the page styles at the end", () => {
    document.body.style.overflow = "auto";
    lockScroll();
    lockScroll();
    expect(document.body.style.overflow).toBe("hidden");
    unlockScroll();
    expect(document.body.style.overflow).toBe("hidden");
    unlockScroll();
    expect(document.body.style.overflow).toBe("auto");
    unlockScroll(); // extra unlock is harmless
    expect(document.body.style.overflow).toBe("auto");
  });

  it("a confirm opened over a Modal keeps the page locked until both close", async () => {
    const { rerender } = render(
      <Modal isOpen onClose={() => {}} title="M">
        Body
      </Modal>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    let answer: Promise<boolean>;
    act(() => {
      answer = confirm({ title: "Inner" });
    });
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    await answer!;
    expect(document.body.style.overflow).toBe("hidden"); // modal still open
    rerender(
      <Modal isOpen={false} onClose={() => {}} title="M">
        Body
      </Modal>,
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""), { timeout: 2000 });
  });
});
