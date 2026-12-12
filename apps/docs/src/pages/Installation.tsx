import { version } from "sabled/package.json";
import { Callout, CodeBlock, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

const code = (text: string) => <code className="prose-code">{text}</code>;

const Installation = () => {
  const tx = useTx();
  return (
    <div>
      <Section title="Local preview">
        <p>
          {tx(
            "Build in the repository root and copy the archive to your app. Registry commands install stable.",
            "Төслийн үндсэн хавтсанд багц үүсгээд архивыг апп руугаа хуулна. npm сангаас суулгах команд нь нийтлэгдсэн хувилбарыг суулгана.",
          )}
        </p>
        <CodeBlock
          language="bash"
          code={`npm run build\nnpm pack -w sabled\n# In your app\nnpm i ./sabled-${version}.tgz`}
        />
      </Section>
      <Section title="Requirements">
        <ul className="list-disc list-inside space-y-2 text-ink-muted">
          <li>{tx("React 18.0.0 or higher", "React 18.0.0 эсвэл түүнээс дээш")}</li>
          <li>{tx("React DOM 18.0.0 or higher", "React DOM 18.0.0 эсвэл түүнээс дээш")}</li>
        </ul>
      </Section>

      <Section title="Install via npm">
        <CodeBlock code="npm install sabled" language="bash" />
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
            "Компонентоо import хийгээд шууд ашиглана. Provider ч, тохиргоо ч хэрэггүй.",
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
          title={tx("Styles come with the components", "Стиль компоненттойгоо хамт ирнэ")}
        >
          {tx(
            "Each component adds its own stylesheet the first time it is used, so there is no CSS file to import and no Tailwind setup in your app. Unused components add nothing.",
            "Компонент бүр анх ашиглагдахдаа өөрийн стилийг нэмдэг. Тиймээс CSS файл import хийх, апп дээрээ Tailwind тохируулах шаардлагагүй. Ашиглаагүй компонент юу ч нэмэхгүй.",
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
              тэмдэглэгдсэн). Стиль browser дээр нэмэгддэг тул server-ийн HTML хэсэг хугацаанд
              стильгүй харагдана. Стилийг server HTML-д оруулахын тулд root layout-доо статик
              стилийг нэг удаа import хийнэ. Тэгвэл sabled ажиллах үедээ стиль нэмэхээ алгасна.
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
            "sabled TypeScript-ээр бичигдсэн бөгөөд төрлөө хамт түгээдэг. Нэмэлт багцгүйгээр IntelliSense, төрлийн шалгалт ажиллана.",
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
              нэмж, {code("classNames")}-ээр дотоод хэсгүүдийг стильдэнэ.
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
