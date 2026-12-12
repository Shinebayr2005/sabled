import { useState } from "react";
import { Menu, Switch, type MenuEntry } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { Tx } from "../../Tx";

const items: MenuEntry[] = [
  { key: "home", label: "Dashboard", icon: I.home, href: "#" },
  {
    key: "inbox",
    label: "Inbox",
    icon: I.inbox,
    href: "#",
    end: <span className="text-xs font-semibold">12</span>,
  },
  {
    type: "group",
    key: "work",
    title: "Workspace",
    items: [
      { key: "reports", label: "Reports", icon: I.chart, href: "#" },
      {
        key: "projects",
        label: "Projects",
        icon: I.folder,
        children: [
          { key: "web", label: "Website", href: "#" },
          { key: "app", label: "Mobile app", href: "#" },
        ],
      },
    ],
  },
  { type: "divider" },
  { key: "settings", label: "Settings", icon: I.gear, href: "#" },
];

const MenuDocs = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [sel, setSel] = useState("web");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Навигаци тул холбоосуудтай nav (ARIA menu биш). Сонгогдсон зүйлийг агуулсан салаа
                нээлттэй эхэлнэ.
              </>
            }
          >
            Navigation, so it is a nav with links (not an ARIA menu). The branch holding the
            selected item starts open.
          </Tx>
        </p>
        <Example
          playground="Menu"
          code={`<Menu items={items} selectedKey={key} onSelectedKeyChange={setKey} collapsed={collapsed} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex flex-col gap-4">
                <Switch checked={collapsed} onValueChange={setCollapsed}>
                  Collapsed
                </Switch>
                <div className="w-64 rounded-xl border border-line p-2">
                  <Menu
                    items={items}
                    selectedKey={sel}
                    onSelectedKeyChange={setSel}
                    collapsed={collapsed}
                    {...previewProps}
                  />
                </div>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Menu" />
      </Section>
    </div>
  );
};

export default MenuDocs;
