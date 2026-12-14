import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

const code = (text: string) => <code className="prose-code">{text}</code>;

const Installation = () => {
  const tx = useTx();
  return (
    <div>
      <Section title="Requirements">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          <li>{tx("React 18.0.0 or higher", "React 18.0.0 эсвэл түүнээс дээш")}</li>
          <li>{tx("React DOM 18.0.0 or higher", "React DOM 18.0.0 эсвэл түүнээс дээш")}</li>
        </ul>
      </Section>

      <Section title="Install via npm">
        <CodeBlock code="npm install sabled" language="bash" />
      </Section>

      <Section title="Sabled AI skill">
        <p>
          {tx(
            "Download the free skill for Codex. It includes the component reference, TSX examples and interaction recipes. No account is required.",
            "Codex-д зориулсан үнэгүй skill татаж аваарай. Компонентын лавлах, TSX жишээ, хэрэглэгчийн үйлдлийг шалгах заавартай. Бүртгэл шаардахгүй.",
          )}
        </p>
        <div className="flex flex-wrap items-center gap-4 my-4">
          <a
            className="sb sb-press inline-flex items-center rounded-lg bg-ink px-4 py-2 text-canvas hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            href="/downloads/sabled-ui.zip"
            download
          >
            {tx("Download skill (.zip)", "Skill татах (.zip)")}
          </a>
          <a
            className="text-accent-ink underline hover:opacity-80 transition-opacity motion-reduce:transition-none"
            href="/downloads/sabled-ui.zip.sha256"
            download
          >
            SHA-256
          </a>
        </div>
        <p>
          {tx(
            "Extract the sabled-ui folder into .agents/skills/ in your project. Start a new Codex session and try this prompt.",
            "Архивын sabled-ui хавтсыг төслийн .agents/skills/ дотор задална. Codex-ийн шинэ сесс нээгээд дараах хүсэлтийг туршаарай.",
          )}
        </p>
        <CodeBlock
          code={tx(
            "$sabled-ui Build a searchable city selector with keyboard support.",
            "$sabled-ui Гараар удирдах боломжтой, хайлттай хот сонгох талбар хий.",
          )}
        />
      </Section>

      <Section title="Install via yarn">
        <CodeBlock code="yarn add sabled" language="bash" />
      </Section>

      <Section title="Install via pnpm">
        <CodeBlock code="pnpm add sabled" language="bash" />
      </Section>

      <Section title="Vite">
        <p>
          {tx(
            "Use the React TypeScript template. Place the example below in src/App.tsx.",
            "React TypeScript загвараар эхлээд доорх жишээг src/App.tsx дотор оруулна.",
          )}
        </p>
        <CodeBlock
          code={
            "npm create vite@latest my-app -- --template react-ts\ncd my-app\nnpm install sabled\nnpm run dev"
          }
        />
      </Section>
      <Section title="Usage">
        <p className="text-ink-muted mb-4">
          {tx(
            "Import a component and use it. No provider, no setup.",
            "Компонентоо импортлоод шууд ашиглаарай. Provider тохируулах шаардлагагүй.",
          )}
        </p>
        <CodeBlock
          code={`import { Button, Input, Card, confirm, message } from "sabled";

export default function App() {
  const remove = async () => {
    if (await confirm({ title: "Delete this project?", type: "danger" })) {
      message.success("Project deleted");
    }
  };

  return (
    <Card title="Project">
      <Input label="Name" placeholder="My project" />
      <Button color="danger" onClick={remove}>
        Delete
      </Button>
    </Card>
  );
}`}
        />
      </Section>

      <Section title="No CSS Import Needed">
        <Callout
          tone="tip"
          title={tx("Styles come with the components", "CSS тусад нь оруулах шаардлагагүй")}
        >
          {tx(
            "Each component adds its own stylesheet the first time it is used, so there is no CSS file to import and no Tailwind setup in your app. Unused components add nothing.",
            "Компонентыг анх ашиглахад загвар нь автоматаар ачаалагдана. Tailwind тохируулах шаардлагагүй. Ашиглаагүй компонентын CSS багцад орохгүй.",
          )}
        </Callout>
      </Section>

      <Section title="Server rendering (Next.js)">
        <p className="text-ink-muted mb-4">
          {tx(
            <>
              Components work in the App Router as they are (every module is marked{" "}
              {code('"use client"')}). Styles are injected in the browser, so the server HTML
              arrives unstyled for a moment. To put the styles in the server HTML, import the static
              stylesheet once in your root layout; sabled then skips its runtime injection.
            </>,
            <>
              Компонентууд App Router дээр шууд ажиллана (модуль бүр {code('"use client"')} гэж
              тэмдэглэгдсэн). Хөтөч загварыг ачаалж амжаагүй үед серверээс ирсэн хуудас хэсэг зуур
              загваргүй харагдаж болно. Үүнээс сэргийлэхийн тулд үндсэн layout файлдаа доорх CSS-ийг
              нэг удаа импортлоорой. Sabled UI загварыг давхар ачаалахгүй.
            </>,
          )}
        </p>
        <CodeBlock
          code={`// app/layout.tsx
import "sabled/styles.css";`}
        />
      </Section>

      <Section title="TypeScript Support">
        <p className="text-ink-muted mb-4">
          {tx(
            "sabled is written in TypeScript and ships its types, so you get IntelliSense and type checking with no extra package.",
            "TypeScript-ийн төрлийн тодорхойлолтууд багцад багтсан тул IntelliSense ашиглах, өгөгдлийн төрлийг шалгахад нэмэлт сан суулгах шаардлагагүй.",
          )}
        </p>
        <CodeBlock
          code={`import { Button, type ButtonProps, type ButtonVariant } from "sabled";

const variant: ButtonVariant = "solid";

function MyButton(props: Partial<ButtonProps>) {
  return <Button variant={variant} {...props} />;
}`}
        />
      </Section>

      <Section title="Tailwind CSS Integration">
        <p className="text-ink-muted mb-4">
          {tx(
            <>
              sabled works next to your own Tailwind setup. Add classes with {code("className")}, or
              style inner parts with {code("classNames")}.
            </>,
            <>
              sabled таны Tailwind тохиргоотой зэрэгцэн ажиллана. {code("className")}-ээр класс
              нэмж, {code("classNames")}-ээр дотоод хэсэг бүрийн загварыг өөрчилнө.
            </>,
          )}
        </p>
        <CodeBlock
          code={`<Button color="primary" className="shadow-xl hover:shadow-2xl">
  Custom styled
</Button>

<Input label="Email" classNames={{ label: "uppercase tracking-wide" }} />`}
        />
      </Section>
    </div>
  );
};

export default Installation;
