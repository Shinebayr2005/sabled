/**
 * Type tests for the public API. `npm run typecheck` (tsc over test/) is what
 * enforces them: a type that drifts breaks the build, and every
 * `@ts-expect-error` fails once the wrong usage starts to compile. Vitest only
 * runs the file so the cases show up next to the other tests.
 *
 * Rule: these pin what users rely on (generics, callbacks, refs, unions).
 * Under the API freeze a failure here means a breaking change.
 */
import React from "react";
import { describe, expectTypeOf, it } from "vitest";
import {
  Button,
  DatePicker,
  Input,
  Message,
  Slider,
  Table,
  ToggleGroup,
  confirm,
  createComponent,
  exportCSV,
  message,
  setTheme,
  useControllable,
  useDebouncedCallback,
  useDebouncedValue,
  useDisclosure,
  useLocalStorage,
  usePagination,
  type ButtonProps,
  type CSVColumn,
  type ConfirmOptions,
  type DatePickerProps,
  type MessageConfig,
  type SbColor,
  type SbSize,
  type SliderProps,
  type SliderValue,
  type TableColumn,
  type TableProps,
  type ThemeOptions,
  type ToggleGroupProps,
} from "../src";

/** Type-checked but never run: for calls with side effects (messages, theme). */
const typeOnly = (fn: () => unknown) => void fn;

interface User {
  id: number;
  name: string;
  email: string;
}

describe("imperative APIs", () => {
  it("confirm resolves to a boolean", () => {
    expectTypeOf(confirm).parameter(0).toEqualTypeOf<ConfirmOptions | undefined>();
    expectTypeOf(confirm).returns.toEqualTypeOf<Promise<boolean>>();
  });

  it("message helpers return an id, and promise() passes its value through", () => {
    expectTypeOf(message.success).returns.toEqualTypeOf<number>();
    expectTypeOf<string>().toMatchTypeOf<Parameters<typeof message.success>[0]>();
    expectTypeOf(message.dismiss).parameter(0).toEqualTypeOf<number>();
    typeOnly(() => {
      expectTypeOf(
        message.promise(Promise.resolve(3), { loading: "", success: "", error: "" }),
      ).resolves.toEqualTypeOf<number>();
      message.promise(Promise.resolve({ id: 1 }), {
        loading: "Saving",
        success: (saved) => {
          expectTypeOf(saved).toEqualTypeOf<{ id: number }>();
          return "Saved " + saved.id;
        },
        error: (e) => {
          expectTypeOf(e).toBeUnknown();
          return "Failed";
        },
      });
      // the helpers set the type themselves
      // @ts-expect-error type is not accepted by message.success
      message.success({ text: "x", type: "error" });
    });
    expectTypeOf<MessageConfig["position"]>().toEqualTypeOf<
      "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom" | undefined
    >();
  });
});

describe("generic components", () => {
  it("Table infers its row type for columns, render, rowKey and row actions", () => {
    <Table<User>
      aria-label="Users"
      data={[]}
      columns={[
        { key: "name", title: "Name", dataIndex: "name" },
        {
          key: "mail",
          title: "Email",
          render: (row, i) => {
            expectTypeOf(row).toEqualTypeOf<User>();
            expectTypeOf(i).toEqualTypeOf<number>();
            return row.email;
          },
          sorter: (a, b) => a.id - b.id,
        },
      ]}
      rowKey={(row) => String(row.id)}
      onRowAction={(key, row) => {
        expectTypeOf(key).toEqualTypeOf<string>();
        expectTypeOf(row).toEqualTypeOf<User>();
      }}
    />;
    expectTypeOf<TableColumn<User>["dataIndex"]>().toEqualTypeOf<keyof User | undefined>();
    expectTypeOf<TableProps<User>["rowKey"]>().toEqualTypeOf<
      keyof User | ((row: User) => string) | undefined
    >();
    // @ts-expect-error not a field of User
    const bad: TableColumn<User> = { key: "x", title: "X", dataIndex: "age" };
    void bad;
  });

  it("exportCSV columns read the same rows they are given", () => {
    const users: User[] = [];
    expectTypeOf(exportCSV(users, [{ title: "Name", value: (u) => u.name }])).toEqualTypeOf<Blob>();
    expectTypeOf<CSVColumn<User>["value"]>().parameter(0).toEqualTypeOf<User>();
    // @ts-expect-error objects are not CSV cells
    exportCSV(users, [{ title: "Raw", value: (u) => ({ u }) }]);
  });
});

