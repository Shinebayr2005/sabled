import type { ReactNode } from "react";
import {
  Accordion,
  AccordionItem,
  Alert,
  Banner,
  BarList,
  Blockquote,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  CheckboxCard,
  Chip,
  Code,
  Combobox,
  Descriptions,
  Dropzone,
  Editable,
  Empty,
  Fieldset,
  FileButton,
  Heading,
  Input,
  Kanban,
  Link,
  List,
  ListItem,
  Meter,
  Modal,
  NavLink,
  Progress,
  Radio,
  RadioCard,
  RadioGroup,
  Result,
  SegmentedControl,
  Select,
  Slider,
  StatCard,
  Statistic,
  Stepper,
  Steps,
  Switch,
  Tab,
  Table,
  Tabs,
  TagsInput,
  Text,
  Textarea,
  Timeline,
  Transfer,
  Tree,
  confirm,
  message,
} from "sabled";

// one word with nowhere to break, and an ordinary long sentence
const word = "Улаанбаатархотынтээврийнгазрынзахирал".repeat(4);
const sentence = "урт өгүүлбэр ".repeat(12);
const long = `${word} ${sentence}`;
const options = [
  { value: "a", label: long },
  { value: "b", label: word },
];

const BOXES: Record<string, ReactNode> = {
  Accordion: (
    <Accordion defaultExpandedKeys={["a"]}>
      <AccordionItem id="a" title={long}>
        {long}
      </AccordionItem>
    </Accordion>
  ),
  Alert: <Alert title={long}>{long}</Alert>,
  Banner: <Banner>{long}</Banner>,
  BarList: <BarList data={[{ name: long, value: 5 }]} />,
  Blockquote: <Blockquote cite={long}>{long}</Blockquote>,
  Breadcrumbs: <Breadcrumbs items={[{ label: word, href: "#a" }, { label: word }]} />,
  Button: <Button>{sentence}</Button>,
  Card: <Card>{long}</Card>,
  Checkbox: <Checkbox description={long}>{long}</Checkbox>,
  CheckboxCard: <CheckboxCard value="a" title={long} description={long} />,
  Chip: <Chip>{long}</Chip>,
  Code: <Code>{long}</Code>,
  Combobox: <Combobox label={long} description={long} options={options} defaultValue="a" />,
  Descriptions: <Descriptions items={[{ label: word, children: long }]} />,
  Dropzone: <Dropzone onDrop={() => {}}>{long}</Dropzone>,
  Editable: <Editable defaultValue={long} />,
  Empty: <Empty title={long} description={long} />,
  Fieldset: (
    <Fieldset legend={long} description={long}>
      a
    </Fieldset>
  ),
  FileButton: (
    <FileButton onChange={() => {}}>
      {(p) => <Button onClick={p.open}>{sentence}</Button>}
    </FileButton>
  ),
  Heading: <Heading>{long}</Heading>,
  Input: <Input label={long} description={long} errorMessage={long} invalid defaultValue={long} />,
  Kanban: (
    <Kanban
      columns={[{ key: "a", title: long }]}
      cards={[{ id: "1", column: "a", title: long }]}
      onMove={() => {}}
    />
  ),
  Link: <Link href="#a">{long}</Link>,
  List: (
    <List>
      <ListItem>{long}</ListItem>
    </List>
  ),
  Meter: <Meter label={long} value={40} />,
  NavLink: <NavLink label={long} description={long} />,
  Progress: <Progress label={word} showValueLabel value={40} />,
  Radio: (
    <RadioGroup label={long} description={long}>
      <Radio value="a" description={long}>
        {long}
      </Radio>
    </RadioGroup>
  ),
  RadioCard: (
    <RadioGroup label="r">
      <RadioCard value="a" title={long} description={long} />
    </RadioGroup>
  ),
  Result: <Result title={long} description={long} />,
  SegmentedControl: <SegmentedControl aria-label="s" options={options} />,
  Select: <Select label={long} description={long} options={options} defaultValue="a" />,
  "Select, multiple": (
    <Select label="s" options={options} multiple searchable defaultValue={["a", "b"]} />
  ),
  Slider: <Slider label={long} defaultValue={50} />,
  StatCard: <StatCard label={long} value={word} delta={4} deltaLabel={long} footer={long} />,
  Statistic: <Statistic label={long} value={word} trend={4} trendLabel={long} />,
  Stepper: <Stepper steps={[{ title: long, description: long, content: long }]} />,
  Steps: <Steps items={[{ title: long, description: long }, { title: word }]} />,
  Switch: <Switch description={long}>{long}</Switch>,
  Table: (
    <Table
      aria-label="t"
      columns={[
        { key: "a", title: word },
        { key: "b", title: word },
      ]}
      data={[{ id: 1, a: long, b: word }]}
    />
  ),
  Tabs: (
    <Tabs aria-label="t">
      <Tab id="a" title={word}>
        {long}
      </Tab>
      <Tab id="b" title={word}>
        b
      </Tab>
    </Tabs>
  ),
  TagsInput: <TagsInput label={long} defaultValue={[word, long]} />,
  Text: <Text>{long}</Text>,
  Textarea: <Textarea label={long} description={long} defaultValue={long} />,
  Timeline: <Timeline items={[{ title: long, children: long }]} />,
  Transfer: <Transfer options={options} titles={[word, word]} />,
  Tree: (
    <Tree
      aria-label="t"
      data={[{ key: "a", label: long, children: [{ key: "b", label: long }] }]}
      defaultExpandedKeys={["a"]}
    />
  ),
};

const many = Array.from({ length: 10_000 }, (_, i) => ({ value: `${i}`, label: `Item ${i}` }));

/** plain.html?stress: components at their limits, for e2e/stress.spec.ts. */
export default function Stress({ view }: { view: string }) {
  if (view === "many")
    return (
      <main style={{ display: "grid", gap: 12, width: 300 }}>
        <Select label="Plain" options={many} />
        <Select label="Searchable" options={many} searchable />
        <Combobox label="Combo" options={many} />
      </main>
    );
  if (view === "overlay")
    return (
      <Modal open title={long} onClose={() => {}}>
        {long}
      </Modal>
    );
  return (
    <main style={{ display: "grid", gap: 24, width: 300 }}>
      <button onClick={() => void confirm({ title: long, content: long, confirmText: "Yes" })}>
        confirm
      </button>
      <button onClick={() => message.error(long)}>message</button>
      {Object.entries(BOXES).map(([name, node]) => (
        <section key={name} data-box={name} style={{ width: 300, minWidth: 0 }}>
          {node}
        </section>
      ))}
    </main>
  );
}
