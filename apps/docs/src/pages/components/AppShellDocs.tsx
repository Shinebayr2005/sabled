import { useState } from "react";
import { AppShell, Burger, Menu } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { useTx } from "../../i18n";

const AppShellDocs = () => {
  const tx = useTx();
  const [selected, setSelected] = useState("home");
  const items = [
    { key: "home", label: tx("Home", "Эхлэл"), icon: I.home },
    { key: "projects", label: tx("Projects", "Төсөл"), icon: I.folder },
    { key: "reports", label: tx("Reports", "Тайлан"), icon: I.chart },
    { key: "inbox", label: tx("Inbox", "Захиа"), icon: I.inbox },
    { key: "archive", label: tx("Archive", "Архив"), icon: I.folder },
    { key: "settings", label: tx("Settings", "Тохиргоо"), icon: I.gear },
  ];
  const navigation = { items, selectedKey: selected, onSelectedKeyChange: setSelected };
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          {tx(
            "On phones, mobileNav shows four destinations and groups the rest under More. Omit it to keep the drawer.",
            "Утсан дээр mobileNav эхний дөрвөн холбоосыг доор харуулж, үлдсэнийг Бусад цэсэнд нэгтгэнэ. Энэ тохиргоог өгөөгүй үед хажуугийн цэс хэвээр ажиллана.",
          )}
        </p>
        <Example
          playground="AppShell"
          className="w-full"
          code={`const items = ["Home", "Projects", "Reports", "Inbox", "Archive", "Settings"].map(label => ({key: label.toLowerCase(), label}));
const [selectedKey, onSelectedKeyChange] = useState("home");
const navigation = { items, selectedKey, onSelectedKeyChange };
<AppShell sidebar={<Menu {...navigation} />} mobileNav={{...navigation, moreLabel: "More"}}>
  {selectedKey}
</AppShell>`}
        >
          {(previewProps) => (
            <>
              <div className="h-96 w-full overflow-auto rounded-lg border border-line [transform:translateZ(0)]">
                <AppShell
                  sidebarWidth="min(13rem, 60%)"
                  mainAs="div"
                  height="24rem"
                  header={
                    <div className="flex w-full items-center gap-2 px-3">
                      <Burger
                        className="shell-demo-toggle"
                        size="sm"
                        aria-label="Toggle navigation"
                        open={collapsed}
                        onOpenChange={setCollapsed}
                      />
                      <strong className="text-sm">Acme</strong>
                    </div>
                  }
                  sidebar={
                    <div className="p-1">
                      <Menu {...navigation} collapsed={collapsed} />
                    </div>
                  }
                  sidebarCollapsed={collapsed}
                  mobileNav={{ ...navigation, moreLabel: tx("More", "Бусад") }}
                  {...previewProps}
                >
                  <div className="flex flex-col gap-3 p-4 text-sm text-ink-muted">
                    <strong>{items.find((item) => item.key === selected)?.label}</strong>
                    {Array.from({ length: 12 }, (_, i) => (
                      <p key={i} className="m-0">
                        {tx("Activity", "Үйл ажиллагаа")} {i + 1}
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
