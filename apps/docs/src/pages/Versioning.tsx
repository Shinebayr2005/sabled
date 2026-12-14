import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

const code = (text: string) => <code className="prose-code">{text}</code>;

/** CSS variables covered by semver: variable, what it controls (en, mn). */
const CSS_VARS: [string, string, string][] = [
  [
    "--color-<name>",
    "Base color for primary, secondary, success, warning, danger, info and default. Shades -50 to -900 and -foreground derive from it",
    "primary, secondary, success, warning, danger, info, default өнгөний үндсэн утга. -50–-900 туяа болон -foreground түүнээс үүснэ",
  ],
  ["--color-background, --color-foreground", "Page and text", "Хуудас ба текст"],
  [
    "--color-divider, --color-focus, --color-overlay",
    "Borders, focus ring and backdrop",
    "Хүрээ, фокусын хүрээ, арын бүрхэвч",
  ],
  ["--color-content{1–4}", "Surfaces such as cards and menus", "Карт, цэс зэрэг гадаргуу"],
  ["--radius-{xs|sm|md|lg|xl|2xl}", "Corner radius scale", "Булангийн дугуйралтын шатлал"],
  ["--shadow-{small|medium|large}", "Elevation", "Сүүдэр"],
  ["--sb-font-family", "Component font", "Компонентын фонт"],
  ["--sb-series-{1–8}", "Chart series colors", "Графикийн цувааны өнгө"],
  [
    "--sb-motion-duration, --sb-press-duration",
    "Transition and press timing",
    "Шилжилт болон дарах хөдөлгөөний хугацаа",
  ],
  ["--sb-focus-color", "Focus outline color", "Фокусын хүрээний өнгө"],
  ["--sb-motion-easing", "Transition timing curve", "Шилжилтийн хурдны муруй"],
];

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
  ["Size aliases", "size", "small · medium · large · xlarge", "sm · md · lg · xl"],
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

