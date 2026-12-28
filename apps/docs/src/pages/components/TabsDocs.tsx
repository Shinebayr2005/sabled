import { useRef, useState, type ReactNode } from "react";
import { Button, Tab, Tabs } from "sabled";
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

const Editable = () => {
  const [files, setFiles] = useState(["index.html", "styles.css", "app.js"]);
  const count = useRef(0);
  return (
    <Tabs
      aria-label="Open files"
      onClose={(key) => setFiles(files.filter((f) => f !== key))}
      onAdd={() => setFiles([...files, `untitled-${++count.current}.js`])}
    >
      {files.map((f) => (
        <Tab key={f} id={f} title={f} closable={f !== "index.html"}>
          <Panel>Contents of {f}</Panel>
        </Tab>
      ))}
    </Tabs>
  );
};

const months =
  "January February March April May June July August September October November December".split(
    " ",
  );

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
<Tabs variant="light">…</Tabs>
<Tabs variant="card">…</Tabs>`}
      >
        {(["solid", "underlined", "outlined", "light", "card"] as const).map((v) => (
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

    <Section title="Add and close tabs">
      <Example
        code={`const [files, setFiles] = useState(["index.html", "styles.css", "app.js"]);

<Tabs
  aria-label="Open files"
  onClose={(key) => setFiles(files.filter((f) => f !== key))}
  onAdd={() => setFiles([...files, newFile()])}
>
  {files.map((f) => (
    <Tab key={f} id={f} title={f} closable={f !== "index.html"}>
      Contents of {f}
    </Tab>
  ))}
</Tabs>`}
      >
        <Editable />
      </Example>
      <p className="mt-3 leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Жагсаалт таных хэвээр: <code className="prose-code">onClose</code> дээр табыг хасаж,{" "}
              <code className="prose-code">onAdd</code> дээр нэмнэ. Сонгосон таб хаагдвал хажуугийнх
              нь сонгогдоно. Гараас Delete товч, хулганаар дунд товч мөн хаана.
            </>
          }
        >
          The list stays yours: remove the tab in <code className="prose-code">onClose</code> and
          add one in <code className="prose-code">onAdd</code>. When the selected tab closes, its
          neighbor is selected. The Delete key and the middle mouse button close a tab too.
        </Tx>
      </p>
    </Section>

    <Section title="Many tabs">
      <Example
        code={`<Tabs aria-label="Month" overflow="menu">
  <Tab id="January" title="January">…</Tab>
  …
</Tabs>`}
      >
        <div className="w-full max-w-md">
          <Tabs aria-label="Month" overflow="menu">
            {months.map((m) => (
              <Tab key={m} id={m} title={m}>
                <Panel>Report for {m}</Panel>
              </Tab>
            ))}
          </Tabs>
        </div>
      </Example>
    </Section>

    <Section title="Content beside the tabs">
      <Example
        code={`<Tabs
  aria-label="Team"
  variant="underlined"
  startContent={<strong>Team</strong>}
  endContent={<Button size="sm">Invite</Button>}
>
  <Tab id="members" title="Members">…</Tab>
  <Tab id="roles" title="Roles">…</Tab>
</Tabs>`}
      >
        <Tabs
          aria-label="Team"
          variant="underlined"
          startContent={<strong className="text-small">Team</strong>}
          endContent={<Button size="sm">Invite</Button>}
        >
          <Tab id="members" title="Members">
            <Panel>Eight people can edit this project.</Panel>
          </Tab>
          <Tab id="roles" title="Roles">
            <Panel>Owner, editor and viewer.</Panel>
          </Tab>
        </Tabs>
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
