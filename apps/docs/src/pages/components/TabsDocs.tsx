import { useState, type ReactNode } from "react";
import { Tab, Tabs } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const Panel = ({ children }: { children: ReactNode }) => (
  <p className="text-sm leading-relaxed text-ink-muted">{children}</p>
);

const basic = [
  <Tab key="overview" id="overview" title="Overview">
    <Panel>Traffic is up 12% compared with last week.</Panel>
  </Tab>,
  <Tab key="analytics" id="analytics" title="Analytics">
    <Panel>Most visits come from search and direct links.</Panel>
  </Tab>,
  <Tab key="reports" id="reports" title="Reports">
    <Panel>Weekly reports are sent every Monday at 09:00.</Panel>
  </Tab>,
];

const Controlled = () => {
  const [tab, setTab] = useState("week");
  return (
    <div className="flex flex-col gap-3">
      <Tabs aria-label="Range" selectedKey={tab} onSelectionChange={setTab} size="sm">
        <Tab id="day" title="Day" />
        <Tab id="week" title="Week" />
        <Tab id="month" title="Month" />
      </Tabs>
      <p className="text-sm text-ink-muted">
        Showing: <span className="font-medium text-ink">{tab}</span>
      </p>
    </div>
  );
};

const TabsDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Tabs"
        component={Tabs as never}
        include={["variant", "color", "size", "radius", "placement", "fullWidth", "disabled"]}
        fixedProps={{ "aria-label": "Project", children: basic }}
        fixedCode={['aria-label="Project"']}
        childrenCode={`
  <Tab id="overview" title="Overview">…</Tab>
  <Tab id="analytics" title="Analytics">…</Tab>
`}
        frame={(n) => <div className="w-full max-w-lg">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Tabs aria-label="Dashboard">
  <Tab id="overview" title="Overview">…</Tab>
  <Tab id="analytics" title="Analytics">…</Tab>
  <Tab id="reports" title="Reports">…</Tab>
</Tabs>`}
      >
        <Tabs aria-label="Dashboard">{basic}</Tabs>
      </Example>
      <Callout title="Keyboard">
        <Tx
          mn={
            <>
              Tab жагсаалт руу нэг удаа орно; сум товч tab-ууд хооронд шилжиж, Home болон End
              төгсгөлүүд рүү үсэрнэ. Заагч сонгогдсон tab руу гулсана.
            </>
          }
        >
          Tab moves into the list once; the arrow keys move between tabs, Home and End jump to the
          ends. The indicator slides to the selected tab.
        </Tx>
      </Callout>
    </Section>

    <Section title="Variants">
      <Example
        className="flex flex-col gap-6"
        code={`<Tabs variant="solid">…</Tabs>
<Tabs variant="underlined">…</Tabs>
<Tabs variant="outlined">…</Tabs>
<Tabs variant="light">…</Tabs>`}
      >
        {(["solid", "underlined", "outlined", "light"] as const).map((v) => (
          <Tabs key={v} aria-label={`${v} tabs`} variant={v}>
            <Tab id="photos" title="Photos" />
            <Tab id="music" title="Music" />
            <Tab id="videos" title="Videos" />
          </Tabs>
        ))}
      </Example>
    </Section>

    <Section title="Colors">
      <Example
        className="flex flex-col gap-4"
        code={`<Tabs color="primary">…</Tabs>
<Tabs color="primary" variant="underlined">…</Tabs>`}
      >
        {(["primary", "secondary", "success", "danger"] as const).map((c) => (
          <Tabs key={c} aria-label={`${c} tabs`} color={c} radius="full">
            <Tab id="all" title="All" />
            <Tab id="open" title="Open" />
            <Tab id="closed" title="Closed" />
          </Tabs>
        ))}
        <Tabs aria-label="primary underlined" color="primary" variant="underlined">
          <Tab id="all" title="All" />
          <Tab id="open" title="Open" />
          <Tab id="closed" title="Closed" />
        </Tabs>
      </Example>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [tab, setTab] = useState("week");

<Tabs aria-label="Range" selectedKey={tab} onSelectionChange={setTab}>
  <Tab id="day" title="Day" />
  <Tab id="week" title="Week" />
  <Tab id="month" title="Month" />
</Tabs>`}
      >
        <Controlled />
      </Example>
    </Section>

    <Section title="Vertical">
      <Example
        code={`<Tabs aria-label="Settings" placement="start" variant="light">
  <Tab id="general" title="General">…</Tab>
  <Tab id="notifications" title="Notifications">…</Tab>
  <Tab id="billing" title="Billing">…</Tab>
</Tabs>`}
      >
        <Tabs aria-label="Settings" placement="start" variant="light">
          <Tab id="general" title="General">
            <Panel>Language, time zone and start page.</Panel>
          </Tab>
          <Tab id="notifications" title="Notifications">
            <Panel>Choose which emails and push notifications you get.</Panel>
          </Tab>
          <Tab id="billing" title="Billing">
            <Panel>Your plan renews on 1 January.</Panel>
          </Tab>
        </Tabs>
      </Example>
    </Section>

    <Section title="Disabled tab and full width">
      <Example
        code={`<Tabs aria-label="Plan" fullWidth>
  <Tab id="monthly" title="Monthly" />
  <Tab id="yearly" title="Yearly" />
  <Tab id="lifetime" title="Lifetime" disabled />
</Tabs>`}
      >
        <div className="w-full max-w-md">
          <Tabs aria-label="Plan" fullWidth>
            <Tab id="monthly" title="Monthly" />
            <Tab id="yearly" title="Yearly" />
            <Tab id="lifetime" title="Lifetime" disabled />
          </Tabs>
        </div>
      </Example>
    </Section>

    <Section title="Sizes">
      <Example
        className="flex flex-col gap-4"
        code={`<Tabs size="sm">…</Tabs>
<Tabs size="md">…</Tabs>
<Tabs size="lg">…</Tabs>`}
      >
        {(["sm", "md", "lg"] as const).map((s) => (
          <Tabs key={s} aria-label={`${s} tabs`} size={s}>
            <Tab id="a" title="Account" />
            <Tab id="b" title="Security" />
            <Tab id="c" title="Sessions" />
          </Tabs>
        ))}
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Tabs"
        props={[
          { name: "variant", type: "", description: "Visual style of the tab list." },
          { name: "color", type: "", description: "Color of the selected tab or line." },
          { name: "size", type: "", description: "Tab height and text size." },
          { name: "radius", type: "", description: "Corner rounding." },
        ]}
      />
      <PropTable of="Tab" />
    </Section>
  </div>
);

export default TabsDocs;
