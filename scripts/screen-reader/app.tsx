import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  AccordionItem,
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  DragHandle,
  Drawer,
  Dropdown,
  Form,
  Input,
  Modal,
  Pagination,
  Radio,
  RadioGroup,
  Select,
  Slider,
  SortableList,
  Switch,
  Tab,
  Table,
  Tabs,
  Tooltip,
  message,
  notification,
} from "sabled";

// The twenty components of research/screen-reader-log.md, one at a time
// (?c=select), each after a "Start" button that run.mjs tabs away from.
const options = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
];

const Email = () => {
  const [value, setValue] = useState("");
  const [left, setLeft] = useState(false);
  return (
    <Input
      label="Email"
      value={value}
      onValueChange={setValue}
      onBlur={() => setLeft(true)}
      invalid={left && !value.includes("@")}
      errorMessage="Enter an email address"
    />
  );
};

const Panel = ({ as: Surface }: { as: typeof Modal | typeof Drawer }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <Surface open={open} onClose={() => setOpen(false)} title="Settings">
        <Button>First action</Button>
      </Surface>
    </>
  );
};

const Sortable = () => {
  const [items, setItems] = useState(["Design", "Build", "Ship"]);
  return (
    <SortableList items={items} getKey={(t) => t} onReorder={setItems}>
      {(t, { handleProps }) => (
        <div>
          <DragHandle {...handleProps} /> {t}
        </div>
      )}
    </SortableList>
  );
};

const cases: Record<string, ReactNode> = {
  button: <Button>Save</Button>,
  input: <Email />,
  select: <Select label="Team size" options={options} />,
  combobox: <Combobox label="Size" options={options} />,
  checkbox: <Checkbox label="Accept terms" />,
  radio: (
    <RadioGroup label="Plan" defaultValue="free">
      <Radio value="free">Free</Radio>
      <Radio value="pro">Pro</Radio>
      <Radio value="team">Team</Radio>
    </RadioGroup>
  ),
  switch: <Switch>Notifications</Switch>,
  slider: <Slider aria-label="Volume" defaultValue={40} />,
  tabs: (
    <Tabs aria-label="Account">
      <Tab id="profile" title="Profile">
        Profile text
      </Tab>
      <Tab id="billing" title="Billing">
        Billing text
      </Tab>
      <Tab id="team" title="Team">
        Team text
      </Tab>
    </Tabs>
  ),
  accordion: (
    <Accordion>
      <AccordionItem id="shipping" title="Shipping">
        Two days
      </AccordionItem>
      <AccordionItem id="returns" title="Returns">
        Thirty days
      </AccordionItem>
    </Accordion>
  ),
  modal: <Panel as={Modal} />,
  drawer: <Panel as={Drawer} />,
  dropdown: (
    <Dropdown
      items={[
        { key: "edit", label: "Edit" },
        { key: "copy", label: "Copy" },
        { key: "delete", label: "Delete" },
      ]}
    >
      <Button>Actions</Button>
    </Dropdown>
  ),
  tooltip: (
    <Tooltip content="Saves your draft">
      <Button>Save</Button>
    </Tooltip>
  ),
  message: (
    <>
      <Button onClick={() => message.success("Changes saved")}>Save</Button>
      <Button onClick={() => message.error("No connection")}>Send</Button>
      <Button onClick={() => notification.open({ title: "Report ready", description: "12 pages" })}>
        Export
      </Button>
      <Button onClick={() => notification.error({ title: "Upload failed" })}>Upload</Button>
    </>
  ),
  "date-picker": <DatePicker label="Due date" defaultValue={new Date(2026, 2, 12)} />,
  table: (
    <Table
      aria-label="Members"
      selectionMode="multiple"
      rowKey="id"
      columns={[
        { key: "name", title: "Name", sortable: true },
        { key: "role", title: "Role" },
      ]}
      data={[
        { id: "1", name: "Ada", role: "Editor" },
        { id: "2", name: "Bob", role: "Viewer" },
      ]}
    />
  ),
  pagination: <Pagination total={5} defaultPage={1} />,
  form: (
    <Form>
      <Input name="company" label="Company" required />
      <Button type="submit">Send</Button>
    </Form>
  ),
  "sortable-list": <Sortable />,
};

const id = new URLSearchParams(location.search).get("c") ?? "";
createRoot(document.getElementById("root")!).render(
  <main style={{ padding: 24, maxWidth: 480 }}>
    <button id="start">Start</button>
    {cases[id]}
    <button>End</button>
  </main>,
);
