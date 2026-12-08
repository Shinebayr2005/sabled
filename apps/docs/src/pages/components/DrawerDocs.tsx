import { useState } from "react";
import { Button, Checkbox, Drawer, Input, Select, Slider, Switch } from "sabled";
import type { DrawerPlacement } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";

const FiltersDrawer = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      <Drawer
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Reset
            </Button>
            <Button color="primary" onClick={() => setOpen(false)}>
              Show 128 results
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <Select
            label="Category"
            placeholder="Any"
            options={[
              { value: "shoes", label: "Shoes" },
              { value: "bags", label: "Bags" },
              { value: "watches", label: "Watches" },
            ]}
          />
          <Slider
            label="Price"
            defaultValue={[40, 180]}
            max={300}
            step={10}
            formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          />
          <div className="flex flex-col gap-2">
            <Checkbox label="In stock" defaultChecked />
            <Checkbox label="Free shipping" />
            <Checkbox label="On sale" />
          </div>
        </div>
      </Drawer>
    </>
  );
};

const PlacementDemo = () => {
  const [placement, setPlacement] = useState<DrawerPlacement | null>(null);
  return (
    <>
      {(["left", "right", "top", "bottom"] as const).map((p) => (
        <Button key={p} variant="flat" className="capitalize" onClick={() => setPlacement(p)}>
          {p}
        </Button>
      ))}
      <Drawer
        isOpen={placement !== null}
        onClose={() => setPlacement(null)}
        placement={placement ?? "right"}
        size="sm"
        title={`From the ${placement ?? "right"}`}
      >
        <p className="text-default-600">
          Left and right drawers take a width; top and bottom drawers take a height.
        </p>
      </Drawer>
    </>
  );
};

const SettingsDrawer = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="bordered" onClick={() => setOpen(true)}>
        Edit profile
      </Button>
      <Drawer
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Edit profile"
        size="lg"
        backdrop="blur"
        closeOnOverlayClick={false}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button color="primary" onClick={() => setOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          <Input label="Name" defaultValue="Ada Lovelace" />
          <Input label="Email" type="email" defaultValue="ada@example.com" />
          <Switch defaultChecked>Email me about new comments</Switch>
        </form>
      </Drawer>
    </>
  );
};

const DrawerPlay = (props: Record<string, unknown>) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        {...props}
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Notifications"
        footer={
          <Button color="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <Switch defaultSelected>Comments on my posts</Switch>
        <Switch>Weekly summary</Switch>
      </Drawer>
    </>
  );
};

const DrawerDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Drawer"
        component={DrawerPlay as never}
        include={["placement", "size", "backdrop", "showCloseButton", "closeOnOverlayClick"]}
        fixedCode={["isOpen={open}", "onClose={() => setOpen(false)}", 'title="Notifications"']}
        childrenCode="…"
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Filters</Button>
<Drawer
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Filters"
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>Reset</Button>
      <Button color="primary" onClick={() => setOpen(false)}>Show 128 results</Button>
    </>
  }
>
  <Select label="Category" options={categories} />
  <Slider label="Price" defaultValue={[40, 180]} max={300} step={10} />
</Drawer>`}
      >
        <FiltersDrawer />
      </Example>
      <Callout title="Drawer or Modal?">
        Both are modal dialogs: focus stays inside, the page doesn't scroll, and Escape closes them.
        A Drawer suits longer content that relates to the page behind it, such as filters, details
        or a form. Use a Modal for a short decision.
      </Callout>
    </Section>

    <Section title="Placement">
      <Example
        className="flex flex-wrap gap-3"
        code={`<Drawer placement="left" size="sm" … />
<Drawer placement="right" … />
<Drawer placement="top" … />
<Drawer placement="bottom" … />`}
      >
        <PlacementDemo />
      </Example>
    </Section>

    <Section title="Size, backdrop and closing">
      <p className="leading-relaxed text-ink-muted">
        <code>size</code> runs from <code>sm</code> to <code>full</code>. With{" "}
        <code>closeOnOverlayClick={"{false}"}</code> a stray click outside won't throw away a
        half-filled form; Escape and the close button still work.
      </p>
      <Example
        code={`<Drawer
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Edit profile"
  size="lg"
  backdrop="blur"
  closeOnOverlayClick={false}
  footer={…}
>
  <Input label="Name" defaultValue="Ada Lovelace" />
</Drawer>`}
      >
        <SettingsDrawer />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          The panel is a <code>dialog</code> with <code>aria-modal</code>, named by its title (or{" "}
          <code>aria-label</code> when there is none).
        </li>
        <li>Focus moves into the drawer, stays there, and returns to the trigger on close.</li>
        <li>The slide is skipped when the system asks for reduced motion.</li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="Drawer" />
    </Section>
  </div>
);

export default DrawerDocs;
