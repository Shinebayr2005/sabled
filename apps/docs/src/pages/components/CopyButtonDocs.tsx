import { CopyButton, Input } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const CopyButtonDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="CopyButton"
        className="flex items-center gap-3"
        code={`<CopyButton value="npm install sabled" />
<CopyButton value="npm install sabled" variant="outlined" showLabel />`}
      >
        {(previewProps) => (
          <>
            <CopyButton value="npm install sabled" {...previewProps} />
            <CopyButton value="npm install sabled" variant="flat" />
            <CopyButton value="npm install sabled" variant="outlined" showLabel />
          </>
        )}
      </Example>
    </Section>
    <Section title="Inside a field">
      <Example
        className="w-full max-w-sm"
        code={`<Input
  readOnly
  defaultValue="demo_key_0123..."
  endContent={<CopyButton size="sm" value="demo_key_0123..." />}
/>`}
      >
        <Input
          aria-label="API key"
          readOnly
          defaultValue="demo_key_0123456"
          endContent={<CopyButton size="sm" value="demo_key_0123456" />}
        />
      </Example>
    </Section>
    <Section title="Custom content">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Хуулсан төлөвөөс өөрийн агуулгыг зурахын тулд children-д функц дамжуулна.</>}>
          Pass a function as children to draw your own content from the copied state.
        </Tx>
      </p>
      <Example
        code={`<CopyButton value={url} variant="outlined">
  {({ copied }) => (copied ? "Link copied" : "Copy link")}
</CopyButton>`}
      >
        <CopyButton value="https://sabled.dev" variant="outlined">
          {({ copied }) => (copied ? "Link copied" : "Copy link")}
        </CopyButton>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="CopyButton" />
    </Section>
  </div>
);

export default CopyButtonDocs;
