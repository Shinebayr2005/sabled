import { useState } from "react";
import { Avatar, Burger, Menu, Sidebar } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { Tx } from "../../Tx";

const SidebarDocs = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>Desktop дээр дүрсний мөр болж хумигдана; утсан дээр нуугдаж drawer болж нээгдэнэ.</>
            }
          >
            On desktop it collapses to an icon rail; on phones it is hidden and opens as a drawer.
          </Tx>
        </p>
        <Example
          playground="Sidebar"
          className="w-full p-0"
          code={`<Sidebar header={<Logo />} footer={<User />} collapsed={c} onCollapsedChange={setC}>\n  <Menu items={items} collapsed={c} />\n</Sidebar>`}
        >
          {(previewProps) => (
            <>
              <div className="flex h-96 w-full overflow-hidden rounded-xl border border-line">
                <Sidebar
                  className="demo-sidebar"
                  collapsed={collapsed}
                  onCollapsedChange={setCollapsed}
                  mobileOpen={mobile}
                  onMobileOpenChange={setMobile}
                  header={
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        A
                      </span>
                      {!collapsed && "Acme"}
                    </div>
                  }
                  footer={
                    <div className="flex items-center gap-2">
                      <Avatar size="sm" name="Ana Bat" />
                      {!collapsed && <span className="text-sm">Ana Bat</span>}
                    </div>
                  }
                  {...previewProps}
                >
                  <Menu
                    collapsed={collapsed}
                    defaultSelectedKey="home"
                    items={[
                      { key: "home", label: "Dashboard", icon: I.home, href: "#" },
                      { key: "inbox", label: "Inbox", icon: I.inbox, href: "#" },
                      { key: "reports", label: "Reports", icon: I.chart, href: "#" },
                      { key: "settings", label: "Settings", icon: I.gear, href: "#" },
                    ]}
                  />
                </Sidebar>
                <div className="flex-1 bg-surface p-4">
                  <Burger
                    open={mobile}
                    onOpenChange={setMobile}
                    className="demo-sidebar-toggle md:hidden"
                  />
                  <p className="text-sm text-ink-muted">Page content</p>
                </div>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Sidebar" />
      </Section>
    </div>
  );
};

export default SidebarDocs;
