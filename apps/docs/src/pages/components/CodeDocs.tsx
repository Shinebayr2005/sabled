import { Code, CodeBlock } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

const sample = `import { Button, confirm } from "sabled";

export function DeleteButton() {
  return (
    <Button
      color="danger"
      onClick={async () => {
        if (await confirm({ title: "Delete project?" })) remove();
      }}
    >
      Delete
    </Button>
  );
}`;

const CodeDocs = () => (
  <div>
    <Section title="Inline code">
      <Example
        playground="Code"
        className="max-w-md"
        code={`<p>Run <Code>npm install sabled</Code>, then import a component.</p>`}
      >
        {(previewProps) => (
          <>
            <p className="text-sm text-ink">
              Run <Code {...previewProps}>npm install sabled</Code>, then import a component. Set{" "}
              <Code color="primary">color</Code> for a tint.
            </p>
          </>
        )}
      </Example>
    </Section>

    <Section title="Code block">
      <Example className="w-full" code={`<CodeBlock code={source} title="DeleteButton.tsx" />`}>
        <CodeBlock code={sample} title="DeleteButton.tsx" className="w-full" />
      </Example>
    </Section>

    <Section title="Line numbers and highlights">
      <Example
        className="w-full"
        code={`<CodeBlock code={source} language="tsx" lineNumbers highlightLines={[7, 8]} />`}
      >
        <CodeBlock
          code={sample}
          language="tsx"
          lineNumbers
          highlightLines={[7, 8]}
          className="w-full"
        />
      </Example>
    </Section>

    <Section title="API Reference">
      <SubSection title="Code">
        <PropTable of="Code" />
      </SubSection>
      <SubSection title="CodeBlock">
        <PropTable of="CodeBlock" />
      </SubSection>
    </Section>
  </div>
);

export default CodeDocs;
