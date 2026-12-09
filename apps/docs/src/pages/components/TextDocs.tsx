import { Text } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const long =
  "sabled styles itself: import a component and it arrives with its CSS, its dark mode and its keyboard support, with nothing to set up first.";

const TextDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Text"
        component={Text as never}
        include={["size", "weight", "color", "align", "truncate", "lineClamp", "italic", "mono"]}
        children={long}
        frame={(node) => <div className="w-full max-w-sm">{node}</div>}
      />
    </Section>

    <Section title="Colors">
      <Example
        className="flex flex-col gap-1"
        code={`<Text>Foreground</Text>
<Text color="muted">Muted</Text>
<Text color="primary">Primary</Text>
<Text color="danger">Danger</Text>`}
      >
        {(["foreground", "muted", "primary", "success", "warning", "danger"] as const).map((c) => (
          <Text key={c} color={c}>
            {c}
          </Text>
        ))}
      </Example>
    </Section>

    <Section title="Truncate and clamp">
      <Example
        className="flex w-full max-w-xs flex-col gap-3"
        code={`<Text truncate>{long}</Text>
<Text lineClamp={2}>{long}</Text>`}
      >
        <Text truncate>{long}</Text>
        <Text lineClamp={2} color="muted">
          {long}
        </Text>
      </Example>
    </Section>

    <Section title="Copyable">
      <Example
        className="flex flex-col gap-2"
        code={`<Text copyable mono>npm install sabled</Text>
<Text copyable="demo_key_full_value">API key: demo_key_…</Text>`}
      >
        <Text copyable mono size="sm">
          npm install sabled
        </Text>
        <Text copyable="demo_key_0123456789abcdef" size="sm">
          API key: demo_key_0123…
        </Text>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Text" />
    </Section>
  </div>
);

export default TextDocs;
