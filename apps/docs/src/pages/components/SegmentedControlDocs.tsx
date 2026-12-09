import { SegmentedControl } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const options = ["Daily", "Weekly", "Monthly", "Yearly"];

const SegmentedControlDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="SegmentedControl"
        component={SegmentedControl as never}
        include={["size", "color", "radius", "fullWidth", "disabled"]}
        fixedProps={{ options, "aria-label": "Period" }}
        fixedCode={["options={options}", 'aria-label="Period"']}
        frame={(node) => <div className="w-full max-w-md">{node}</div>}
      />
    </Section>
    <Section title="Icons and disabled options">
      <Example
        code={`<SegmentedControl
  options={[
    { value: "list", label: "List", icon: <ListIcon /> },
    { value: "board", label: "Board", icon: <BoardIcon /> },
    { value: "gantt", label: "Gantt", disabled: true },
  ]}
/>`}
      >
        <SegmentedControl
          aria-label="Layout"
          options={[
            { value: "list", label: "List", icon: <span aria-hidden>☰</span> },
            { value: "board", label: "Board", icon: <span aria-hidden>▦</span> },
            { value: "gantt", label: "Gantt", disabled: true },
          ]}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="SegmentedControl" />
    </Section>
  </div>
);

export default SegmentedControlDocs;
