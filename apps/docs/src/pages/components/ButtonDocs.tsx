import { Button, ButtonGroup } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const TRASH = "M5 7l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M10 11v6m4-6v6M9 7V4h6v3M4 7h16";
const GEAR =
  "M4 7h10m4 0h2M4 17h2m4 0h10M16 5a2 2 0 100 4 2 2 0 000-4zM8 15a2 2 0 100 4 2 2 0 000-4z";

const Icon = ({ d }: { d: string }) => (
  <svg
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const ButtonDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Button"
          component={Button as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "loading",
            "disabled",
            "iconOnly",
            "fullWidth",
          ]}
          initial={{ color: "primary" }}
          children="Button"
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Button>Default</Button>
<Button color="primary">Primary</Button>
<Button color="secondary">Secondary</Button>
<Button color="success">Success</Button>
<Button color="warning">Warning</Button>
<Button color="danger">Danger</Button>`}
        >
          <Button>Default</Button>
          <Button color="primary">Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="success">Success</Button>
          <Button color="warning">Warning</Button>
          <Button color="danger">Danger</Button>
        </Example>
      </Section>

      <Section title="Variants">
        <p className="mb-4 text-ink-muted">
          <Tx mn={<>Variant бүр өнгө бүртэй ажиллана.</>}>Every variant works with every color.</Tx>
        </p>
        <Example
          className="flex flex-col gap-4"
          code={`<Button variant="solid" color="primary">Solid</Button>
<Button variant="flat" color="secondary">Flat</Button>
<Button variant="outlined" color="success">Outlined</Button>
<Button variant="ghost" color="warning">Ghost</Button>
<Button variant="shadow" color="danger">Shadow</Button>
<Button variant="faded">Faded</Button>
<Button variant="gradient" color="primary">Gradient</Button>
<Button variant="dashed">Dashed</Button>
<Button variant="link" color="primary">Link</Button>`}
        >
          {(
            [
              "solid",
              "flat",
              "outlined",
              "ghost",
              "shadow",
              "faded",
              "gradient",
              "dashed",
              "link",
            ] as const
          ).map((variant) => (
            <div key={variant} className="flex flex-wrap gap-3">
              {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
                (color) => (
                  <Button key={color} variant={variant} color={color} className="capitalize">
                    {variant}
                  </Button>
                ),
              )}
            </div>
          ))}
        </Example>
      </Section>

      <Section title="Sizes and radius">
        <Example
          className="flex flex-col gap-4"
          code={`<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button radius="none">None</Button>
<Button radius="full">Full</Button>`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Button key={s} size={s} color="primary">
                {s}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(["none", "sm", "md", "lg", "full"] as const).map((r) => (
              <Button key={r} radius={r} variant="flat" color="primary">
                {r}
              </Button>
            ))}
          </div>
        </Example>
      </Section>

      <Section title="States and full width">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Button disabled>Disabled</Button>
<Button loading>Loading</Button>
<Button fullWidth>Full width</Button>`}
        >
          <Button disabled>Disabled</Button>
          <Button disabled color="primary">
            Disabled
          </Button>
          <Button loading>Loading</Button>
          <Button loading color="primary">
            Loading
          </Button>
          <Button fullWidth color="primary">
            Full width
          </Button>
        </Example>
      </Section>

      <Section title="With Icons">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button color="primary" startContent={<PlusIcon />}>Add item</Button>
<Button color="danger" endContent={<TrashIcon />}>Delete</Button>

// without text: give the button a name
<Button iconOnly aria-label="Settings" variant="flat"><GearIcon /></Button>
<Button iconOnly aria-label="Saving" color="primary" loading><GearIcon /></Button>`}
        >
          <Button color="primary" startContent={<Icon d="M12 4v16m8-8H4" />}>
            Add item
          </Button>
          <Button color="danger" endContent={<Icon d={TRASH} />}>
            Delete
          </Button>
          <Button iconOnly aria-label="Settings" variant="flat">
            <Icon d={GEAR} />
          </Button>
          <Button iconOnly aria-label="Settings" color="primary" radius="full">
            <Icon d={GEAR} />
          </Button>
          <Button iconOnly aria-label="Saving" color="primary" loading>
            <Icon d={GEAR} />
          </Button>
        </Example>
      </Section>

      <Section title="As a Link">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button href="/docs" color="primary" variant="flat">Go to docs</Button>
<Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="outlined">
  GitHub
</Button>`}
        >
          <Button href="/components/input" color="primary" variant="flat">
            Go to Input
          </Button>
          <Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="outlined">
            GitHub
          </Button>
          <Button href="/components/button" disabled>
            Disabled link
          </Button>
        </Example>
      </Section>

      <Section title="Button Group">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>ButtonGroup</code> холбоотой товчнуудыг нэг мөр болгож, variant, color,
                size-аа тэдэнд өгнө; товчны өөрийн prop давуу эрхтэй хэвээр. Товчнууд юунд
                зориулагдсаныг screen reader мэдэхийн тулд бүлэгт <code>aria-label</code> өг.
              </>
            }
          >
            <code>ButtonGroup</code> joins related buttons into one bar and hands them its variant,
            color and size; a button's own prop still wins. Give the group an{" "}
            <code>aria-label</code> so screen readers know what the buttons are for.
          </Tx>
        </p>
        <Example
          className="flex flex-col items-start gap-4"
          code={`<ButtonGroup aria-label="Text alignment" variant="outlined">
  <Button>Left</Button>
  <Button>Center</Button>
  <Button>Right</Button>
</ButtonGroup>

<ButtonGroup aria-label="Merge" color="primary">
  <Button>Merge</Button>
  <Button iconOnly aria-label="More merge options"><ChevronDown /></Button>
</ButtonGroup>

<ButtonGroup aria-label="View" attached={false} variant="flat">…</ButtonGroup>`}
        >
          <ButtonGroup aria-label="Text alignment" variant="outlined">
            <Button>Left</Button>
            <Button>Center</Button>
            <Button>Right</Button>
          </ButtonGroup>
          <ButtonGroup aria-label="Merge" color="primary">
            <Button>Merge</Button>
            <Button iconOnly aria-label="More merge options">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Button>
          </ButtonGroup>
          <ButtonGroup aria-label="View" attached={false} variant="flat">
            <Button>Day</Button>
            <Button>Week</Button>
            <Button>Month</Button>
          </ButtonGroup>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Button" />
        <PropTable of="ButtonGroup" />
      </Section>
    </div>
  );
};

export default ButtonDocs;
