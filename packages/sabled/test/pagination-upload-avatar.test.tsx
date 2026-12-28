import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar, Pagination, Upload } from "../src";
import type { UploadFile } from "../src";

const file = (name: string, type = "image/png") => new File(["x"], name, { type });
const input = (root: HTMLElement) => root.querySelector<HTMLInputElement>('input[type="file"]')!;
const pasteOf = (files: File[], types = ["Files"]) => ({ clipboardData: { files, types } });

describe("Pagination", () => {
  it("shows the short form and announces the page", async () => {
    const onChange = vi.fn();
    render(<Pagination simple total={10} defaultPage={2} onChange={onChange} />);
    expect(screen.getByRole("status").textContent).toBe("Page 2 of 10");
    expect(screen.queryByRole("button", { name: "Page 2" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole("status").textContent).toBe("Page 3 of 10");
  });

  it("can show only Previous and Next", () => {
    render(<Pagination total={10} showPages={false} />);
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "Previous page",
      "Next page",
    ]);
  });

  it("takes its own icons and page labels, and keeps the names", () => {
    render(
      <Pagination
        total={30}
        defaultPage={15}
        prevIcon="Newer"
        nextIcon="Older"
        dotsIcon="~"
        formatLabel={(p) => `#${p}`}
      />,
    );
    expect(screen.getByRole("button", { name: "Newer, Previous page" }).textContent).toBe("Newer");
    expect(screen.getByRole("button", { name: "Older, Next page" }).textContent).toBe("Older");
    expect(screen.getByRole("button", { name: "#15, Page 15" }).textContent).toBe("#15");
    expect(screen.getByRole("button", { name: "Next 3 pages" }).textContent).toContain("~");
  });

  it("turns into links with getHref", async () => {
    const onChange = vi.fn();
    const stop = (e: Event) => e.preventDefault(); // jsdom can't navigate
    document.addEventListener("click", stop);
    render(<Pagination total={10} getHref={(p) => `/orders?page=${p}`} onChange={onChange} />);
    const third = screen.getByRole("link", { name: "Page 3" });
    expect(third.getAttribute("href")).toBe("/orders?page=3");
    const next = screen.getByRole("link", { name: "Next page" });
    expect([next.getAttribute("href"), next.getAttribute("rel")]).toEqual([
      "/orders?page=2",
      "next",
    ]);
    // on the first page there is nowhere to go back to
    const prev = screen.getByRole("link", { name: "Previous page" });
    expect([prev.getAttribute("href"), prev.getAttribute("aria-disabled")]).toEqual([null, "true"]);
    fireEvent.click(next, { ctrlKey: true }); // a new tab: this page stays
    fireEvent.click(third);
    // not before the browser has followed the link
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(3);
    expect(third.getAttribute("aria-current")).toBe("page");
    document.removeEventListener("click", stop);
  });

  it("hands the link to a router", () => {
    render(
      <Pagination
        total={3}
        getHref={(p) => `/p/${p}`}
        renderLink={({ href, ...props }) => <a data-router href={"/app" + href} {...props} />}
      />,
    );
    const link = screen.getByRole("link", { name: "Page 2" });
    expect(link.getAttribute("href")).toBe("/app/p/2");
    expect(link.hasAttribute("data-router")).toBe(true);
    expect(link.textContent).toBe("2");
  });
});

describe("Avatar", () => {
  it("picks the same colour for the same name", () => {
    const { container } = render(
      <>
        <Avatar name="Ada Lovelace" color="auto" />
        <Avatar name=" ada lovelace " color="auto" size="lg" />
        <Avatar color="auto" />
      </>,
    );
    const tint = (i: number) => /bg-[\w/-]+/.exec(container.children[i].className)?.[0];
    expect(tint(0)).toBe(tint(1));
    expect(tint(2)).toBe("bg-default-100");
  });

  it("spreads names over the colours", () => {
    const { container } = render(
      <>
        {Array.from({ length: 40 }, (_, i) => (
          <Avatar key={i} name={`Person ${i}`} color="auto" />
        ))}
      </>,
    );
    const tints = Array.from(container.children, (c) => /bg-[\w/-]+/.exec(c.className)?.[0]);
    expect(new Set(tints).size).toBe(5);
  });
});

