import { useState } from "react";
import { AppShell, Burger, Menu } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { Tx } from "../../Tx";

const AppShellDocs = () => {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Доорх хүрээ нь хэмжээтэй хайрцаг доторх жинхэнэ компонент (ердөө бол бүх хуудсыг
                дүүргэнэ). Нарийн дэлгэц дээр sidebar агуулгын дээгүүр нээгдэнэ.
              </>
            }
          >
            The frame below is the real component inside a sized box (normally it fills the page).
            On narrow screens the sidebar opens over the content.
          </Tx>
        </p>
        <Example
          playground="AppShell"
          className="w-full"
          code={`const [open, setOpen] = useState(false);

<AppShell
  header={<Burger open={open} onOpenChange={setOpen} />}
  sidebar={<Menu items={items} collapsed={collapsed} />}
  sidebarCollapsed={collapsed}
  sidebarOpen={open}
  onSidebarOpenChange={setOpen}
>
  <Page />
</AppShell>`}
        >
          {(previewProps) => (
            <>
              <div className="h-96 w-full overflow-auto rounded-lg border border-line [transform:translateZ(0)]">
                <AppShell
                  mainAs="div"
                  height="24rem"
                  header={
                    <div className="flex w-full items-center gap-2 px-3">
                      <Burger
                        size="sm"
                        aria-label="Toggle navigation"
                        open={open}
                        onOpenChange={() =>
                          window.innerWidth < 768 ? setOpen((o) => !o) : setCollapsed((c) => !c)
                        }
                      />
                      <strong className="text-sm">Acme</strong>
                    </div>
                  }
                  sidebar={
                    <div className="p-1">
                      <Menu
                        collapsed={collapsed && !open}
                        defaultSelectedKey="home"
                        onSelectedKeyChange={() => setOpen(false)}
                        items={[
                          { key: "home", label: "Dashboard", icon: I.home, href: "#" },
                          { key: "projects", label: "Projects", icon: I.folder, href: "#" },
                          { key: "reports", label: "Reports", icon: I.chart, href: "#" },
                          { key: "settings", label: "Settings", icon: I.gear, href: "#" },
                        ]}
                      />
                    </div>
                  }
                  sidebarCollapsed={collapsed}
                  sidebarOpen={open}
                  onSidebarOpenChange={setOpen}
                  {...previewProps}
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
            </>
          )}
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="AppShell" />
      </Section>
    </div>
  );
};

export default AppShellDocs;
