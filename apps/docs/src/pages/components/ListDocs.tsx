import { List, ListItem } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

const Check = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className="text-success-600"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className="text-danger-600"
  >
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
);

const items = ["Zero setup", "No CSS import", "Dark mode", "Keyboard support"];

const ListDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="List"
        component={List as never}
        include={["ordered", "marker", "spacing"]}
        fixedProps={{ children: items.map((i) => <ListItem key={i}>{i}</ListItem>) }}
        childrenCode={items.map((i) => `<ListItem>${i}</ListItem>`).join("\n")}
      />
    </Section>

    <Section title="With icons">
      <Example
        code={`<List icon={<Check />}>
  <ListItem>Zero setup</ListItem>
  <ListItem icon={<Cross />}>Needs a provider</ListItem>
</List>`}
      >
        <List icon={<Check />} spacing="sm" className="text-sm">
          <ListItem>Zero setup</ListItem>
          <ListItem>No CSS import</ListItem>
          <ListItem icon={<Cross />}>Needs a provider</ListItem>
        </List>
      </Example>
    </Section>

    <Section title="Numbered">
      <Example code={`<List ordered marker="roman" start={3}>…</List>`}>
        <List ordered marker="roman" start={3} className="text-sm">
          <ListItem>Install</ListItem>
          <ListItem>Import</ListItem>
          <ListItem>Ship</ListItem>
        </List>
      </Example>
    </Section>

    <Section title="API Reference">
      <SubSection title="List">
        <PropTable of="List" />
      </SubSection>
      <SubSection title="ListItem">
        <PropTable of="ListItem" />
      </SubSection>
    </Section>
  </div>
);

export default ListDocs;
