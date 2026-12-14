import { useState } from "react";
import { Button, Input, Select, confirm, message } from "sabled";
import { Example, Section } from "../components/DocComponents";
import { Link } from "../components/Link";
import { groups } from "../nav";
import { groupTitle, pageDescription, useLang, useTx } from "../i18n";

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

/** A small, real form: the claims below are things you can try here. */
const InviteDemo = () => {
  const tx = useTx();
  const [email, setEmail] = useState("ada@example.com");
  const [role, setRole] = useState<string>("editor");

  const invite = async () => {
    const ok = await confirm({
      title: tx("Send invitation?", "Урилга илгээх үү?"),
      content: tx(`${email} will join as ${role}.`, `${email} ${role} эрхтэйгээр нэгдэнэ.`),
      confirmText: tx("Send", "Илгээх"),
      cancelText: tx("Cancel", "Болих"),
    });
    if (!ok) return;
    await message.promise(new Promise((r) => setTimeout(r, 900)), {
      loading: tx("Sending…", "Илгээж байна…"),
      success: tx(`Invitation sent to ${email}`, `${email} руу урилга илгээлээ`),
      error: tx("Could not send the invitation", "Урилга илгээж чадсангүй"),
    });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Input
        label={tx("Email", "Имэйл")}
        type="email"
        value={email}
        onValueChange={setEmail}
        clearable
        invalid={!email.includes("@")}
        errorMessage={tx("Enter an email address", "Имэйл хаяг оруулна уу")}
      />
      <Select
        label={tx("Role", "Эрх")}
        options={roles}
        value={role}
        onChange={(v) => setRole(String(v))}
      />
      <div>
        <Button color="primary" onClick={invite} disabled={!email.includes("@")}>
          {tx("Send invitation", "Урилга илгээх")}
        </Button>
      </div>
    </div>
  );
};

const principlesEn = [
  {
    title: "Nothing to set up",
    body: (
      <>
        No provider, no theme wrapper, no CSS file. Each component brings its own styles the first
        time it renders, and your page's own styles still win.
      </>
    ),
  },
  {
    title: "Feedback is one function call",
    body: (
      <>
        <code className="prose-code">await confirm()</code> and{" "}
        <code className="prose-code">message.success()</code> work from any event handler, with no
        state or JSX to manage.
      </>
    ),
  },
  {
    title: "You ship what you import",
    body: (
      <>
        Every component is its own module with its own stylesheet.{" "}
        <code className="prose-code">{"import { Button }"}</code> costs about 5 kB (brotli), styles
        included.
      </>
    ),
  },
  {
    title: "Accessible by default",
    body: (
      <>
        Keyboard support, focus management and screen reader names are built in, and every component
        is checked with axe in light and dark mode on each change.
      </>
    ),
  },
  {
    title: "Typed, and themeable at runtime",
    body: (
      <>
        Written in TypeScript. Colors, radius and dark mode are CSS variables you can change with{" "}
        <code className="prose-code">setTheme()</code> or a single class.
      </>
    ),
  },
];

const principlesMn = [
  {
    title: "Тохиргоо хэрэггүй",
    body: (
      <>
        Provider тохируулах, CSS файл тусад нь оруулах шаардлагагүй. Компонент бүр загвараа өөрөө
        ачаална. Та хуудасныхаа CSS-ээр загварыг нь өөрчилж болно.
      </>
    ),
  },
  {
    title: "Баталгаажуулах цонх, мэдэгдэл",
    body: (
      <>
        <code className="prose-code">await confirm()</code> болон{" "}
        <code className="prose-code">message.success()</code> функцийг товч дарахад шууд дуудаж
        болно. Цонх нээлттэй эсэхийг тусад нь хадгалах шаардлагагүй.
      </>
    ),
  },
  {
    title: "Ашигласан компонент л багцад орно",
    body: (
      <>
        Компонент бүр загвартайгаа тусдаа модуль болдог.{" "}
        <code className="prose-code">{"import { Button }"}</code> стилийг оруулаад ойролцоогоор 5 kB
        (brotli).
      </>
    ),
  },
  {
    title: "Анхнаасаа хүртээмжтэй",
    body: (
      <>
        Гарын удирдлага, focus, screen reader-ийн нэр бүгд суурилагдсан. Өөрчлөлт бүр дээр компонент
        бүрийг цайвар, бараан горимд axe-ээр шалгадаг.
      </>
    ),
  },
  {
    title: "TypeScript, ажиллаж байхад theme солих",
    body: (
      <>
        TypeScript-ээр бичигдсэн. Өнгө, радиус, бараан горим нь CSS хувьсагч тул{" "}
        <code className="prose-code">setTheme()</code> эсвэл ганц классаар солино.
      </>
    ),
  },
];

