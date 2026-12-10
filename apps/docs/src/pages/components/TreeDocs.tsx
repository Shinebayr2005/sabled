import { useState } from "react";
import { Tree } from "sabled";
import type { TreeNode } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const folder = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
    <path
      d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5v-7Z"
      stroke="currentColor"
      strokeWidth="1.3"
    />
  </svg>
);
const file = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
    <path
      d="M9 2H4.5A1.5 1.5 0 0 0 3 3.5v9A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V6L9 2Zm0 0v4h4"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

const files: TreeNode[] = [
  {
    key: "src",
    label: "src",
    icon: folder,
    children: [
      {
        key: "components",
        label: "components",
        icon: folder,
        children: [
          { key: "button", label: "Button.tsx", icon: file },
          { key: "card", label: "Card.tsx", icon: file },
          { key: "modal", label: "Modal.tsx", icon: file },
        ],
      },
      {
        key: "hooks",
        label: "hooks",
        icon: folder,
        children: [{ key: "use", label: "useTheme.ts", icon: file }],
      },
      { key: "app", label: "App.tsx", icon: file },
      { key: "main", label: "main.tsx", icon: file },
    ],
  },
  {
    key: "public",
    label: "public",
    icon: folder,
    children: [{ key: "logo", label: "logo.svg", icon: file }],
  },
  { key: "pkg", label: "package.json", icon: file },
  { key: "readme", label: "README.md", icon: file },
];

const permissions: TreeNode[] = [
  {
    key: "projects",
    label: "Projects",
    children: [
      { key: "projects.view", label: "View" },
      { key: "projects.edit", label: "Edit" },
      { key: "projects.delete", label: "Delete", disabled: true },
    ],
  },
  {
    key: "billing",
    label: "Billing",
    children: [
      { key: "billing.view", label: "View invoices" },
      { key: "billing.manage", label: "Manage payment methods" },
    ],
  },
  { key: "audit", label: "Audit log" },
];

const Explorer = () => {
  const [selected, setSelected] = useState<string[]>(["button"]);
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
      <Tree
        aria-label="Files"
        data={files}
        defaultExpandedKeys={["src", "components"]}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        className="w-full max-w-xs rounded-lg border border-line p-1"
      />
      <p className="text-sm text-ink-muted">
        Selected: <code>{selected.join(", ") || "nothing"}</code>
      </p>
    </div>
  );
};

const Permissions = () => {
  const [checked, setChecked] = useState<string[]>(["projects.view", "audit"]);
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
      <Tree
        aria-label="Permissions"
        data={permissions}
        checkable
        selectionMode="none"
        defaultExpandedKeys={["projects", "billing"]}
        checkedKeys={checked}
        onCheckedChange={setChecked}
        className="w-full max-w-xs"
      />
      <p className="text-sm text-ink-muted">
        Checked: <code>{checked.join(", ") || "nothing"}</code>
      </p>
    </div>
  );
};

const TreeDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Tree"
        component={Tree as never}
        include={["selectionMode", "checkable"]}
        fixedProps={{
          "aria-label": "Files",
          data: files,
          defaultExpandedKeys: ["src", "components"],
        }}
        fixedCode={[
          'aria-label="Files"',
          "data={files}",
          'defaultExpandedKeys={["src", "components"]}',
        ]}
        frame={(n) => <div className="w-full max-w-xs">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`const [selected, setSelected] = useState(["button"]);

<Tree
  aria-label="Files"
  data={files}
  defaultExpandedKeys={["src", "components"]}
  selectedKeys={selected}
  onSelectionChange={setSelected}
/>`}
      >
        <Explorer />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Зангилаа бүр <code>{"{ key, label, children?, icon?, disabled? }"}</code>. Сум товч
              шилжиж хавтас нээж, Home болон End төгсгөлүүд рүү үсэрч, Enter сонгож (
              <code>onAction</code> дуудна), үсэг бичихэд дараагийн таарах зангилаа руу үсэрнэ.
            </>
          }
        >
          Each node is <code>{"{ key, label, children?, icon?, disabled? }"}</code>. Arrow keys move
          and open folders, Home and End jump to the ends, Enter selects (and calls{" "}
          <code>onAction</code>), and typing a letter jumps to the next matching node.
        </Tx>
      </p>
    </Section>

    <Section title="Checkboxes">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>checkable</code>-тэй үед эцгийг чагтлахад доорх бүгд чагтлагдах ба зарим хүүхэд
              нь чагтлагдсан эцэг зураас харуулна. <code>checkedKeys</code> эцгүүдийг оролцуулан
              бүрэн чагтлагдсан бүх зангилааг жагсаана. Space focus-тэй зангилааг солино.
            </>
          }
        >
          With <code>checkable</code>, checking a parent checks everything under it, and a parent
          with some children checked shows a dash. <code>checkedKeys</code> lists every fully
          checked node, parents included. Space toggles the focused node.
        </Tx>
      </p>
      <Example
        code={`<Tree
  aria-label="Permissions"
  data={permissions}
  checkable
  selectionMode="none"
  checkedKeys={checked}
  onCheckedChange={setChecked}
/>`}
      >
        <Permissions />
      </Example>
    </Section>

    <Section title="Multiple selection">
      <Example
        code={`<Tree aria-label="Files" data={files} selectionMode="multiple" defaultExpandedKeys={["src"]} />`}
      >
        <Tree
          aria-label="Files to share"
          data={files}
          selectionMode="multiple"
          defaultExpandedKeys={["src"]}
          defaultSelectedKeys={["app", "main"]}
          className="w-full max-w-xs"
        />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          <Tx
            mn={
              <>
                WAI-ARIA tree загварыг дагана: нэг Tab зогсоол, сум товчоор шилжих, зангилаа бүрийн
                түвшин, байрлал, нээлттэй, сонгогдсон эсвэл чагтлагдсан төлөв зарлагдана.
              </>
            }
          >
            Follows the WAI-ARIA tree pattern: one Tab stop, arrow-key navigation, and each node's
            level, position and expanded, selected or checked state are announced.
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                Модонд <code>aria-label</code> эсвэл <code>aria-labelledby</code>-аар нэр өг.
              </>
            }
          >
            Give the tree a name with <code>aria-label</code> or <code>aria-labelledby</code>.
          </Tx>
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="Tree" />
    </Section>
  </div>
);

export default TreeDocs;
