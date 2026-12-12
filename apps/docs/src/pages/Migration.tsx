import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

const code = (text: string) => <code className="prose-code">{text}</code>;

/** Boolean props that lost their `is` prefix: old, new, components. */
const BOOLEANS: [string, string, string[]][] = [
  [
    "isDisabled",
    "disabled",
    [
      "Accordion",
      "Avatar",
      "Button",
      "ButtonGroup",
      "Calendar",
      "Card",
      "Checkbox",
      "CheckboxGroup",
      "Chip",
      "DatePicker",
      "Dropdown",
      "Input",
      "NumberInput",
      "Pagination",
      "Popover",
      "Progress",
      "Radio",
      "RadioGroup",
      "Select",
      "Slider",
      "Switch",
      "Tabs",
      "Textarea",
      "Tooltip",
      "Upload",
    ],
  ],
  ["isOpen", "open", ["DatePicker", "Drawer", "Dropdown", "Modal", "Popover", "Tooltip"]],
  [
    "isInvalid",
    "invalid",
    [
      "Checkbox",
      "CheckboxGroup",
      "DatePicker",
      "Input",
      "NumberInput",
      "RadioGroup",
      "Select",
      "Textarea",
    ],
  ],
  [
    "isRequired",
    "required",
    ["CheckboxGroup", "DatePicker", "Input", "NumberInput", "RadioGroup", "Select", "Textarea"],
  ],
  ["isReadOnly", "readOnly", ["Input", "NumberInput", "Textarea"]],
  ["isClearable", "clearable", ["DatePicker", "Input", "Textarea"]],
  ["isLoading", "loading", ["Button", "Card", "Switch", "Table"]],
  ["isCompact", "compact", ["Accordion", "Pagination", "Table"]],
  ["isStriped", "striped", ["Progress", "Table"]],
  ["isIndeterminate", "indeterminate", ["Progress"]],
  ["isIconOnly", "iconOnly", ["Button"]],
  ["isAttached", "attached", ["ButtonGroup"]],
  ["isBordered", "bordered", ["Avatar"]],
  ["isGrid", "grid", ["AvatarGroup"]],
  ["isDot", "dot", ["Badge"]],
  ["isOneChar", "oneChar", ["Badge"]],
  ["isInvisible", "invisible", ["Badge"]],
  ["isClosable", "closable", ["Alert"]],
  ["isVisible", "visible", ["Alert"]],
  ["isBlurred", "blurred", ["Card"]],
  ["isFooterBlurred", "footerBlurred", ["Card"]],
  ["isHoverable", "hoverable", ["Card"]],
  ["isPressable", "pressable", ["Card"]],
  ["isLoaded", "loaded", ["Skeleton"]],
];

/** Other renamed props: component, old, new. */
const PROPS: [string, string, string][] = [
  ["Checkbox, Select", "helperText", "description"],
  ["Checkbox, Select", "errorText", "errorMessage"],
  ["Checkbox, Select", "error", "invalid"],
  ["Switch", "isSelected", "checked"],
  ["Switch", "defaultSelected", "defaultChecked"],
  ["Table", "isHeaderSticky", "stickyHeader"],
  ["message", "rounded", "radius"],
  ["message", "bordered", 'variant="outlined"'],
  ["Skeleton", "circle", 'radius="full" + a square size'],
  ["Sparkline", "area={false}", 'variant="line"'],
];

/** Renamed prop values: components, prop, old, new. */
const VALUES: [string, string, string, string][] = [
  ["All", "size", "small · medium · large · xlarge", "sm · md · lg · xl"],
  [
    "Accordion, Alert, Badge, Button, ButtonGroup, Card, Chip, Pagination, Progress, Tabs, Tooltip, confirm",
    "variant",
    "bordered",
    "outlined",
  ],
  [
    "Input, SearchInput, Textarea, NumberInput, DatePicker",
    "variant",
    "flat · bordered",
    "filled · outlined",
  ],
  ["Radio, RadioGroup", "variant", "bordered · soft · outline-filled", "outlined · light · solid"],
  ["Select", "variant", "standard · ghost", "underlined · borderless"],
];