const Introduction = () => {
  const lang = useLang();
  const tx = useTx();
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = groups
    .slice(1)
    .map((group) => ({
      ...group,
      pages: group.pages.filter((page) => {
        const text = [
          group.title,
          groupTitle(lang, group.title),
          page.title,
          page.id,
          page.description,
          pageDescription(lang, page.id, page.description),
        ]
          .join(" ")
          .toLowerCase();
        return words.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.pages.length);
  const count = results.reduce((n, group) => n + group.pages.length, 0);
  const principles = lang === "mn" ? principlesMn : principlesEn;
  return (
    <div>
      <Section title="Try it">
        <p className="leading-relaxed text-ink-muted">
          {tx(
            <>
              A real form built with Input, Select and Button. Sending asks with{" "}
              <code className="prose-code">confirm()</code> and reports with{" "}
              <code className="prose-code">message.promise()</code>.
            </>,
            <>
              Input, Select, Button-оор хийсэн жинхэнэ форм. Илгээхдээ{" "}
              <code className="prose-code">confirm()</code>-оор асууж,{" "}
              <code className="prose-code">message.promise()</code>-оор үр дүнг мэдэгдэнэ.
            </>,
          )}
        </p>
        <Example
          code={`import { Button, Input, Select, confirm, message } from "sabled";

async function invite() {
  const ok = await confirm({
    title: "Send invitation?",
    content: \`\${email} will join as \${role}.\`,
    confirmText: "Send",
  });
  if (!ok) return;
  await message.promise(sendInvite(email, role), {
    loading: "Sending…",
    success: \`Invitation sent to \${email}\`,
    error: "Could not send the invitation",
  });
}

<Input label="Email" type="email" value={email} onValueChange={setEmail} clearable />
<Select label="Role" options={roles} value={role} onChange={setRole} />
<Button color="primary" onClick={invite}>Send invitation</Button>`}
        >
          <InviteDemo />
        </Example>
      </Section>

      <p className="flex flex-wrap gap-4 text-accent-ink underline underline-offset-4">
        <a href="/sabled-api.json">API JSON</a>
        <a href="/llms.txt">{tx("AI quick reference", "AI товч лавлах")}</a>
        <a href="/llms-full.txt">
          {tx("Component props and examples", "Компонентын props болон жишээ")}
        </a>
      </p>
      <Section title="Keyboard navigation">
        <ul className="list-disc space-y-2 pl-5 text-ink-muted">
          <li>
            {tx(
              "Use Tab and Shift+Tab to move between controls. Keep the focus outline visible.",
              "Tab болон Shift+Tab товчоор удирдлагуудын хооронд шилжинэ. Фокусын хүрээг харагдахаар үлдээнэ.",
            )}
          </li>
          <li>
            {tx(
              "Use arrow keys within tabs and menus. Press Escape to close a dialog and return to the trigger.",
              "Цэс болон таб дотор сумтай товч ашиглана. Escape дарж цонхыг хаагаад нээсэн товч руу буцна.",
            )}
          </li>
          <li>
            {tx(
              "Give icon-only buttons an aria-label and tables a caption or accessible name.",
              "Зөвхөн дүрстэй товчид aria-label, хүснэгтэд гарчиг эсвэл хүртээмжтэй нэр өгнө.",
            )}
          </li>
        </ul>
      </Section>
      <Section title="Principles">
        <dl className="divide-y divide-line border-y border-line">
          {principles.map((p) => (
            <div key={p.title} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
              <dt className="font-medium text-ink">{p.title}</dt>
              <dd className="leading-relaxed text-ink-muted">{p.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Components">
        <div className="mb-6">
          <Input
            type="search"
            label={tx("Find a React component", "React компонент хайх")}
            placeholder={tx(
              "Try date picker, table or chart",
              "Огноо, хүснэгт, график гэж хайгаарай",
            )}
            value={query}
            onValueChange={setQuery}
            clearable
          />
          <p className="mt-2 text-sm text-ink-muted" role="status">
            {count
              ? tx(`${count} component guides`, `${count} компонентын заавар`)
              : tx(
                  "No matches. Try another word or clear the search.",
                  "Олдсонгүй. Өөр үгээр хайх эсвэл хайлтаа цэвэрлээрэй.",
                )}
          </p>
        </div>
        <div className="flex flex-col gap-8">
          {results.map((group) => (
            <div key={group.title}>
              <h3 className="mb-3 text-sm font-medium text-ink-faint">
                {groupTitle(lang, group.title)}
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.pages.map((page) => (
                  <li key={page.id}>
                    <Link
                      href={page.path}
                      className="sb sb-press block h-full rounded-xl border border-line px-4 py-3 hover:border-line-strong hover:bg-sunken focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <span className="font-medium text-ink">{page.title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                        {pageDescription(lang, page.id, page.description)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

export default Introduction;