describe("Upload", () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());
  const names = () => screen.queryAllByRole("listitem").map((li) => li.textContent);

  it("passes capture to the picker", () => {
    const { container } = render(<Upload accept="image/*" capture="environment" />);
    expect(input(container).getAttribute("capture")).toBe("environment");
    expect(input(container).hasAttribute("webkitdirectory")).toBe(false);
  });

  it("lists a picked folder with paths and leaves out what accept doesn't allow", () => {
    const onChange = vi.fn<(files: UploadFile[]) => void>();
    const { container } = render(<Upload directory accept="image/*" onChange={onChange} />);
    expect(input(container).hasAttribute("webkitdirectory")).toBe(true);
    expect(input(container).multiple).toBe(true);
    const cat = file("cat.png");
    Object.defineProperty(cat, "webkitRelativePath", { value: "photos/cat.png" });
    fireEvent.change(input(container), {
      target: { files: [cat, file(".DS_Store", ""), file("dog.png")] },
    });
    expect(onChange.mock.lastCall![0].map((f) => [f.name, f.path, f.status])).toEqual([
      ["cat.png", "photos/cat.png", "done"],
      ["dog.png", undefined, "done"],
    ]);
  });

  it("reads a dropped folder to the end, and skips what can't be read", async () => {
    const onChange = vi.fn<(files: UploadFile[]) => void>();
    render(<Upload directory onChange={onChange} />);
    const entry = (path: string) => ({
      isFile: true,
      fullPath: path,
      file: (ok: (f: File) => void, no: () => void) =>
        path.includes("locked") ? no() : ok(file(path.split("/").pop()!)),
    });
    const folder = (path: string, batches: unknown[][]) => ({
      isFile: false,
      fullPath: path,
      createReader: () => {
        const left = [...batches];
        return { readEntries: (ok: (e: unknown[]) => void) => ok(left.shift() ?? []) };
      },
    });
    const tree = folder("/trip", [
      [entry("/trip/a.png"), entry("/trip/locked.png")],
      [folder("/trip/day2", [[entry("/trip/day2/b.png")]])],
    ]);
    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: {
        files: [],
        items: [{ webkitGetAsEntry: () => tree }, { webkitGetAsEntry: () => null }],
      },
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledOnce());
    expect(onChange.mock.lastCall![0].map((f) => f.path)).toEqual([
      "trip/a.png",
      "trip/day2/b.png",
    ]);
  });

  it("takes pasted files only when asked to", () => {
    const { rerender } = render(<Upload />);
    fireEvent.paste(document.body, pasteOf([file("a.png")]));
    expect(names()).toHaveLength(0);
    rerender(<Upload pastable />);
    fireEvent.paste(document.body, pasteOf([file("a.png")]));
    expect(names()).toHaveLength(1);
    rerender(<Upload pastable disabled />);
    fireEvent.paste(document.body, pasteOf([file("b.png")]));
    expect(names()).toHaveLength(1);
  });

  it("leaves text pasted into a field alone, and takes a screenshot pasted there", () => {
    render(
      <>
        <textarea aria-label="Note" />
        <Upload pastable multiple />
      </>,
    );
    const note = screen.getByLabelText("Note");
    // fireEvent returns true when nobody prevented the default
    expect(fireEvent.paste(note, pasteOf([file("cells.png")], ["text/plain", "Files"]))).toBe(true);
    expect(names()).toHaveLength(0);
    expect(fireEvent.paste(note, pasteOf([file("shot.png")]))).toBe(false);
    expect(names()).toHaveLength(1);
  });

  it("gives a paste to the Upload it happened in, once", () => {
    const first = vi.fn();
    const second = vi.fn();
    render(
      <>
        <Upload pastable label="First" onChange={first} />
        <Upload pastable label="Second" onChange={second} />
      </>,
    );
    fireEvent.paste(screen.getByRole("button", { name: "Second" }), pasteOf([file("a.png")]));
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([0, 1]);
    fireEvent.paste(document.body, pasteOf([file("b.png")]));
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1]);
  });
});
