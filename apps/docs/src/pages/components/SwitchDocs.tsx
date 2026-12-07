import { useState } from "react";
import { Switch } from "sabled";
import { Playground } from "../../components/Playground";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";

const Saving = () => {
  const [on, setOn] = useState(true);
  const [saving, setSaving] = useState(false);
  const change = (next: boolean) => {
    setSaving(true);
    setTimeout(() => {
      setOn(next);
      setSaving(false);
    }, 900);
  };
  return (
    <Switch isSelected={on} isLoading={saving} onValueChange={change}>
      Email digests
    </Switch>
  );
};

const SunIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden>
    <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden>
    <path
      d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

const SwitchDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Switch"
        component={Switch as never}
        include={["color", "size", "isLoading", "isDisabled"]}
        children="Wi-Fi"
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        className="flex flex-col gap-4"
        code={`<Switch defaultSelected>Wi-Fi</Switch>
<Switch>Bluetooth</Switch>`}
      >
        <Switch defaultSelected>Wi-Fi</Switch>
        <Switch>Bluetooth</Switch>
      </Example>
      <Callout title="Switch or Checkbox?">
        A switch applies its change right away. When the choice is only saved after the reader
        presses a Submit button, use a Checkbox.
      </Callout>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [enabled, setEnabled] = useState(false);

<Switch isSelected={enabled} onValueChange={setEnabled}>
  Two-factor authentication
</Switch>`}
      >
        <ControlledDemo />
      </Example>
    </Section>

    <Section title="With description">
      <Example
        code={`<Switch description="Your location is shared with apps you allow.">
  Location services
</Switch>`}
      >
        <Switch description="Your location is shared with apps you allow.">
          Location services
        </Switch>
      </Example>
    </Section>

    <Section title="Colors">
      <Example
        className="flex flex-wrap gap-6"
        code={`<Switch defaultSelected color="default" aria-label="Default" />
<Switch defaultSelected color="primary" aria-label="Primary" />
<Switch defaultSelected color="secondary" aria-label="Secondary" />
<Switch defaultSelected color="success" aria-label="Success" />
<Switch defaultSelected color="warning" aria-label="Warning" />
<Switch defaultSelected color="danger" aria-label="Danger" />`}
      >
        {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map((c) => (
          <Switch key={c} defaultSelected color={c} aria-label={c} />
        ))}
      </Example>
    </Section>

    <Section title="Sizes">
      <Example
        className="flex flex-wrap items-center gap-6"
        code={`<Switch size="sm" defaultSelected>Small</Switch>
<Switch size="md" defaultSelected>Medium</Switch>
<Switch size="lg" defaultSelected>Large</Switch>`}
      >
        <Switch size="sm" defaultSelected>
          Small
        </Switch>
        <Switch size="md" defaultSelected>
          Medium
        </Switch>
        <Switch size="lg" defaultSelected>
          Large
        </Switch>
      </Example>
    </Section>

    <Section title="Loading">
      <p className="leading-relaxed text-ink-muted">
        While the change is being saved, <code className="prose-code">isLoading</code> shows a
        spinner in the thumb and ignores clicks, so the switch never shows a state the server hasn't
        accepted.
      </p>
      <Example
        code={`const [on, setOn] = useState(true);
const [saving, setSaving] = useState(false);

async function change(next) {
  setSaving(true);
  await saveSetting(next);
  setOn(next);
  setSaving(false);
}

<Switch isSelected={on} isLoading={saving} onValueChange={change}>
  Email digests
</Switch>`}
      >
        <Saving />
      </Example>
    </Section>

    <Section title="Icons and track content">
      <Example
        className="flex flex-wrap items-center gap-6"
        code={`<Switch
  size="lg"
  thumbIcon={(selected) => (selected ? <MoonIcon /> : <SunIcon />)}
  aria-label="Dark mode"
/>
<Switch size="lg" startContent="ON" endContent="OFF" aria-label="Auto-renew" />`}
      >
        <Switch
          size="lg"
          thumbIcon={(selected) => (selected ? <MoonIcon /> : <SunIcon />)}
          aria-label="Dark mode"
        />
        <Switch size="lg" startContent="ON" endContent="OFF" aria-label="Auto-renew" />
      </Example>
    </Section>

    <Section title="Disabled">
      <Example
        className="flex flex-col gap-4"
        code={`<Switch isDisabled>Managed by your organization</Switch>
<Switch isDisabled defaultSelected>Backups</Switch>`}
      >
        <Switch isDisabled>Managed by your organization</Switch>
        <Switch isDisabled defaultSelected>
          Backups
        </Switch>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Switch"
        props={[
          { name: "color", type: "", description: "Track color when on." },
          { name: "size", type: "", description: "Track and thumb size." },
        ]}
      />
    </Section>
  </div>
);

const ControlledDemo = () => {
  const [enabled, setEnabled] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Switch isSelected={enabled} onValueChange={setEnabled}>
        Two-factor authentication
      </Switch>
      <p className="text-sm text-ink-muted">{enabled ? "On" : "Off"}</p>
    </div>
  );
};

export default SwitchDocs;
