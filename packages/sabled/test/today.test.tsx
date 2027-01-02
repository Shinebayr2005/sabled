import { act } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar, Countdown, EventCalendar } from "../src";

// The server drew the page earlier (a static site: weeks earlier), or lives in
// another time zone where it is still yesterday.
describe("a page served before today", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] }));
  afterEach(() => void vi.useRealTimers());

  const visit = async (ui: ReactElement, built: Date, now: Date) => {
    const host = document.createElement("div");
    document.body.append(host);
    vi.setSystemTime(built);
    host.innerHTML = renderToString(ui);
    const served = host.textContent;
    vi.setSystemTime(now);
    const errors: unknown[] = [];
    const warn = vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(args));
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(host, ui, { onRecoverableError: (e) => void errors.push(e) });
    });
    await act(async () => void vi.advanceTimersByTime(300));
    warn.mockRestore();
    const close = async () => {
      await act(async () => root.unmount());
      host.remove();
    };
    return { host, served, errors: errors.length, close };
  };
  const dec = new Date(2026, 11, 31, 9);
  const jan = new Date(2027, 0, 2, 9);

  it("Calendar hydrates cleanly, then shows today's month", async () => {
    const { host, served, errors, close } = await visit(<Calendar locale="en-US" />, dec, jan);
    expect(served).toContain("December 2026");
    expect(errors).toBe(0);
    expect(host.textContent).toContain("January 2027");
    expect(host.querySelector('[aria-current="date"]')?.textContent).toBe("2");
    expect(host.querySelector('button[tabindex="0"]')?.textContent).toBe("2");
    expect(host.innerHTML).not.toContain("data-sb-today");
    await close();
  });

  it("Calendar keeps the month it was given", async () => {
    const ui = <Calendar locale="en-US" defaultMonth={new Date(2025, 4, 1)} />;
    const { host, errors, close } = await visit(ui, dec, jan);
    expect(errors).toBe(0);
    expect(host.textContent).toContain("May 2025");
    await close();
  });

  it("EventCalendar hydrates cleanly, then shows today's month", async () => {
    const { host, served, errors, close } = await visit(<EventCalendar locale="en-US" />, dec, jan);
    expect(served).toContain("December 2026");
    expect(errors).toBe(0);
    expect(host.textContent).toContain("January 2027");
    expect(host.querySelector('[tabindex="0"]')?.textContent).toMatch(/^1Friday, January 1, 2027/);
    await close();
  });

  it("Countdown hydrates cleanly, then goes on from now", async () => {
    const { host, served, errors, close } = await visit(
      <Countdown target={new Date(2027, 0, 1, 12)} />,
      new Date(2027, 0, 1, 11, 0),
      new Date(2027, 0, 1, 11, 30),
    );
    expect(served).toContain("01:00:00");
    expect(errors).toBe(0);
    expect(host.textContent).toContain("00:29:59");
    await close();
  });
});
