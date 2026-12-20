import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

type Row = [string, string, string];

function MapTable({ rows, from }: { rows: Row[]; from: string }) {
  const tx = useTx();
  return (
    <div className="my-4 overflow-x-auto rounded-xl border border-line">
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

export default function Migration() {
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
      <p>
        {tx(
          "Move one screen at a time: sabled styles live in CSS layers, so they sit next to another library's components without fighting them. Install sabled, replace components on one route, then remove the old library when nothing imports it.",
          "Нэг дэлгэцээр шилжинэ: sabled-ийн загвар CSS layer дотор байдаг тул өөр сангийн компоненттой зэрэг ажиллахад зөрчилдөхгүй. sabled-ийг суулгаад нэг route-ийн компонентыг солиод, хуучин санг хэн ч импортлохоо больсон үед устгана.",
        )}
      </p>
      <Callout title={tx("Keep both while you move", "Шилжих үед хоёуланг нь үлдээх")} tone="tip">
        {tx(
          "If the old library ships a global reset, load it in a lower layer so sabled stays correct. See Installation → Global CSS from other libraries.",
          "Хуучин сан глобал reset ашигладаг бол түүнийг доод layer-т ачаалбал sabled зөв харагдана. Installation → Бусад сангийн глобал CSS хэсгийг үзнэ үү.",
        )}
      </Callout>
      <Section title="From Ant Design">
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
      </Section>
      <Section title="From MUI">
        <MapTable from="MUI" rows={mui} />
      </Section>
      <Section title="From Mantine">
        <MapTable from="Mantine" rows={mantine} />
      </Section>
      <Section title="Check the result">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          <li>
            {tx(
              "Look up any prop with npx sabled api Modal --json, or install the AI skill so your agent knows the real API.",
              "Prop бүрийг npx sabled api Modal --json-оор харна, эсвэл AI skill суулгаад агентдаа бодит API-г заана.",
            )}
          </li>
          <li>
            {tx(
              "Type errors point at every renamed prop: sabled ships full TypeScript types.",
              "Нэр өөрчлөгдсөн prop бүрийг TypeScript алдаа заана: sabled бүрэн төрөлтэй.",
            )}
          </li>
          <li>
            {tx(
              "Test keyboard use on the moved screen. Each component page lists its keys.",
              "Шилжүүлсэн дэлгэцээ гарнаас шалгана. Компонент бүрийн хуудсанд товчлуурууд нь бий.",
            )}
          </li>
        </ul>
      </Section>
    </div>
  );
}
