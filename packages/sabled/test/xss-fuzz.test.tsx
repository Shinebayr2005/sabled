import React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Cascader,
  Chip,
  Combobox,
  Descriptions,
  Input,
  LineChart,
  Modal,
  Select,
  Steps,
  Tab,
  Table,
  Tabs,
  Timeline,
  Tooltip,
  Transfer,
  Tree,
  message,
  notification,
} from "../src";

/**
 * User text must stay text. Each payload goes through every string a
 * component shows (labels, options, cells, toasts, chart tooltips) and none
 * may turn into markup, in the browser or in server-rendered HTML.
 */

const PAYLOADS = [
  `<img src=x onerror="window.__xss=1">`,
  `<script>window.__xss=1</script>`,
  `"><svg onload="window.__xss=1">`,
  `<iframe src="javascript:window.__xss=1"></iframe>`,
  `<a href="javascript:window.__xss=1">x</a>`,
  `' onmouseover='window.__xss=1`,
  `{{constructor.constructor('window.__xss=1')()}}`,
  `<style>*{display:none}</style>`,
];

const DANGEROUS =
  "img[onerror], script, svg[onload], iframe, a[href^='javascript'], style:not([data-sabled])";

const cases = (p: string): [string, React.ReactElement][] => [
  ["Button", <Button>{p}</Button>],
  [
    "Input label, description and value",
    <Input label={p} description={p} defaultValue={p} placeholder={p} />,
  ],
  ["Select options", <Select label={p} defaultValue="a" options={[{ value: "a", label: p }]} />],
  [
    "Combobox options",
    <Combobox label={p} defaultValue="a" options={[{ value: "a", label: p }]} />,
  ],
  [
    "Cascader options",
    <Cascader label={p} defaultValue={["a"]} options={[{ value: "a", label: p }]} />,
  ],
  ["Transfer options", <Transfer titles={[p, p]} options={[{ value: "a", label: p }]} />],
  [
    "Table cells",
    <Table aria-label={p} columns={[{ key: "n", title: p }]} data={[{ id: 1, n: p }]} />,
  ],
  [
    "Tabs",
    <Tabs aria-label={p}>
      <Tab id="a" title={p}>
        {p}
      </Tab>
    </Tabs>,
  ],
  ["Alert", <Alert title={p} description={p} />],
  [
    "Badge and Chip",
    <>
      <Badge content={p}>x</Badge>
      <Chip>{p}</Chip>
    </>,
  ],
  ["Avatar initials", <Avatar name={p} />],
  ["Breadcrumbs", <Breadcrumbs items={[{ label: p, href: "/a" }, { label: p }]} />],
  ["Steps", <Steps items={[{ title: p, description: p }]} />],
  ["Timeline", <Timeline items={[{ title: p, children: p, time: p }]} />],
  ["Descriptions", <Descriptions title={p} items={[{ label: p, children: p }]} />],
  ["Tree", <Tree aria-label={p} data={[{ key: "a", label: p }]} />],
  [
    "Tooltip",
    <Tooltip content={p} defaultOpen>
      <Button>t</Button>
    </Tooltip>,
  ],
  [
    "Modal title",
    <Modal open title={p} onClose={() => {}}>
      {p}
    </Modal>,
  ],
  [
    "LineChart labels and series",
    <LineChart aria-label={p} labels={[p, p]} series={[{ name: p, values: [1, 2] }]} />,
  ],
];

const clean = () => {
  expect(document.querySelectorAll(DANGEROUS)).toHaveLength(0);
  expect((window as { __xss?: number }).__xss).toBeUndefined();
};

afterEach(() => {
  cleanup();
  delete (window as { __xss?: number }).__xss;
});

describe("XSS fuzz", () => {
  for (const payload of PAYLOADS) {
    describe(payload, () => {
      for (const [name, ui] of cases(payload)) {
        it(`${name} keeps it as text`, () => {
          const { container } = render(ui);
          // show the chart tooltip and other hover text too
          for (const el of container.querySelectorAll('[role="slider"], [tabindex="0"]'))
            fireEvent.keyDown(el, { key: "ArrowRight" });
          clean();
          // the text itself still reaches the screen, escaped (an Avatar shows initials only)
          if (name !== "Avatar initials")
            expect(document.body.textContent).toContain(payload.slice(0, 12));
        });

        it(`${name} escapes it in server HTML`, () => {
          const html = renderToString(ui);
          const doc = new DOMParser().parseFromString(html, "text/html");
          expect(doc.querySelectorAll(DANGEROUS)).toHaveLength(0);
        });
      }

      it("message and notification keep it as text", async () => {
        await act(async () => {
          message.info(payload);
          notification.info(payload, payload);
        });
        clean();
        expect(document.body.textContent).toContain(payload.slice(0, 12));
        await act(async () => {
          message.clear();
          notification.closeAll();
        });
      });
    });
  }
});
