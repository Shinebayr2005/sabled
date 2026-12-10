import { useState } from "react";
import { Button, Dropdown, message } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SortMenu = () => {
  const [sort, setSort] = useState(["newest"]);
  return (
    <Dropdown
      selectionMode="single"
      selectedKeys={sort}
      onSelectionChange={setSort}
      items={[
        { key: "newest", label: "Newest first" },
        { key: "oldest", label: "Oldest first" },
        { key: "name", label: "Name" },
      ]}
    >
      <Button variant="outlined">Sort: {sort[0]}</Button>
    </Dropdown>
  );
};

const Columns = () => {
  const [cols, setCols] = useState(["name", "email", "role"]);
  return (
    <Dropdown
      selectionMode="multiple"
      selectedKeys={cols}
      onSelectionChange={setCols}
      items={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" },
        { key: "last-seen", label: "Last seen" },
      ]}
    >
      <Button variant="outlined">Columns ({cols.length})</Button>
    </Dropdown>
  );
};

const DropdownDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Dropdown"
        component={Dropdown as never}
        include={["placement", "selectionMode", "disabled"]}
        fixedProps={{
          items: [
            { key: "new", label: "New file", shortcut: "⌘N" },
            { key: "copy", label: "Copy link", shortcut: "⌘C" },
            { type: "divider" },
            { key: "delete", label: "Delete file", color: "danger" },
          ],
          children: <Button>File</Button>,
        }}
        fixedCode={["items={items}"]}
        childrenCode="<Button>File</Button>"
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Dropdown
  onAction={(key) => message.info(\`Chose \${key}\`)}
  items={[
    { key: "new", label: "New file", shortcut: "⌘N" },
    { key: "copy", label: "Copy link", shortcut: "⌘C" },
    { key: "edit", label: "Edit file", shortcut: "⌘E" },
    { type: "divider" },
    { key: "delete", label: "Delete file", color: "danger" },
  ]}
>
  <Button>Actions</Button>
</Dropdown>`}
      >
        <Dropdown
          onAction={(key) => message.info(`Chose ${key}`)}
          items={[
            { key: "new", label: "New file", shortcut: "⌘N" },
            { key: "copy", label: "Copy link", shortcut: "⌘C" },
            { key: "edit", label: "Edit file", shortcut: "⌘E" },
            { type: "divider" },
            { key: "delete", label: "Delete file", color: "danger" },
          ]}
        >
          <Button>Actions</Button>
        </Dropdown>
      </Example>
      <Callout title="Keyboard">
        <Tx
          mn={
            <>
              Нээгч дээр Enter, Space эсвэл ↓ цэсийг нээж эхний зүйлд focus хийнэ; ↑ сүүлийнхэд
              focus хийнэ. Сум шилжүүлж, үсэг бичихэд тэр үсгээр эхэлсэн зүйл рүү үсэрч, Escape хааж
              focus-ийг нээгч рүү буцаана.
            </>
          }
        >
          Enter, Space or ↓ on the trigger opens the menu and focuses the first item; ↑ focuses the
          last. Arrows move, typing a letter jumps to the item that starts with it, Escape closes
          and returns focus to the trigger.
        </Tx>
      </Callout>
    </Section>

    <Section title="Icons, descriptions and sections">
      <Example
        code={`<Dropdown
  items={[
    {
      type: "section",
      key: "actions",
      title: "Actions",
      items: [
        { key: "new", label: "New file", description: "Create a new file", icon: <FileIcon /> },
        { key: "share", label: "Share", description: "Copy a link to this file", icon: <LinkIcon /> },
      ],
    },
    {
      type: "section",
      key: "danger",
      title: "Danger zone",
      items: [
        { key: "delete", label: "Delete", description: "This can't be undone", color: "danger", icon: <TrashIcon /> },
      ],
    },
  ]}
>
  <Button variant="flat">Open menu</Button>
</Dropdown>`}
      >
        <Dropdown
          items={[
            {
              type: "section",
              key: "actions",
              title: "Actions",
              items: [
                {
                  key: "new",
                  label: "New file",
                  description: "Create a new file",
                  icon: (
                    <Icon d="M9 2H4.5A1.5 1.5 0 0 0 3 3.5v9A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V6L9 2ZM9 2v4h4" />
                  ),
                },
                {
                  key: "share",
                  label: "Share",
                  description: "Copy a link to this file",
                  icon: (
                    <Icon d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1" />
                  ),
                },
              ],
            },
            {
              type: "section",
              key: "danger",
              title: "Danger zone",
              items: [
                {
                  key: "delete",
                  label: "Delete",
                  description: "This can't be undone",
                  color: "danger",
                  icon: <Icon d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />,
                },
              ],
            },
          ]}
        >
          <Button variant="flat">Open menu</Button>
        </Dropdown>
      </Example>
    </Section>

    <Section title="Single selection">
      <Example
        code={`const [sort, setSort] = useState(["newest"]);

<Dropdown
  selectionMode="single"
  selectedKeys={sort}
  onSelectionChange={setSort}
  items={[
    { key: "newest", label: "Newest first" },
    { key: "oldest", label: "Oldest first" },
    { key: "name", label: "Name" },
  ]}
>
  <Button variant="outlined">Sort: {sort[0]}</Button>
</Dropdown>`}
      >
        <SortMenu />
      </Example>
    </Section>

    <Section title="Multiple selection">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code className="prose-code">selectionMode="multiple"</code>-тэй үед хэд хэдэн зүйл
              чагтлахын тулд цэс нээлттэй үлдэнэ.
            </>
          }
        >
          With <code className="prose-code">selectionMode="multiple"</code> the menu stays open so
          you can tick several items.
        </Tx>
      </p>
      <Example
        code={`const [cols, setCols] = useState(["name", "email", "role"]);

<Dropdown
  selectionMode="multiple"
  selectedKeys={cols}
  onSelectionChange={setCols}
  items={[
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "last-seen", label: "Last seen" },
  ]}
>
  <Button variant="outlined">Columns ({cols.length})</Button>
</Dropdown>`}
      >
        <Columns />
      </Example>
    </Section>

    <Section title="Disabled items">
      <Example
        code={`<Dropdown
  items={[
    { key: "edit", label: "Edit" },
    { key: "archive", label: "Archive", disabled: true },
    { key: "delete", label: "Delete", color: "danger" },
  ]}
>
  <Button>Manage</Button>
</Dropdown>`}
      >
        <Dropdown
          items={[
            { key: "edit", label: "Edit" },
            { key: "archive", label: "Archive", disabled: true },
            { key: "delete", label: "Delete", color: "danger" },
          ]}
        >
          <Button>Manage</Button>
        </Dropdown>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Dropdown" />
      <PropTable
        props={[
          {
            name: "key",
            type: "string",
            description: "Unique key, passed to onAction.",
            required: true,
          },
          { name: "label", type: "ReactNode", description: "The item's text.", required: true },
          { name: "description", type: "ReactNode", description: "Smaller text under the label." },
          { name: "icon", type: "ReactNode", description: "Shown before the label." },
          {
            name: "shortcut",
            type: "string",
            description: "Shortcut hint at the end (display only).",
          },
          {
            name: "color",
            type: '"default" | "danger"',
            description: "danger for destructive actions.",
          },
          { name: "disabled", type: "boolean", description: "Shown but can't be chosen." },
          {
            name: "textValue",
            type: "string",
            description: "Text for type-to-find when label isn't a string.",
          },
        ]}
      />
    </Section>
  </div>
);

export default DropdownDocs;
