// Scenes for scripts/check-leaks.mjs. Each one opens a floating part of
// Sabled UI and closes it again; `cycle` resolves once it is fully gone.
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  Button,
  DatePicker,
  Drawer,
  Dropdown,
  Modal,
  Popover,
  Select,
  Tooltip,
  Tour,
  message,
  notification,
} from "sabled";

const noop = () => {};
const frames = (n = 2) =>
  new Promise((resolve) => {
    const step = () => (n-- > 0 ? requestAnimationFrame(step) : resolve());
    step();
  });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Mounts a tree, lets effects and floating positioning run, then unmounts it.
const mount = async (element, after) => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(element));
  await frames();
  if (after) {
    after(host);
    await frames();
  }
  root.unmount();
  host.remove();
  await wait(150);
};

const SCENES = {
  Modal: () =>
    mount(
      <Modal open onClose={noop} title="Edit">
        Body
      </Modal>,
    ),
  Drawer: () =>
    mount(
      <Drawer open onClose={noop} title="Filters">
        Body
      </Drawer>,
    ),
  Popover: () =>
    mount(
      <Popover defaultOpen content="Details">
        <Button>Open</Button>
      </Popover>,
    ),
  Tooltip: () =>
    mount(
      <Tooltip open content="Hint">
        <Button>Hover</Button>
      </Tooltip>,
    ),
  Dropdown: () =>
    mount(
      <Dropdown
        open
        items={[
          { key: "edit", label: "Edit" },
          { key: "copy", label: "Copy" },
        ]}
      >
        <Button>Menu</Button>
      </Dropdown>,
    ),
  DatePicker: () => mount(<DatePicker open aria-label="Date" />),
  Select: () =>
    mount(
      <Select
        aria-label="Fruit"
        options={["Apple", "Banana", "Cherry"].map((label) => ({ value: label, label }))}
      />,
      (host) => host.querySelector('[role="combobox"]').click(),
    ),
  Tour: () =>
    mount(
      <>
        <Button id="tour-target">Target</Button>
        <Tour open onOpenChange={noop} steps={[{ target: "#tour-target", title: "Start here" }]} />
      </>,
    ),
  message: async () => {
    message.info({ text: "Saved", duration: 0 });
    await frames();
    message.clear();
    await wait(300);
  },
  notification: async () => {
    notification.open({ title: "Saved", duration: 0 });
    await frames();
    notification.closeAll();
    await wait(300);
  },
};

window.LEAKS = { names: Object.keys(SCENES), cycle: (name) => SCENES[name]() };
