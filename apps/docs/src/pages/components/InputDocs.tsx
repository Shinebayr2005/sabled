import { Input } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const InputDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Input"
          component={Input as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "label",
            "description",
            "errorMessage",
            "invalid",
            "disabled",
            "readOnly",
            "required",
            "clearable",
          ]}
          initial={{ label: "Email" }}
          fixedProps={{ placeholder: "you@example.com" }}
          fixedCode={['placeholder="you@example.com"']}
          frame={(node) => <div className="w-full max-w-xs">{node}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input placeholder="Enter text..." />
<Input label="Email" placeholder="Enter your email" />
<Input 
  label="With description" 
  description="We'll never share your email" 
  placeholder="Enter email" 
/>`}
        >
          <Input placeholder="Enter text..." />
          <Input label="Email" placeholder="Enter your email" />
          <Input
            label="With description"
            description="We'll never share your email"
            placeholder="Enter email"
          />
        </Example>
      </Section>

      <Section title="Variants, colors and sizes">
        <Example
          className="grid w-full gap-4 sm:grid-cols-2"
          code={`<Input variant="outlined" label="Name" />
<Input color="success" label="Name" />
<Input size="sm" label="Name" />`}
        >
          {(["filled", "outlined", "faded", "underlined", "borderless"] as const).map((v) => (
            <Input key={v} variant={v} label={v} placeholder="Ada Lovelace" />
          ))}
          {(["primary", "secondary", "success", "warning", "danger"] as const).map((c) => (
            <Input key={c} color={c} label={c} placeholder="Ada Lovelace" />
          ))}
          <Input size="sm" label="sm" placeholder="Ada Lovelace" />
          <Input size="lg" label="lg" placeholder="Ada Lovelace" />
        </Example>
      </Section>

      <Section title="States">
        <Example
          className="grid w-full items-start gap-4 sm:grid-cols-2"
          code={`<Input label="Required" required />
<Input label="Email" invalid errorMessage="Please enter a valid email address" />
<Input label="Read only" readOnly value="This value cannot be changed" />
<Input label="Disabled" disabled />`}
        >
          <Input label="Required" required placeholder="This field is required" />
          <Input
            label="Email"
            invalid
            errorMessage="Please enter a valid email address"
            defaultValue="ada@"
          />
          <Input label="Read only" readOnly value="This value cannot be changed" />
          <Input label="Disabled" disabled placeholder="This input is disabled" />
        </Example>
      </Section>

      <Section title="With Icons">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input
  label="Search"
  placeholder="Search..."
  startContent={
    <svg
      className="w-4 h-4 text-gray-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  }
/>
<Input
  label="Website"
  placeholder="example.com"
  startContent={<span className="text-gray-600 text-sm">https://</span>}
  endContent={<span className="text-gray-600 text-sm">.com</span>}
/>`}
        >
          <Input
            label="Search"
            placeholder="Search..."
            startContent={
              <svg
                className="w-4 h-4 text-ink-faint"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            }
          />
          <Input
            label="Website"
            placeholder="example.com"
            startContent={<span className="text-ink-muted text-sm">https://</span>}
            endContent={<span className="text-ink-muted text-sm">.com</span>}
          />
        </Example>
      </Section>

      <Section title="Clearable">
        <Example className="max-w-md" code={`<Input label="Clearable Input" clearable />`}>
          <Input
            label="Clearable Input"
            placeholder="Type something..."
            clearable
            defaultValue="Clear me!"
          />
        </Example>
      </Section>

      <Section title="Password">
        <Example
          className="max-w-sm"
          code={`<Input type="password" label="Password" />
{/* hide the eye button: showPasswordToggle={false} */}`}
        >
          <Input type="password" label="Password" defaultValue="hunter2" />
        </Example>
      </Section>

      <Section title="Character Count">
        <Example
          className="max-w-sm"
          code={`<Input label="Username" maxLength={20} showCharCount />`}
        >
          <Input label="Username" maxLength={20} showCharCount defaultValue="sabled" />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Input" />
      </Section>
    </div>
  );
};

export default InputDocs;
