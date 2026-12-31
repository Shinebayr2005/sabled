import { CodeBlock } from "../components/Code";
import { Section, SubSection } from "../components/Section";
import { useTx } from "../i18n";
import { REPO } from "../nav";

function Problem({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-semibold text-ink">{q}</h3>
      <div className="space-y-2 text-ink-muted">{children}</div>
    </div>
  );
}

type Row = [string, string, string];

function MapTable({ rows, from }: { rows: Row[]; from: string }) {
  const tx = useTx();
  return (
    <div
      className="my-4 overflow-x-auto rounded-xl border border-line focus-visible:outline-2 focus-visible:outline-accent"
      role="region"
      aria-label={`${from} → sabled`}
      tabIndex={0}
    >
      <table className="w-full text-left text-sm">
        <thead className="bg-sunken text-ink">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">
              {from}
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              sabled
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              {tx("Note", "Тайлбар")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b, note]) => (
            <tr key={a} className="border-t border-line align-top">
              <td className="px-3 py-2">
                <code className="prose-code">{a}</code>
              </td>
              <td className="px-3 py-2">
                <code className="prose-code">{b}</code>
              </td>
              <td className="px-3 py-2 text-ink-muted">{note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Troubleshooting() {
  const tx = useTx();
  const antd: Row[] = [
    [
      "<Modal open onCancel onOk>",
      "<Modal open onClose footer>",
      tx("Put the OK button in footer.", "OK товчийг footer-т тавина."),
    ],
    [
      "Modal.confirm({ onOk })",
      "await confirm({ onConfirm })",
      tx("Returns a Promise<boolean>.", "Promise<boolean> буцаана."),
    ],
    ["message.success()", "message.success()", tx("Same call.", "Ижил дуудлага.")],
    ["notification.open()", "notification.open()", tx("Same call.", "Ижил дуудлага.")],
    [
      "<Select options onChange>",
      "<Select options onValueChange>",
      tx("onChange also works.", "onChange ч ажиллана."),
    ],
    [
      "<Input onChange>",
      "<Input onValueChange>",
      tx("Receives the string, not the event.", "Event биш, утгыг шууд авна."),
    ],
    [
      "<Table columns dataSource rowKey>",
      "<Table columns data rowKey>",
      tx("render(row, index): the row comes first.", "render(row, index): эхний аргумент нь мөр."),
    ],
    [
      "<Drawer open onClose width>",
      "<Drawer open onClose size>",
      tx("size is sm, md, lg, xl or full.", "size: sm, md, lg, xl, full."),
    ],
    [
      "<Tabs items activeKey>",
      "<Tabs selectedKey><Tab id title>",
      tx("Tabs take Tab children.", "Tab хүүхэд элементүүдтэй."),
    ],
    [
      "<DatePicker value={dayjs()}>",
      "<DatePicker value={new Date()}>",
      tx("Plain Date, no dayjs.", "Энгийн Date, dayjs шаардлагагүй."),
    ],
    [
      '<Button type="primary" danger>',
      '<Button color="primary"> / color="danger"',
      tx("color and variant replace type.", "type-ийн оронд color, variant."),
    ],
    [
      "<ConfigProvider theme>",
      "setTheme({ preset, mode })",
      tx("No provider to wrap.", "Provider-оор боох шаардлагагүй."),
    ],
  ];
  const mui: Row[] = [
    [
      '<Button variant="contained">',
      '<Button variant="solid">',
      tx("outlined stays outlined; text is ghost.", "outlined хэвээр, text нь ghost."),
    ],
    [
      "<TextField label helperText error>",
      "<Input label description invalid errorMessage>",
      tx("The error text goes in errorMessage.", "Алдааны текст errorMessage-д."),
    ],
    [
      "<Dialog open onClose>",
      "<Modal open onClose title footer>",
      tx("Title and actions are props.", "Гарчиг, товчнууд нь prop."),
    ],
    ["<Snackbar>", "message.info()", tx("Call it from any handler.", "Ямар ч handler-ээс дуудна.")],
    [
      "<Autocomplete>",
      "<Combobox> / <Select searchable>",
      tx("Select searchable for fixed options.", "Тогтмол сонголтод Select searchable."),
    ],
    [
      "<CircularProgress>",
      "<Spinner> / <CircularProgress>",
      tx(
        "Spinner for loading, CircularProgress for a value.",
        "Ачаалалд Spinner, утгад CircularProgress.",
      ),
    ],
    [
      "sx / styled()",
      "className, classNames, styles",
      tx("Style each slot through classNames.", "Хэсэг бүрийг classNames-аар."),
    ],
    [
      "<ThemeProvider theme>",
      "setTheme({ ... })",
      tx("Themes are CSS variables.", "Theme нь CSS хувьсагч."),
    ],
  ];
  const mantine: Row[] = [
    ["<Modal opened onClose>", "<Modal open onClose>", tx("open, not opened.", "opened биш open.")],
    [
      "<TextInput onChange>",
      "<Input onValueChange>",
      tx("Receives the string.", "Утгыг шууд авна."),
    ],
    [
      "<Select data onChange>",
      "<Select options onValueChange>",
      tx("Options are { value, label }.", "Сонголт нь { value, label }."),
    ],
    [
      "<Switch checked onChange>",
      "<Switch checked onValueChange>",
      tx("Receives a boolean.", "Boolean авна."),
    ],
    [
      "notifications.show()",
      "notification.open()",
      tx("No provider to mount.", "Provider суулгах шаардлагагүй."),
    ],
    [
      "useDisclosure()",
      "useDisclosure()",
      tx("Same idea, from sabled.", "Ижил санаа, sabled-ээс."),
    ],
    [
      "<MantineProvider>",
      "setTheme({ ... })",
      tx("Call once at startup.", "Эхлэхэд нэг удаа дуудна."),
    ],
  ];
  return (
    <div>
      <Section title="Styles">
        <Problem
          q={tx(
            "My page's CSS changes how a component looks",
            "Хуудасны CSS компонентын харагдах байдлыг өөрчилж байна",
          )}
        >
          <p>
            {tx(
              "sabled styles sit in cascade layers. CSS outside any layer, such as Bootstrap or antd's reset.css, outranks every layer whatever its specificity. Load that CSS into a layer named first:",
              "sabled-ийн загвар cascade layer дотор байна. Bootstrap, antd reset.css зэрэг layer-гүй CSS нь specificity-ээс үл хамааран бүх layer-ээс давна. Тэр CSS-ийг эхэнд нэрлэсэн layer-т ачаална:",
            )}
          </p>
          <CodeBlock
            code={`@layer legacy, theme, base, components, utilities;
@import "bootstrap/dist/css/bootstrap.css" layer(legacy);`}
          />
        </Problem>
        <Problem
          q={tx(
            "Components render without styles under a Content Security Policy",
            "Content Security Policy дор компонент загваргүй харагдана",
          )}
        >
          <p>
            {tx(
              'The injected style sheets need a nonce. Add <meta property="csp-nonce" nonce="…"> (Vite writes it when you set html.cspNonce), or import sabled/styles.css once and the components inject nothing.',
              'Автоматаар нэмдэг style sheet-д nonce хэрэгтэй. <meta property="csp-nonce" nonce="…"> нэмнэ (Vite-д html.cspNonce тохируулахад бичигдэнэ), эсвэл sabled/styles.css-ийг нэг удаа импортлоход компонентууд юу ч нэмэхгүй.',
            )}
          </p>
        </Problem>
        <Problem q={tx("The CSS loads twice in Next.js", "Next.js-д CSS хоёр удаа ачаалагдана")}>
          <p>
            {tx(
              "The App Router already loads each component's styles. Remove an old import of sabled/styles.css from your layout.",
              "App Router компонент бүрийн загварыг өөрөө ачаална. Layout дахь хуучин sabled/styles.css импортыг хасна.",
            )}
          </p>
        </Problem>
        <Problem q={tx("My className has no effect", "Миний className нөлөөлөхгүй байна")}>
          <p>
            {tx(
              'className styles the outer element. Inner parts take classNames, keyed by slot: classNames={{ trigger: "…" }}. The slot names are listed in each component\'s props table.',
              'className нь гадна элементэд үйлчилнэ. Дотоод хэсгүүд classNames-аар, slot-оор нь: classNames={{ trigger: "…" }}. Slot-ын нэрс компонент бүрийн props хүснэгтэд бий.',
            )}
          </p>
          <p>
            {tx(
              "A Tailwind utility of yours replaces sabled's class for the same property: rounded-full takes the place of the default rounded-md. A class sabled does not know, such as a custom p-gutter, or CSS outside Tailwind still follows the usual cascade; use the prop there, or mark the utility important: p-gutter!.",
              "Таны Tailwind utility ижил property-ийн sabled-ийн классын оронд орно: rounded-full нь анхдагч rounded-md-г солино. sabled танихгүй класс (жишээ нь өөрийн p-gutter) болон Tailwind-аас гадуурх CSS ердийн cascade-аар шийдэгдэнэ; тэнд prop-ийг ашиглах эсвэл utility-г important болгоно: p-gutter!.",
            )}
          </p>
        </Problem>
      </Section>
      <Section title="Behaviour">
        <Problem q={tx("Dark mode does not switch", "Бараан горим солигдохгүй байна")}>
          <p>
            {tx(
              'Call setTheme({ mode: "dark" }), or set data-theme="dark" on the root element when you use a downloaded theme file. Use ThemeToggle for a ready-made switch.',
              'setTheme({ mode: "dark" }) дуудна, эсвэл татаж авсан theme файл ашиглаж байгаа бол root элементэд data-theme="dark" тавина. Бэлэн товчлуурт ThemeToggle ашиглана.',
            )}
          </p>
        </Problem>
        <Problem
          q={tx(
            "onChange gives me an event, I wanted the value",
            "onChange event өгч байна, надад утга хэрэгтэй",
          )}
        >
          <p>
            {tx(
              "Use onValueChange: it receives the value itself (a string, number, boolean or Date). onChange keeps the native event where the element has one.",
              "onValueChange ашиглана: утгыг шууд (string, number, boolean, Date) өгнө. onChange нь элементийн өөрийн event-ийг хадгална.",
            )}
          </p>
        </Problem>
        <Problem
          q={tx(
            "A controlled input does not change when I type",
            "Удирдлагатай input бичихэд өөрчлөгдөхгүй байна",
          )}
        >
          <p>
            {tx(
              "Passing value makes the component controlled: update your state in onValueChange. To let it keep its own state, pass defaultValue instead.",
              "value дамжуулбал компонент таны state-ээр удирдагдана: onValueChange дотор state-ээ шинэчилнэ. Өөрөө state-ээ хадгалуулах бол defaultValue дамжуулна.",
            )}
          </p>
        </Problem>
        <Problem
          q={tx("Animations are missing on one computer", "Нэг компьютер дээр хөдөлгөөн алга")}
        >
          <p>
            {tx(
              "That system asks for reduced motion, and sabled respects it: panels and dialogs appear without movement. This is intended.",
              "Тэр систем хөдөлгөөн багасгахыг хүссэн тул sabled дагаж, самбар, цонхыг хөдөлгөөнгүй харуулна. Энэ нь зориуд хийсэн.",
            )}
          </p>
        </Problem>
        <Problem q={tx("Dates are off by one day", "Огноо нэг өдрөөр зөрж байна")}>
          <p>
            {tx(
              "Pickers return a local Date at midnight. toISOString() converts it to UTC, which can move it to the day before. Send the date as text instead:",
              "Picker нь орон нутгийн шөнө дундын Date буцаана. toISOString() үүнийг UTC болгож өмнөх өдөр рүү шилжүүлж болно. Огноог текстээр илгээнэ:",
            )}
          </p>
          <CodeBlock
            code={`const day = (d: Date) =>
  \`\${d.getFullYear()}-\${String(d.getMonth() + 1).padStart(2, "0")}-\${String(d.getDate()).padStart(2, "0")}\`;`}
          />
        </Problem>
      </Section>
      <Section title="Good habits">
        <ul className="list-disc space-y-2 pl-5 text-ink-muted">
          {[
            tx(
              "Give every field a label, and every icon-only button an aria-label.",
              "Талбар бүрд label, зөвхөн дүрстэй товч бүрд aria-label өгнө.",
            ),
            tx(
              "Say what is wrong in errorMessage with invalid set, instead of disabling the submit button.",
              "Илгээх товчийг идэвхгүй болгохын оронд invalid тавьж, юу буруу байгааг errorMessage-д бичнэ.",
            ),
            tx(
              "Set loading on a button while its request runs, so it cannot be sent twice.",
              "Хүсэлт явж байх үед товчид loading тавьж давхар илгээхээс сэргийлнэ.",
            ),
            tx(
              "Use message for a short result, notification for something to act on later, Alert for a state that stays, and confirm() before deleting.",
              "Богино үр дүнд message, дараа хариу үйлдэл хийх зүйлд notification, хуудсан дээр үлдэх төлөвт Alert, устгахын өмнө confirm() ашиглана.",
            ),
            tx(
              "Page or virtualize long lists (DataTable, Table virtual, VirtualList), and keep columns and options outside the component or in useMemo.",
              "Урт жагсаалтыг хуудаслах эсвэл virtual болгоно (DataTable, Table virtual, VirtualList). columns, options-ийг компонентын гадна эсвэл useMemo-д байлгана.",
            ),
            tx(
              "Change the look through setTheme, so every component follows at once.",
              "Харагдацыг setTheme-ээр өөрчилбөл бүх компонент нэг дор дагана.",
            ),
          ].map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </Section>
      <Section title="Moving from another library">
        <p className="mb-6 text-ink-muted">
          {tx(
            "Move one screen at a time; both libraries can stay on the page meanwhile. TypeScript points at every prop with a new name.",
            "Нэг дэлгэцээр шилжинэ; энэ хооронд хоёр сан нэг хуудсанд зэрэг байж болно. Нэр нь өөр prop бүрийг TypeScript заана.",
          )}
        </p>
        <SubSection title="From Ant Design">
          <MapTable from="antd" rows={antd} />
          <CodeBlock
            code={`// antd
<Modal open={open} title="Delete?" onOk={remove} onCancel={close} />

// sabled
<Modal
  open={open}
  title="Delete?"
  onClose={close}
  footer={<Button color="danger" onClick={remove}>Delete</Button>}
/>

// or, from an event handler
if (await confirm({ title: "Delete?", type: "danger" })) remove();`}
          />
        </SubSection>
        <SubSection title="From MUI">
          <MapTable from="MUI" rows={mui} />
        </SubSection>
        <SubSection title="From Mantine">
          <MapTable from="Mantine" rows={mantine} />
        </SubSection>
      </Section>
      <Section title="Report a bug">
        <p className="text-ink-muted">
          {tx("Open an issue on ", "Асуудлаа ")}
          <a
            className="text-accent-ink underline underline-offset-4"
            href={`${REPO}/issues`}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          {tx(" with the output of:", "-д бичиж, доорх командын гаралтыг хавсаргана:")}
        </p>
        <CodeBlock code="npx sabled info --json" />
      </Section>
    </div>
  );
}
