// Server HTML hydrates without a mismatch. `npm run check:hydration` covers
// every docs example in Chromium; these pin the cases that once failed.
import React from "react";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette, Countdown, RelativeTime, Tooltip } from "../src";

// hydrateRoot is called directly, not through the testing library, which
// would otherwise tell React that act() is in use.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const hydrate = async (node: React.ReactElement, between?: () => void) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  container.innerHTML = renderToString(node);
  between?.();
  const errors: unknown[] = [];
  const log = vi.spyOn(console, "error").mockImplementation((...args) => errors.push(args));
  const root = await act(async () =>
    hydrateRoot(container, node, { onRecoverableError: (e) => errors.push(e) }),
  );
  log.mockRestore();
  return { errors, unmount: () => act(() => root.unmount()) };
};

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("hydration", () => {
  it("opens a defaultOpen tooltip after hydrating, without a mismatch", async () => {
    const { errors, unmount } = await hydrate(
      <Tooltip content="Tip" defaultOpen>
        <button>t</button>
      </Tooltip>,
    );
    expect(errors).toEqual([]);
    expect(document.querySelector('[role="tooltip"]')).toHaveTextContent("Tip");
    unmount();
  });

  it("opens a defaultOpen command palette after hydrating, without a mismatch", async () => {
    const { errors, unmount } = await hydrate(
      <CommandPalette defaultOpen commands={[{ key: "new", label: "New file" }]} />,
    );
    expect(errors).toEqual([]);
    expect(document.querySelector(".sb-cmdk")).toBeInTheDocument();
    unmount();
  });

  it("accepts a countdown that moved on between server and browser", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const target = new Date("2026-01-01T01:00:00Z");
    const { errors, unmount } = await hydrate(<Countdown target={target} />, () =>
      vi.setSystemTime(new Date("2026-01-01T00:00:02Z")),
    );
    expect(errors).toEqual([]);
    unmount();
  });

  it("accepts a date the server formatted in another time zone", async () => {
    const date = new Date("2026-01-01T12:00:00Z");
    const Real = Intl.DateTimeFormat;
    // the server formats in one zone; the browser in another
    const server = vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (
      locale?: string | string[],
      options?: Intl.DateTimeFormatOptions,
    ) {
      const real = new Real(locale, options);
      return { format: (d?: Date | number) => "server " + real.format(d) } as Intl.DateTimeFormat;
    } as unknown as typeof Intl.DateTimeFormat);
    const { errors, unmount } = await hydrate(<RelativeTime date={date} />, () =>
      server.mockRestore(),
    );
    expect(errors).toEqual([]);
    unmount();
  });
});