/** Strings render as code; arrays (component lists) as plain muted text. */
const Table = ({ head, rows }: { head: string[]; rows: (string | string[])[][] }) => (
  <div className="overflow-x-auto rounded-xl border border-line">
    <table className="w-full text-sm">
      <thead className="bg-surface-muted text-start text-ink-muted">
        <tr>
          {head.map((h) => (
            <th key={h} className="px-4 py-2.5 text-start font-medium">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-t border-line align-top">
            {row.map((cell, j) => (
              <td key={j} className="px-4 py-2.5 text-ink">
                {Array.isArray(cell) ? (
                  <span className="text-ink-muted">{cell.join(", ")}</span>
                ) : (
                  code(cell)
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Migration = () => {
  const tx = useTx();
  return (
    <div>
      <Section title="Changelog">
        <p>
          {tx(
            "1.0.0 adds DataTable, customizable press timing and a new focus outline. Retired props are listed below.",
            "1.0.0-д DataTable, дарах хөдөлгөөний хугацааны тохиргоо, фокусын хүрээ нэмэгдсэн. Хассан нэршлүүдийг доор харуулав.",
          )}
        </p>
        <a
          className="text-accent-ink underline"
          href="https://github.com/Shinebayr2005/sabled/blob/main/packages/sabled/CHANGELOG.md"
        >
          {tx("Version history", "Хувилбарын түүх")}
        </a>
      </Section>
      <Section title="What changes in 1.0">
        <p className="mb-4 text-ink-muted">
          {tx(
            "1.0 removes the names that were renamed during 0.x. Every old name still works in the latest 0.x release and logs one warning in development, so you can move over a piece at a time:",
            "1.0 нь 0.x-ийн үед нэр нь өөрчлөгдсөн prop-уудын хуучин нэрийг устгана. Сүүлийн 0.x хувилбарт хуучин нэр бүр ажилласаар, хөгжүүлэлтийн горимд нэг удаа анхааруулга бичдэг тул хэсэг хэсгээр нь шилжиж болно:",
          )}
        </p>
        <CodeBlock
          code={`[sabled] Button: \`isLoading\` is deprecated, use \`loading\`. It will be removed in 1.0.`}
        />
        <ol className="mt-4 list-decimal list-inside space-y-2 text-ink-muted">
          <li>{tx("Update to the latest 0.x release.", "Сүүлийн 0.x хувилбар руу шинэчилнэ.")}</li>
          <li>
            {tx(
              "Run the app and open each screen. Fix every [sabled] warning in the console with the tables below.",
              "Аппаа ажиллуулж дэлгэц бүрийг нээнэ. Console дахь [sabled] анхааруулга бүрийг доорх хүснэгтээр засна.",
            )}
          </li>
          <li>
            {tx(
              "Run TypeScript: old names are marked @deprecated, so your editor strikes them through.",
              "TypeScript ажиллуулна: хуучин нэрс @deprecated тэмдэгтэй тул editor дээр зураастай харагдана.",
            )}
          </li>
          <li>
            {tx(
              "When the console is quiet, update to 1.0.",
              "Console чимээгүй болмогц 1.0 руу шинэчилнэ.",
            )}
          </li>
        </ol>
      </Section>

      <Section title="Boolean props">
        <p className="mb-4 text-ink-muted">
          {tx(
            <>
              Booleans drop the {code("is")} prefix, like HTML ({code("disabled")},{" "}
              {code("required")}) and most React libraries.
            </>,
            <>
              Boolean prop-ууд HTML ({code("disabled")}, {code("required")}) болон ихэнх React
              сангуудын адил {code("is")} угтваргүй болсон.
            </>,
          )}
        </p>
        <Table
          head={[tx("Old", "Хуучин"), tx("New", "Шинэ"), tx("Components", "Компонентууд")]}
          rows={BOOLEANS.map(([o, n, c]) => [o, n, c])}
        />
      </Section>

      <Section title="Other props">
        <p className="mb-4 text-ink-muted">
          {tx(
            <>
              Field helpers use the same names everywhere: {code("description")} under the field and{" "}
              {code("errorMessage")} when {code("invalid")} is set.
            </>,
            <>
              Талбаруудын тайлбар бүх газар ижил нэртэй: талбарын доор {code("description")},{" "}
              {code("invalid")} үед {code("errorMessage")}.
            </>,
          )}
        </p>
        <Table
          head={[tx("Component", "Компонент"), tx("Old", "Хуучин"), tx("New", "Шинэ")]}
          rows={PROPS.map(([c, o, n]) => [[c], o, n])}
        />
      </Section>

      <Section title="Prop values">
        <p className="mb-4 text-ink-muted">
          {tx(
            <>
              Sizes are short everywhere, and the outlined look is called {code("outlined")} (MUI,
              Ant Design) instead of {code("bordered")}.
            </>,
            <>
              Хэмжээ бүх газар богино нэртэй болсон, хүрээтэй хувилбарыг {code("bordered")} биш{" "}
              {code("outlined")} (MUI, Ant Design) гэнэ.
            </>,
          )}
        </p>
        <Table
          head={[tx("Components", "Компонентууд"), "Prop", tx("Old", "Хуучин"), tx("New", "Шинэ")]}
          rows={VALUES.map(([c, p, o, n]) => [[c], p, o, n])}
        />
      </Section>

      <Section title="Components">
        <p className="mb-4 text-ink-muted">
          {tx(
            <>
              {code("NativeSelect")} is now a mode of {code("Select")}: convert strings and grouped
              options to Select options and enable {code("native")}.
            </>,
            <>
              {code("NativeSelect")} одоо {code("Select")}-ийн нэг горим: сонголтуудыг Select-ийн
              хэлбэрт оруулж {code("native")} нэмэгдэнэ.
            </>,
          )}
        </p>
        <CodeBlock
          code={`// 0.x
<NativeSelect label="Country" options={["Mongolia"]} />

// 1.0
<Select native label="Country" options={[{ label: "Mongolia", value: "Mongolia" }]} />`}
        />
      </Section>

      <Section title="Find old names">
        <p className="mb-4 text-ink-muted">
          {tx(
            "To list what is left without opening every screen, search the code. This finds most boolean props:",
            "Дэлгэц бүрийг нээлгүйгээр үлдсэнийг олохын тулд кодоос хайна. Энэ нь ихэнх boolean prop-ыг олно:",
          )}
        </p>
        <CodeBlock
          language="bash"
          code={`grep -rnE "\\bis(Disabled|Open|Invalid|Required|ReadOnly|Clearable|Loading|Compact|Striped|Selected|IconOnly|Loaded)\\b" src`}
        />
        <Callout tone="tip" title={tx("Changes behind the names", "Нэрнээс гадуурх өөрчлөлт")}>
          {tx(
            <>
              {code("AppShell")} renders its sidebar as an {code("<aside>")} labelled "Sidebar", so
              a {code("<nav>")} inside it (such as {code("Menu")}) stays the page's main navigation
              landmark. Tests that looked for {code('getByRole("navigation")')} on the sidebar
              should look for {code('getByRole("complementary")')}.
            </>,
            <>
              {code("AppShell")}-ийн sidebar одоо "Sidebar" нэртэй {code("<aside>")} болсон тул
              доторх {code("<nav>")} (жишээ нь {code("Menu")}) хуудасны үндсэн навигаци хэвээр
              үлдэнэ. Sidebar-ыг {code('getByRole("navigation")')}-ээр хайдаг тест{" "}
              {code('getByRole("complementary")')} болгож солино.
            </>,
          )}
        </Callout>
      </Section>
    </div>
  );
};

export default Migration;