const Versioning = () => {
  const tx = useTx();
  return (
    <div>
      <Section title={tx("Semantic versioning", "Хувилбарын дугаарлалт")}>
        <p className="mb-4">
          {tx(
            "No breaking changes in 1.x. Existing code must continue to work across minor and patch upgrades.",
            "1.x цувралд өмнөх кодын нийцлийг алдагдуулах өөрчлөлт хийхгүй. Minor болон patch шинэчлэлтийн дараа одоогийн код хэвийн ажиллана.",
          )}
        </p>
        <p className="mb-4">
          {tx(
            "From 1.0, Sabled UI follows semantic versioning. A patch release fixes bugs without changing the API. A minor release adds components, props or values. Only a major release removes or renames anything.",
            "1.0-ээс эхлэн Sabled UI нь semantic versioning-ийг дагана. Patch хувилбар API-г өөрчлөхгүйгээр алдаа засна. Minor хувилбар компонент, prop эсвэл утга нэмнэ. Ямар нэг зүйлийг хасах, нэрийг нь солих нь зөвхөн major хувилбарт хийгдэнэ.",
          )}
        </p>
        <p>
          {tx(
            <>
              Before a major release removes a name, it is marked {code("@deprecated")} for at least
              one minor release. Your editor shows it struck through, and development builds warn
              once in the console. Production builds stay silent.
            </>,
            <>
              Major хувилбарт нэр хасахаас өмнө түүнийг дор хаяж нэг minor хувилбарын турш{" "}
              {code("@deprecated")} гэж тэмдэглэнэ. Засварлагч дээр зураастай харагдаж,
              хөгжүүлэлтийн горимд консолд нэг удаа анхааруулга гарна. Production build-д
              анхааруулга гарахгүй.
            </>,
          )}
        </p>
        <h3 className="mt-6 mb-2 text-base font-semibold text-ink">
          {tx("What the promise covers", "Амлалтад юу хамаарах вэ")}
        </h3>
        <ul className="list-disc space-y-1 ps-5">
          <li>
            {tx("Entry points", "Импортын зам")}: {code("sabled")}, {code("sabled/hooks")},{" "}
            {code("sabled/styles.css")}
          </li>
          <li>
            {tx(
              "Exported components, functions such as confirm() and message(), hooks and their TypeScript types",
              "Экспорт хийсэн компонент, confirm(), message() зэрэг функц, hook болон тэдгээрийн TypeScript төрөл",
            )}
          </li>
          <li>
            {tx(
              "Documented props, their values and defaults, and classNames slot names",
              "Баримтжуулсан prop, тэдгээрийн утга, анхны утга болон classNames-ийн slot нэрс",
            )}
          </li>
          <li>{tx("The CSS variables below", "Доорх CSS хувьсагчид")}</li>
        </ul>
        <div className="mt-4">
          <Table
            head={[tx("Variable", "Хувьсагч"), tx("Controls", "Юуг удирдах")]}
            rows={CSS_VARS.map(([v, en, mn]) => [v, [tx(en, mn)]])}
          />
        </div>
        <Callout tone="tip" title={tx("Not part of the API", "API-д хамаарахгүй")}>
          {tx(
            <>
              Internal {code("sb-*")} class names, other {code("--sb-*")} variables, the DOM
              structure and animation keyframes may change in any release. Style through{" "}
              {code("className")}, {code("classNames")} and the variables above instead.
            </>,
            <>
              Дотоод {code("sb-*")} класс, бусад {code("--sb-*")} хувьсагч, DOM бүтэц болон
              хөдөлгөөний keyframe аль ч хувилбарт өөрчлөгдөж болно. Загвараа {code("className")},{" "}
              {code("classNames")} болон дээрх хувьсагчаар өөрчилнө үү.
            </>,
          )}
        </Callout>
        <p className="mt-4 text-ink-muted">
          {tx(
            "Every prop, type and export is recorded in a snapshot that CI checks on each change, so an API change cannot ship unreviewed.",
            "Бүх prop, төрөл, экспортыг нэг snapshot-д бүртгэж, өөрчлөлт бүрийг CI шалгадаг. Тиймээс API-ийн өөрчлөлт хянагдахгүйгээр гарахгүй.",
          )}
        </p>
      </Section>
      <Section title="0.9 → 1.0">
        <p className="mb-4">
          {tx(
            "No mandatory renames are planned for 0.9 users. Keep onChange or onValueChange where both are supported. Pass one handler per action. Check TypeScript, SSR, keyboard focus and custom themes before upgrading.",
            "0.9 хувилбарын хэрэглэгчдэд заавал солих нэр одоогоор байхгүй. onChange болон onValueChange хоёуланг дэмждэг үед нэг үйлдэлд нэг callback ашиглаарай. Шилжихийн өмнө TypeScript, SSR, гарын фокус болон өөрийн загварыг шалгана.",
          )}
        </p>
        <CodeBlock
          code={`import { Select } from "sabled";

export function Country() {
  return (
    <Select
      native
      label="Country"
      options={[{ value: "MN", label: "Mongolia" }]}
      defaultValue="MN"
      onValueChange={(value) => console.log(value)}
    />
  );
}`}
        />
        <a
          className="text-accent-ink underline"
          href="https://github.com/Shinebayr2005/sabled/blob/main/packages/sabled/API.md"
        >
          {tx("All exports, types and CSS variables", "Бүх экспорт, төрөл болон CSS хувьсагч")}
        </a>
      </Section>
      <Section title={tx("Earlier 0.x names", "Өмнөх 0.x хувилбарын нэршлүүд")}>
        <p className="mb-4">
          {tx(
            "These legacy aliases were already removed before 0.9. Only apply a mapping to the listed components and supported sizes.",
            "Эдгээр хуучин нэрийг 0.9-өөс өмнө хассан. Зөвхөн хүснэгтэд заасан компонент болон дэмждэг хэмжээнд тохирох нэрийг солино.",
          )}
        </p>
        <Table
          head={[tx("Component", "Компонент"), tx("Old", "Хуучин"), tx("Current", "Одоогийн")]}
          rows={[
            [["Select"], "NativeSelect", "Select native"],
            ...BOOLEANS.map(([old, current, names]) => [names, old, current]),
            ...PROPS.map(([name, old, current]) => [[name], old, current]),
            ...VALUES.map(([name, prop, old, current]) => [
              [name],
              prop + " = " + old,
              prop + " = " + current,
            ]),
          ]}
        />
      </Section>
    </div>
  );
};

export default Versioning;
