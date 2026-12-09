import { describe, expect, it } from "vitest";
import { conflictsIn } from "./classConflicts";

describe("conflictsIn", () => {
  it("finds two classes setting the same side", () => {
    expect(conflictsIn("px-3 pl-10")).toEqual(["px-3 / pl-10"]);
    expect(conflictsIn("pl-10 pr-3")).toEqual([]);
  });

  it("treats a breakpoint variant as overlapping its plain class", () => {
    // the app's own .flex-col can beat sm:flex-row
    expect(conflictsIn("flex-col sm:flex-row")).toEqual(["flex-col / sm:flex-row"]);
    expect(conflictsIn("p-4 sm:pt-16")).toEqual(["p-4 / sm:pt-16"]);
    // split ranges never apply together
    expect(conflictsIn("max-sm:flex-col sm:flex-row")).toEqual([]);
    // state variants are their own world
    expect(conflictsIn("bg-red-500 hover:bg-red-600 gap-2 hover:gap-3")).toEqual([]);
  });

  it("covers layout properties, not only box sides", () => {
    expect(conflictsIn("justify-center justify-start")).toHaveLength(1);
    expect(conflictsIn("gap-3 gap-2")).toHaveLength(1);
    expect(conflictsIn("gap-x-2 gap-y-4")).toEqual([]);
    expect(conflictsIn("flex-col flex-col-reverse")).toHaveLength(1);
    expect(conflictsIn("size-4 w-6")).toHaveLength(1);
    expect(conflictsIn("w-6 h-4 min-w-0")).toEqual([]);
  });
});