describe("controlled values", () => {
  it("ToggleGroup's value type follows its selection type", () => {
    <ToggleGroup
      type="multiple"
      onValueChange={(v) => expectTypeOf(v).toEqualTypeOf<string[]>()}
    />;
    <ToggleGroup onValueChange={(v) => expectTypeOf(v).toEqualTypeOf<string | null>()} />;
    // @ts-expect-error a multiple group holds an array
    <ToggleGroup type="multiple" value="bold" />;
    // @ts-expect-error a single group holds one value
    const single: ToggleGroupProps = { type: "single", value: ["bold"] };
    void single;
  });

  it("DatePicker and Slider report the value shapes they hold", () => {
    expectTypeOf<NonNullable<DatePickerProps["onValueChange"]>>()
      .parameter(0)
      .toEqualTypeOf<Date | null>();
    expectTypeOf<SliderValue>().toEqualTypeOf<number | [number, number]>();
    expectTypeOf<NonNullable<SliderProps["onChange"]>>().parameter(0).toEqualTypeOf<SliderValue>();
    <DatePicker label="Due" value={null} />;
    <Slider aria-label="Range" defaultValue={[10, 20]} />;
    // @ts-expect-error dates are Date objects, not strings
    <DatePicker label="Due" value="2026-01-01" />;
  });
});

describe("refs, props and unions", () => {
  it("refs land on the real DOM element", () => {
    const button = React.createRef<HTMLButtonElement>();
    const input = React.createRef<HTMLInputElement>();
    <Button ref={button}>Save</Button>;
    <Input ref={input} label="Name" />;
    // @ts-expect-error a Button is not an input
    <Button ref={input}>Save</Button>;
  });

  it("shared color and size unions stay closed", () => {
    expectTypeOf<SbColor>().toEqualTypeOf<
      "default" | "primary" | "secondary" | "success" | "warning" | "danger"
    >();
    expectTypeOf<SbSize>().toEqualTypeOf<"sm" | "md" | "lg">();
    expectTypeOf<ButtonProps["color"]>().toEqualTypeOf<SbColor | undefined>();
    // @ts-expect-error "info" is a theme colour, not a component colour
    <Button color="info">Save</Button>;
    // @ts-expect-error sizes are sm, md and lg
    <Button size="xl">Save</Button>;
  });

  it("classNames only accept the slots a component has", () => {
    <Message id={1} type="info" onClose={() => {}} classNames={{ title: "font-bold" }} />;
    // @ts-expect-error Message has no "footer" slot
    <Message id={1} type="info" onClose={() => {}} classNames={{ footer: "x" }} />;
  });

  it("setTheme accepts theme colours and modes", () => {
    expectTypeOf(setTheme).parameter(0).toEqualTypeOf<ThemeOptions>();
    typeOnly(() => {
      setTheme({ primary: "#6366f1", radius: "md" });
      // @ts-expect-error radius is a named step
      setTheme({ radius: 12 });
    });
  });

  it("createComponent keeps the wrapped props and ref and limits variants", () => {
    const Cta = createComponent(Button, {
      defaults: { color: "primary" },
      variants: { hero: { size: "lg" }, quiet: { variant: "ghost" } },
    });
    const ref = React.createRef<HTMLButtonElement>();
    <Cta ref={ref} customVariant="hero" onClick={() => {}}>
      Go
    </Cta>;
    // @ts-expect-error not a declared variant
    <Cta customVariant="loud">Go</Cta>;
    // @ts-expect-error props are still Button's
    <Cta color="info">Go</Cta>;
  });
});

describe("hooks", () => {
  it("keep the types they are given", () => {
    const Probe = () => {
      const [opened, actions] = useDisclosure();
      expectTypeOf(opened).toEqualTypeOf<boolean>();
      expectTypeOf(actions.set).parameter(0).toEqualTypeOf<boolean>();
      const [value, setValue] = useControllable<number | null>(undefined, null);
      expectTypeOf(value).toEqualTypeOf<number | null>();
      expectTypeOf(setValue).parameter(0).toEqualTypeOf<number | null>();
      const [prefs, setPrefs, removePrefs] = useLocalStorage("prefs", { dense: false });
      expectTypeOf(prefs).toEqualTypeOf<{ dense: boolean }>();
      expectTypeOf(removePrefs).toBeFunction();
      void setPrefs;
      expectTypeOf(useDebouncedValue("q")).toEqualTypeOf<string>();
      const [search, controls] = useDebouncedCallback((q: string, page: number) => void [q, page]);
      expectTypeOf(search).parameters.toEqualTypeOf<[string, number]>();
      expectTypeOf(controls.flush).returns.toBeVoid();
      expectTypeOf(usePagination({ total: 10 }).active).toEqualTypeOf<number>();
      return null;
    };
    void Probe;
  });
});
