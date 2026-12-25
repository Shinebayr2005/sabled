/** Every component with the least it needs to show something; tests add props. */
import React from "react";
import * as S from "../src";
import { waveB } from "./wave-b-cases";
import { waveC } from "./wave-c-cases";
import { waveD, waveDNoRef } from "./wave-d-cases";

export type Factory = (p: Record<string, unknown>) => React.ReactElement;

export const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

export const BASE: Record<string, Factory> = {
  ...waveB,
  ...waveC,
  ...waveD,
  ...waveDNoRef,
  Accordion: (p) => (
    <S.Accordion {...p} defaultExpandedKeys={["a"]}>
      <S.AccordionItem key="a" id="a" title="A">
        Body
      </S.AccordionItem>
      <S.AccordionItem key="b" id="b" title="B" disabled>
        Body
      </S.AccordionItem>
    </S.Accordion>
  ),
  Alert: (p) => <S.Alert title="Title" description="Text" {...p} />,
  Avatar: (p) => <S.Avatar name="Ada Lovelace" {...p} />,
  AvatarGroup: (p) => (
    <S.AvatarGroup max={2} {...p}>
      <S.Avatar name="A B" />
      <S.Avatar name="C D" />
      <S.Avatar name="E F" />
    </S.AvatarGroup>
  ),
  Badge: (p) => (
    <S.Badge content={5} {...p}>
      <span>x</span>
    </S.Badge>
  ),
  Button: (p) => <S.Button {...p}>Go</S.Button>,
  ButtonGroup: (p) => (
    <S.ButtonGroup {...p}>
      <S.Button>One</S.Button>
      <S.Button>Two</S.Button>
      <S.Button>Three</S.Button>
    </S.ButtonGroup>
  ),
  Card: (p) => (
    <S.Card title="Title" extra={<a href="#x">More</a>} {...p}>
      Body
    </S.Card>
  ),
  Checkbox: (p) => <S.Checkbox {...p}>Label</S.Checkbox>,
  CheckboxGroup: (p) => <S.CheckboxGroup label="Group" options={opts} {...p} />,
  Chip: (p) => (
    <S.Chip onClose={() => {}} {...p}>
      Chip
    </S.Chip>
  ),
  Calendar: (p) => <S.Calendar {...p} />,
  DatePicker: (p) => <S.DatePicker label="Date" {...p} />,
  Divider: (p) => <S.Divider {...p}>Label</S.Divider>,
  Empty: (p) => <S.Empty description="Nothing" {...p} />,
  Input: (p) => (
    <S.Input
      label="Field"
      startContent={<span>@</span>}
      endContent={<span>.com</span>}
      defaultValue="text"
      {...p}
    />
  ),
  NumberInput: (p) => <S.NumberInput label="Count" defaultValue={2} {...p} />,
  Pagination: (p) => <S.Pagination total={20} defaultPage={10} showControls {...p} />,
  Progress: (p) => <S.Progress value={40} label="Load" showValueLabel {...p} />,
  Radio: (p) => (
    <S.RadioGroup aria-label="r" defaultValue="a">
      <S.Radio value="a" {...p}>
        A
      </S.Radio>
    </S.RadioGroup>
  ),
  RadioGroup: (p) => <S.RadioGroup label="Plan" options={opts} defaultValue="a" {...p} />,
  Select: (p) => (
    <S.Select label="Pick" options={opts} defaultValue="a" clearable searchable {...p} />
  ),
  Skeleton: (p) => <S.Skeleton {...p} />,
  Slider: (p) => <S.Slider label="Vol" defaultValue={30} showValue {...p} />,
  Spinner: (p) => <S.Spinner label="Loading" {...p} />,
  Steps: (p) => (
    <S.Steps
      current={1}
      items={[{ title: "One" }, { title: "Two", description: "d" }, { title: "Three" }]}
      {...p}
    />
  ),
  Switch: (p) => <S.Switch {...p}>Wifi</S.Switch>,
  Tabs: (p) => (
    <S.Tabs aria-label="t" {...p}>
      <S.Tab key="a" id="a" title="A">
        A
      </S.Tab>
      <S.Tab key="b" id="b" title="B">
        B
      </S.Tab>
    </S.Tabs>
  ),
  Textarea: (p) => <S.Textarea label="Notes" defaultValue="hi" {...p} />,
  Tooltip: (p) => (
    <S.Tooltip content="Tip" defaultOpen {...p}>
      <button>t</button>
    </S.Tooltip>
  ),
  Upload: (p) => <S.Upload {...p} />,
  // Wave A
  Stack: (p) => (
    <S.Stack {...p}>
      <span>a</span>
      <span>b</span>
    </S.Stack>
  ),
  Flex: (p) => <S.Flex {...p}>x</S.Flex>,
  Grid: (p) => (
    <S.Grid {...p}>
      <S.GridItem span={2}>a</S.GridItem>
    </S.Grid>
  ),
  Container: (p) => <S.Container {...p}>x</S.Container>,
  Center: (p) => <S.Center {...p}>x</S.Center>,
  Space: (p) => (
    <S.Space split="|" {...p}>
      <span>a</span>
      <span>b</span>
    </S.Space>
  ),
  AspectRatio: (p) => <S.AspectRatio {...p}>x</S.AspectRatio>,
  ScrollArea: (p) => <S.ScrollArea {...p}>x</S.ScrollArea>,
  Splitter: (p) => (
    <S.Splitter {...p}>
      <S.SplitterPanel>a</S.SplitterPanel>
      <S.SplitterPanel>b</S.SplitterPanel>
    </S.Splitter>
  ),
  Affix: (p) => <S.Affix {...p}>x</S.Affix>,
  AppShell: (p) => (
    <S.AppShell header="h" sidebar="s" aside="a" footer="f" {...p}>
      x
    </S.AppShell>
  ),
  Text: (p) => <S.Text {...p}>x</S.Text>,
  Heading: (p) => <S.Heading {...p}>x</S.Heading>,
  Link: (p) => (
    <S.Link href="#a" {...p}>
      x
    </S.Link>
  ),
  Kbd: (p) => <S.Kbd keys={["mod", "K"]} {...p} />,
  Code: (p) => <S.Code {...p}>x</S.Code>,
  CodeBlock: (p) => (
    <S.CodeBlock
      code={"a" + String.fromCharCode(10) + "b"}
      language="ts"
      highlightLines={[1]}
      {...p}
    />
  ),
  Blockquote: (p) => (
    <S.Blockquote cite="c" {...p}>
      x
    </S.Blockquote>
  ),
  Mark: (p) => <S.Mark {...p}>x</S.Mark>,
  List: (p) => (
    <S.List {...p}>
      <S.ListItem>a</S.ListItem>
    </S.List>
  ),
  VisuallyHidden: (p) => <S.VisuallyHidden {...p}>x</S.VisuallyHidden>,
};
