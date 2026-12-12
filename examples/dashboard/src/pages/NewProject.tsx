import { useState } from "react";
import {
  Autocomplete,
  Button,
  Card,
  Cascader,
  CheckboxGroup,
  ColorInput,
  Combobox,
  DatePicker,
  DateRangePicker,
  Dropzone,
  Fieldset,
  Form,
  Input,
  Mentions,
  NumberInput,
  PinInput,
  RadioGroup,
  Rating,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TagsInput,
  Textarea,
  TimePicker,
  Transfer,
  TreeSelect,
  message,
  type FormValues,
} from "sabled";

const TEAM = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "alan", label: "Alan Turing" },
  { value: "grace", label: "Grace Hopper" },
  { value: "linus", label: "Linus Torvalds" },
  { value: "margaret", label: "Margaret Hamilton" },
];

const REGIONS = [
  {
    value: "asia",
    label: "Asia",
    children: [
      { value: "ulaanbaatar", label: "Ulaanbaatar" },
      { value: "tokyo", label: "Tokyo" },
    ],
  },
  {
    value: "europe",
    label: "Europe",
    children: [
      { value: "berlin", label: "Berlin" },
      { value: "london", label: "London" },
    ],
  },
];

const FOLDERS = [
  {
    key: "design",
    label: "Design",
    children: [
      { key: "design/web", label: "Web" },
      { key: "design/mobile", label: "Mobile" },
    ],
  },
  {
    key: "engineering",
    label: "Engineering",
    children: [{ key: "engineering/api", label: "API" }],
  },
];

/**
 * Every form field of the library in one real form: each one has a `name`, so
 * a plain submit should hand back all of them.
 */
export default function NewProject() {
  const [sent, setSent] = useState<FormValues | null>(null);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New project</h1>
        <p className="text-sm text-zinc-500">Every field below is submitted by name</p>
      </div>

      <Card variant="outlined">
        <Form
          className="flex flex-col gap-6"
          validate={(v) => ({
            name: String(v.name ?? "").length < 3 ? "At least 3 characters" : undefined,
            code: String(v.code ?? "").length < 4 ? "Enter the 4-digit code" : undefined,
          })}
          onSubmit={async (values) => {
            await new Promise((r) => setTimeout(r, 400));
            setSent(values);
            message.success("Project created");
          }}
        >
          <Fieldset legend="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Project name" name="name" required placeholder="Apollo" />
              <Select
                label="Type"
                name="type"
                required
                options={[
                  { value: "web", label: "Web app" },
                  { value: "mobile", label: "Mobile app" },
                  { value: "api", label: "API" },
                ]}
              />
            </div>
            <Textarea label="Description" name="description" maxLength={200} showCharCount />
            <SegmentedControl
              name="visibility"
              defaultValue="private"
              options={["private", "team", "public"]}
            />
          </Fieldset>

          <Fieldset legend="People">
            <Combobox label="Owner" name="owner" required options={TEAM} />
            <Autocomplete label="Reviewer" name="reviewer" options={TEAM} />
            <Select label="Watchers" name="watchers" multiple options={TEAM} />
            <TagsInput label="Tags" name="tags" defaultValue={["react"]} />
            <Mentions
              label="Kick-off note"
              name="note"
              options={TEAM}
              placeholder="Type @ to mention someone"
            />
            <Transfer name="members" options={TEAM} defaultValue={["ada"]} />
          </Fieldset>

          <Fieldset legend="Schedule">
            <div className="grid gap-4 sm:grid-cols-2">
              <DatePicker label="Start date" name="start" required />
              <TimePicker label="Daily stand-up" name="standup" />
            </div>
            <DateRangePicker label="First milestone" name="milestone" />
          </Fieldset>

          <Fieldset legend="Setup">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberInput label="Budget" name="budget" min={0} step={100} defaultValue={1000} />
              <ColorInput label="Accent colour" name="accent" defaultValue="#4f46e5" />
              <Cascader label="Region" name="region" options={REGIONS} />
              <TreeSelect label="Folder" name="folder" data={FOLDERS} />
            </div>
            <Slider label="Priority" name="priority" defaultValue={3} min={1} max={5} />
            <CheckboxGroup
              label="Integrations"
              name="integrations"
              defaultValue={["github"]}
              options={["github", "slack", "linear"]}
            />
            <RadioGroup
              label="Branching"
              name="branching"
              defaultValue="trunk"
              options={["trunk", "gitflow"]}
            />
            <Switch name="notify" defaultChecked>
              Email me updates
            </Switch>
            <div className="flex flex-col gap-1">
              <span className="text-sm">How excited are you?</span>
              <Rating name="excitement" defaultValue={4} />
            </div>
            <Dropzone onDrop={(files) => message.info(`${files.length} file(s) dropped`)} />
            <PinInput label="Confirm with your 4-digit code" name="code" length={4} required />
          </Fieldset>

          <div className="flex justify-end gap-2">
            <Button type="reset" variant="flat">
              Reset
            </Button>
            <Button type="submit" color="primary">
              Create project
            </Button>
          </div>
        </Form>
      </Card>

      {sent && (
        <Card variant="outlined">
          <h2 className="mb-2 font-medium">Submitted values</h2>
          <pre data-testid="sent" className="overflow-auto text-xs">
            {JSON.stringify(sent, null, 2)}
          </pre>
        </Card>
      )}
    </div>
  );
}
