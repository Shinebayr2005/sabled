import { useState } from "react";
import { AppShell, Button, Link } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const AppShellDocs = () => {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          The frame below is the real component inside a sized box (normally it fills the page). On
          narrow screens the sidebar opens over the content.
        </p>
        <Example
          className="w-full"
          code={`const [open, setOpen] = useState(false);

<AppShell
  header={<Header onMenu={() => setOpen((o) => !o)} />}
  sidebar={<Nav />}
  sidebarOpen={open}
  onSidebarOpenChange={setOpen}
>
  <Page />
</AppShell>`}
        >
          <div className="h-96 w-full overflow-auto rounded-lg border border-line [transform:translateZ(0)]">
            <AppShell
              mainAs="div"
              height="24rem"
              header={
                <div className="flex w-full items-center gap-2 px-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      window.innerWidth < 768 ? setOpen((o) => !o) : setCollapsed((c) => !c)
                    }
                  >
                    ☰
                  </Button>
                  <strong className="text-sm">Acme</strong>
                </div>
              }
              sidebar={
                <div className="flex flex-col gap-1 p-2 text-sm">
                  {["Dashboard", "Projects", "Team", "Settings"].map((n) => (
                    <Link
                      key={n}
                      href={`#${n}`}
                      color="foreground"
                      className="rounded-md px-2 py-1.5 hover:bg-sunken"
                    >
                      {collapsed ? n[0] : n}
                    </Link>
                  ))}
                </div>
              }
              sidebarCollapsed={collapsed}
              sidebarOpen={open}
              onSidebarOpenChange={setOpen}
            >
              <div className="flex flex-col gap-3 p-4 text-sm text-ink-muted">
                {Array.from({ length: 24 }, (_, i) => (
                  <p key={i} className="m-0">
                    Page content, row {i + 1}. Scroll: the header and sidebar stay put.
                  </p>
                ))}
              </div>
            </AppShell>
          </div>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="AppShell" />
      </Section>
    </div>
  );
};

export default AppShellDocs;
