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
            "A free skill that teaches your coding agent the real Sabled API: an offline reference of every prop, TSX examples, interaction recipes and a lookup script. It uses the open Agent Skills format (a folder with SKILL.md), so the same skill works in Claude Code, Codex, OpenCode, Cursor and other agents. Pick one way to install it.",
            "Таны AI агентад Sabled-ийн бодит API-г заадаг үнэгүй skill: бүх props-ийн offline лавлах, TSX жишээ, хэрэглэгчийн үйлдлийн заавар, хайлтын script. Нээлттэй Agent Skills хэлбэртэй (SKILL.md бүхий хавтас) тул Claude Code, Codex, OpenCode, Cursor болон бусад агент дээр адилхан ажиллана. Доорх аргуудаас нэгийг сонгоно уу.",
          )}
        </p>
        <h3 className="mt-6 mb-2 font-semibold">
          {tx("With npm (recommended)", "npm-ээр (санал болгох)")}
        </h3>
        <p>
          {tx(
            "Run in the consuming app. Claude Code uses .claude/skills. Codex, Cursor, OpenCode, Copilot, Gemini CLI, Windsurf and Devin share .agents/skills. To target one tool, use --agent codex for both install and doctor.",
            "Ашиглах төслөө нээгээд ажиллуулна. Claude Code нь .claude/skills, Codex, Cursor, OpenCode, Copilot, Gemini CLI, Windsurf, Devin нь .agents/skills замыг ашиглана. Зөвхөн Codex сонгох бол суулгах болон шалгах команддаа --agent codex нэмнэ.",
          )}
        </p>
        <CodeBlock
          code={`npx sabled skill --dry-run
npx sabled skill
npx sabled skill doctor --json`}
          language="bash"
        />
        <p>
          {tx(
            "Review existing files before using --force. Modified and older untracked installations are backed up before replacement. Doctor checks files and versions, not agent login.",
            "Өмнөх хувилбар эсвэл өөрчлөгдсөн файлыг шалгасны дараа --force нэмбэл хуучин хавтсыг нөөцлөөд шинэчилнэ. Doctor нь файл, хувилбарыг шалгана.",
          )}
        </p>
        <CodeBlock
          code={`npx sabled info --json
npx sabled api DataTable --json
npx sabled search "${tx("order approval", "захиалга батлах")}" --json`}
          language="bash"
        />
        <h3 className="mt-6 mb-2 font-semibold">{tx("Local MCP server", "Локал MCP сервер")}</h3>
        <p>
          {tx(
            "From your app directory, configure a stdio client to launch the command below with Sabled 0.9.15+. The server only reads local metadata and API references.",
            "Sabled 0.9.15 ба түүнээс хойших хувилбарт stdio клиентээ төслийн хавтсаас дараах командыг ажиллуулахаар тохируулна. Сервер зөвхөн локал төслийн мэдээлэл болон API лавлахыг уншина.",
          )}
        </p>
        <CodeBlock code="npx --no-install sabled mcp" language="bash" />
        <p>
          {tx(
            "Use sabled_info, sabled_search and sabled_api before writing JSX. Use sabled_check_props for declared names and TypeScript for values.",
            "JSX бичихийн өмнө sabled_info, sabled_search, sabled_api ашиглана. Prop нэрийг sabled_check_props, утгын төрлийг TypeScript-ээр шалгана.",
          )}
        </p>
        <h3 className="mt-6 mb-2 font-semibold">{tx("With the skills CLI", "skills CLI-аар")}</h3>
        <p>
          {tx(
            "The open skills CLI asks which agents you use (Cursor, Gemini CLI and 40+ more) and copies the skill to each one's folder.",
            "Нээлттэй skills CLI аль агентуудыг (Cursor, Gemini CLI болон бусад 40 гаруй) ашигладгийг асуугаад skill-ийг тус бүрийн хавтас руу хуулна.",
          )}
        </p>
        <CodeBlock code="npx skills add Shinebayr2005/sabled" language="bash" />
        <h3 className="mt-6 mb-2 font-semibold">
          {tx("Claude Code plugin", "Claude Code plugin")}
        </h3>
        <p>
          {tx(
            "Inside Claude Code, add the marketplace once and install the plugin. Updates arrive with /plugin marketplace update skill.",
            "Claude Code дотор marketplace-ийг нэг удаа нэмээд plugin-ийг суулгана. Шинэчлэлийг /plugin marketplace update skill-ээр авна.",
          )}
        </p>
        <CodeBlock
          code={"/plugin marketplace add Shinebayr2005/sabled\n/plugin install sabled@skill"}
          language="bash"
        />
        <h3 className="mt-6 mb-2 font-semibold">
          {tx("Manual or offline", "Гараар эсвэл интернэтгүй")}
        </h3>
        <p>
          {tx(
            "Download the ZIP and extract the sabled folder into your project: .claude/skills/ for Claude Code, .agents/skills/ for Codex and OpenCode. OpenCode also reads .claude/skills/.",
            "ZIP-ийг татаад sabled хавтсыг төсөлдөө задална: Claude Code-д .claude/skills/, Codex болон OpenCode-д .agents/skills/. OpenCode .claude/skills/-ийг ч уншина.",
          )}
        </p>
        <div className="flex flex-wrap items-center gap-4 my-4">
          <a
            className="sb sb-press inline-flex items-center rounded-lg bg-ink px-4 py-2 text-canvas hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            href="/downloads/sabled.zip"
            download
          >
            {tx("Download skill (.zip)", "Skill татах (.zip)")}
          </a>
          <a
            className="text-accent-ink underline hover:opacity-80 transition-opacity motion-reduce:transition-none"
            href="/downloads/sabled.zip.sha256"
            download
          >
            SHA-256
          </a>
        </div>
        <p>
          {tx(
            "Start a new agent session and try a prompt. Codex can call it with $sabled, Claude Code with /sabled (/sabled:sabled when installed as a plugin). Automatic activation depends on the agent.",
            "Агентын шинэ сесс нээгээд хүсэлт туршаарай. Codex-д $sabled, Claude Code-д /sabled (plugin-оор суулгасан бол /sabled:sabled) гэж дуудна. Автоматаар сонгох эсэх нь агентаас хамаарна.",
          )}
        </p>
        <CodeBlock
          code={tx(
            "Use the sabled skill to build a searchable city selector with keyboard support.",
            "sabled skill ашиглан гараар удирдах боломжтой, хайлттай хот сонгох талбар хий.",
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
            "Import components directly. Next.js App Router loads their styles before hydration. Remove any previous sabled/styles.css import from your layout to avoid duplicate CSS.",
            "Компонентоо шууд импортлоорой. Next.js App Router нь JavaScript ажиллахаас өмнө загварыг ачаална. Өмнө нь layout файлдаа sabled/styles.css импортолсон бол CSS давхардахаас сэргийлж тэр мөрийг хасаарай.",
          )}
        </p>
        <CodeBlock
          code={`// app/page.tsx
import { Button } from "sabled";

export default function Page() {
  return <Button color="primary">Save</Button>;
}`}
        />
      </Section>

      <Section title="Global CSS from other libraries">
        <p className="text-ink-muted mb-4">
          {tx(
            "sabled adds no global reset, so your page keeps its own look. Its styles sit in cascade layers so your Tailwind classes override them; for a property a prop sets, such as radius, use the prop. CSS outside any layer, such as Bootstrap or antd's reset.css, outranks every layer, so put it in a layer of its own, named first:",
            "sabled глобал reset нэмдэггүй тул таны хуудасны харагдах байдал хэвээр үлдэнэ. Түүний style-ууд cascade layer дотор байдаг тул таны Tailwind класс тэднийг дарна; radius шиг prop тохируулдаг property-д prop-ийг ашиглана. Bootstrap эсвэл antd-ийн reset.css шиг layer-гүй CSS бүх layer-ээс давуу тул түүнийг өөрийн layer-т хийж, хамгийн эхэнд нэрлээрэй:",
          )}
        </p>
        <CodeBlock
          code={`/* app.css, before anything else */
@layer legacy, theme, base, components, utilities;
@import "antd/dist/reset.css" layer(legacy);
@import "bootstrap/dist/css/bootstrap-reboot.css" layer(legacy);`}
        />
      </Section>

      <Section title="Content Security Policy">
        <p className="text-ink-muted mb-4">
          {tx(
            "sabled works under a strict CSP with no 'unsafe-inline'. Its injected style sheets take the nonce of a <meta property=\"csp-nonce\"> tag, which Vite writes when you set html.cspNonce. Without a nonce, import sabled/styles.css once; the components then inject nothing.",
            "sabled нь 'unsafe-inline'-гүй хатуу CSP дор ажиллана. Автоматаар нэмдэг style sheet нь <meta property=\"csp-nonce\"> tag-ийн nonce-ийг авна. Vite-д html.cspNonce тохируулахад тэр tag бичигдэнэ. Nonce ашиглахгүй бол sabled/styles.css-ийг нэг удаа импортлоход компонентууд юу ч нэмэхгүй.",
          )}
        </p>
        <CodeBlock
          code={`<!-- index.html, with style-src 'self' 'nonce-RANDOM' -->
<meta property="csp-nonce" nonce="RANDOM" />`}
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
