import { Chip, Input, Switch } from "sabled";
import type { Control, Value } from "./playgroundOptions";
export function PlaygroundToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Switch
      className={label.length > 6 ? "demo-toggle demo-toggle-wide" : "demo-toggle"}
      size="sm"
      checked={checked}
      onValueChange={onChange}
    >
      <span className="font-mono text-xs">{label}</span>
    </Switch>
  );
}

export function PlaygroundControl({
  control,
  value = control.fallback,
  onChange,
}: {
  control: Control;
  value: Value;
  onChange: (v: Value) => void;
}) {
  const { name } = control;
  if (control.kind === "boolean")
    return <PlaygroundToggle label={name} checked={!!value} onChange={onChange} />;
  if (control.kind === "wrap")
    return (
      <>
        <PlaygroundToggle label="wrap" checked={!!value} onChange={onChange} />
        {!!value && (
          <PlaygroundToggle
            label="wrap reverse"
            checked={value === "reverse"}
            onChange={(v) => onChange(v ? "reverse" : true)}
          />
        )}
      </>
    );
  if (control.kind === "text")
    return <Input size="sm" label={name} value={String(value ?? "")} onValueChange={onChange} />;
  const { options } = control;
  if (options.length === 2 && options.includes("vertical") && options.includes("horizontal")) {
    return (
      <PlaygroundToggle
        label="vertical"
        checked={value === "vertical"}
        onChange={(v) => onChange(v ? "vertical" : "horizontal")}
      />
    );
  }
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-mono text-xs">{name}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? undefined : option)}
              className="max-w-full cursor-pointer rounded-full transition-transform hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none"
            >
              <Chip
                size="sm"
                radius="full"
                color={selected ? "primary" : "default"}
                variant={selected ? "solid" : "flat"}
              >
                {option}
              </Chip>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
