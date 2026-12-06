import { useState } from "react";
import { Button, Input, Select, confirm, message } from "sabled";
import { Example, Section } from "../components/DocComponents";
import { Link } from "../components/Link";
import { groups } from "../nav";

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

/** A small, real form: the claims below are things you can try here. */
const InviteDemo = () => {
  const [email, setEmail] = useState("ada@example.com");
  const [role, setRole] = useState<string>("editor");

  const invite = async () => {
    const ok = await confirm({
      title: "Send invitation?",
      content: `${email} will join as ${role}.`,
      confirmText: "Send",
    });
    if (!ok) return;
    await message.promise(new Promise((r) => setTimeout(r, 900)), {
      loading: "Sending…",
      success: `Invitation sent to ${email}`,
      error: "Could not send the invitation",
    });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Input
        label="Email"
        type="email"
        value={email}
        onValueChange={setEmail}
        clearable
        isInvalid={!email.includes("@")}
        errorMessage="Enter an email address"
      />
      <Select label="Role" options={roles} value={role} onChange={(v) => setRole(String(v))} />
      <div>
        <Button color="primary" onClick={invite} isDisabled={!email.includes("@")}>
          Send invitation
        </Button>
      </div>
    </div>
  );
};

const principles = [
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

const Introduction = () => (
  <div>
    <Section title="Try it">
      <p className="leading-relaxed text-ink-muted">
        A real form built with Input, Select and Button. Sending asks with{" "}
        <code className="prose-code">confirm()</code> and reports with{" "}
        <code className="prose-code">message.promise()</code>.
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
      <div className="flex flex-col gap-8">
        {groups.slice(1).map((group) => (
          <div key={group.title}>
            <h3 className="mb-3 text-sm font-medium text-ink-faint">{group.title}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {group.pages.map((page) => (
                <li key={page.id}>
                  <Link
                    href={page.path}
                    className="block h-full rounded-xl border border-line px-4 py-3 transition-colors hover:border-line-strong hover:bg-sunken focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span className="font-medium text-ink">{page.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
                      {page.description}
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

export default Introduction;
