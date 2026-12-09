import { Button, Divider, Stack } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { DemoBox } from "./_demo";

const StackDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Stack"
        component={Stack as never}
        include={["direction", "gap", "align", "justify", "wrap"]}
        fixedProps={{
          children: [1, 2, 3].map((n) => <DemoBox key={n}>{n}</DemoBox>),
        }}
        childrenCode={"<Box>1</Box>\n<Box>2</Box>\n<Box>3</Box>"}
        frame={(node) => <div className="w-full max-w-sm">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        className="w-full max-w-sm"
        code={`<Stack gap="sm">
  <Input label="Email" />
  <Input label="Password" type="password" />
  <Button color="primary">Sign in</Button>
</Stack>`}
      >
        <Stack gap="sm" className="w-full">
          <DemoBox>Email</DemoBox>
          <DemoBox>Password</DemoBox>
          <Button color="primary">Sign in</Button>
        </Stack>
      </Example>
    </Section>

    <Section title="Horizontal">
      <Example
        code={`<Stack direction="horizontal" gap="sm" align="center">
  <Button variant="flat">Cancel</Button>
  <Button color="primary">Save</Button>
</Stack>`}
      >
        <Stack direction="horizontal" gap="sm" align="center">
          <Button variant="flat">Cancel</Button>
          <Button color="primary">Save</Button>
        </Stack>
      </Example>
    </Section>

    <Section title="With dividers">
      <Example
        className="w-full max-w-sm"
        code={`<Stack divider={<Divider />}>
  <p>Profile</p>
  <p>Billing</p>
  <p>Team</p>
</Stack>`}
      >
        <Stack divider={<Divider />} className="w-full text-sm text-ink">
          <p>Profile</p>
          <p>Billing</p>
          <p>Team</p>
        </Stack>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Stack" />
    </Section>
  </div>
);

export default StackDocs;
