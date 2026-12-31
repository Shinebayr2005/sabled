import { useState } from "react";
import { Input } from "sabled";
import { CodeBlock } from "../components/Code";
import { Preview } from "../components/Preview";
import { Section } from "../components/Section";
import { Link } from "../components/Link";
import { groups } from "../nav";
import { groupTitle, pageDescription, useLang, useTx } from "../i18n";
import Invite from "../blocks/Invite";
import inviteCode from "../blocks/Invite.tsx?raw";

const code = (text: string) => <code className="prose-code">{text}</code>;
const link =
  "text-accent-ink underline underline-offset-4 motion-safe:transition-opacity hover:opacity-80";

/** Every component by group, with a filter. */
const Catalog = () => {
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
  return (
    <>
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
            ? tx(`${count} components`, `${count} компонент`)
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
            <ul className="grid gap-2 sm:grid-cols-2">
              {group.pages.map((page) => (
                <li key={page.id} className="min-w-0">
                  <Link
                    href={page.path}
                    className="sb sb-press block h-full rounded-lg border border-line px-3 py-2 hover:border-line-strong hover:bg-sunken focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className="text-sm font-medium text-ink">{page.title}</span>
                    <span className="block truncate text-xs leading-relaxed text-ink-muted">
                      {pageDescription(lang, page.id, page.description)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
};

const Introduction = () => {
  const tx = useTx();
  return (
    <div>
      <Section title="Install">
        <CodeBlock code="npm install sabled" />
        <p className="text-ink-muted">
          {tx(
            <>
              Or {code("pnpm add sabled")}, {code("yarn add sabled")}. It needs React 18 or newer.
              Types are included.
            </>,
            <>
              Эсвэл {code("pnpm add sabled")}, {code("yarn add sabled")}. React 18 ба түүнээс шинэ
              хувилбар хэрэгтэй. TypeScript-ийн төрөл багтсан.
            </>,
          )}
        </p>
      </Section>

      <Section title="Use a component">
        <p className="text-ink-muted">
          {tx(
            "Import it and render it. There is no provider and no CSS file: each component brings its own styles, and only the ones you import reach your bundle.",
            "Импортлоод шууд ашиглана. Provider, CSS файл хэрэггүй: компонент бүр загвараа өөрөө авчирна, зөвхөн импортолсон нь л багцад орно.",
          )}
        </p>
        <Preview code={inviteCode} className="mx-auto max-w-sm">
          <Invite />
        </Preview>
        <p className="text-ink-muted">
          {tx(
            <>
              This works the same in Vite and in the Next.js App Router, server rendering included.
              If something looks wrong, see{" "}
              <Link className={link} href="/troubleshooting">
                Help
              </Link>
              .
            </>,
            <>
              Vite болон Next.js App Router дээр (server рендертэй нь) адилхан ажиллана. Буруу
              харагдвал{" "}
              <Link className={link} href="/troubleshooting">
                Тусламж
              </Link>{" "}
              хуудсыг үзнэ үү.
            </>,
          )}
        </p>
      </Section>

      <Section title="AI agents">
        <p className="text-ink-muted">
          {tx(
            "Teach Claude Code, Codex, Cursor and other agents the real API with one command in your project:",
            "Claude Code, Codex, Cursor болон бусад агентдаа бодит API-г төсөл дотроо нэг командаар заана:",
          )}
        </p>
        <CodeBlock code="npx sabled skill" />
        <p className="text-ink-muted">
          {tx(
            <>
              {code("npx sabled mcp")} starts a local MCP server with the same reference. Also
              available as{" "}
              <a className={link} href="/llms.txt">
                llms.txt
              </a>
              ,{" "}
              <a className={link} href="/llms-full.txt">
                llms-full.txt
              </a>
              ,{" "}
              <a className={link} href="/sabled-api.json">
                API JSON
              </a>{" "}
              and an{" "}
              <a className={link} href="/downloads/sabled.zip" download>
                offline ZIP
              </a>
              .
            </>,
            <>
              {code("npx sabled mcp")} ижил лавлахтай локал MCP сервер ажиллуулна. Мөн{" "}
              <a className={link} href="/llms.txt">
                llms.txt
              </a>
              ,{" "}
              <a className={link} href="/llms-full.txt">
                llms-full.txt
              </a>
              ,{" "}
              <a className={link} href="/sabled-api.json">
                API JSON
              </a>
              ,{" "}
              <a className={link} href="/downloads/sabled.zip" download>
                офлайн ZIP
              </a>{" "}
              хэлбэрээр бий.
            </>,
          )}
        </p>
      </Section>

      <Section title="Components">
        <Catalog />
      </Section>
    </div>
  );
};

export default Introduction;
