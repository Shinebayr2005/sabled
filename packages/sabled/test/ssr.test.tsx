// @vitest-environment node
// "Done" criterion: SSR safe. Every public component renders to a string on
// the server (no window / document) without throwing.
import React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Accordion,
  AccordionItem,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Checkbox,
  CheckboxGroup,
  Chip,
  DatePicker,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  NumberInput,
  Pagination,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Steps,
  Switch,
  Tab,
  Table,
  Tabs,
  Textarea,
  Tooltip,
  Tree,
  Upload,
} from "../src";
import * as S from "../src";
import { waveB } from "./wave-b-cases";
import { waveC } from "./wave-c-cases";
import { waveD, waveDNoRef } from "./wave-d-cases";

const cases: Array<[string, React.ReactElement]> = [
  [
    "Accordion",
    <Accordion key="a">
      <AccordionItem id="a" title="A">
        x
      </AccordionItem>
    </Accordion>,
  ],
  ["Alert", <Alert title="Hi" />],
  ["Avatar", <Avatar name="Ada Lovelace" />],
  [
    "AvatarGroup",
    <AvatarGroup max={1}>
      <Avatar name="A" />
      <Avatar name="B" />
    </AvatarGroup>,
  ],
  [
    "Badge",
    <Badge content="3">
      <span>x</span>
    </Badge>,
  ],
  ["Button", <Button>Go</Button>],
  [
    "ButtonGroup",
    <ButtonGroup>
      <Button>A</Button>
      <Button>B</Button>
    </ButtonGroup>,
  ],
  ["Calendar", <Calendar aria-label="Date" />],
  [
    "Card",
    <Card title="T" extra="E">
      Body
    </Card>,
  ],
  ["Checkbox", <Checkbox>Ok</Checkbox>],
  [
    "CheckboxGroup",
    <CheckboxGroup label="G">
      <Checkbox value="a">a</Checkbox>
    </CheckboxGroup>,
  ],
  ["Chip", <Chip>Tag</Chip>],
  ["DatePicker", <DatePicker label="Due" />],
  ["Divider", <Divider />],
  [
    "Drawer",
    <Drawer open onClose={() => {}} title="D">
      x
    </Drawer>,
  ],
  [
    "Dropdown",
    <Dropdown items={[{ key: "a", label: "A" }]}>
      <Button>Menu</Button>
    </Dropdown>,
  ],
  ["Empty", <Empty />],
  [
    "Form",
    <Form>
      <Input name="n" label="Name" />
    </Form>,
  ],
  ["Input", <Input label="Name" clearable />],
  [
    "Modal",
    <Modal open onClose={() => {}} title="M">
      x
    </Modal>,
  ],
  ["NumberInput", <NumberInput label="Qty" defaultValue={1} />],
  ["Pagination", <Pagination total={5} />],
  [
    "Popover",
    <Popover content="c">
      <Button>Open</Button>
    </Popover>,
  ],
  ["Progress", <Progress value={30} aria-label="p" />],
  ["Radio", <RadioGroup label="R" options={["a", "b"]} />],
  ["Radio (alone)", <Radio value="a">A</Radio>],
  ["Select", <Select aria-label="S" options={[{ value: "a", label: "A" }]} />],
  ["Skeleton", <Skeleton lines={2} />],
  ["Slider", <Slider label="V" defaultValue={20} />],
  ["Spinner", <Spinner label="Wait" />],
  ["Steps", <Steps items={[{ title: "A" }, { title: "B" }]} current={0} />],
  ["Switch", <Switch>On</Switch>],
  ["Table", <Table aria-label="T" columns={[{ key: "n", title: "N" }]} data={[{ n: "x" }]} />],
  [
    "Tabs",
    <Tabs aria-label="T">
      <Tab id="a" title="A">
        x
      </Tab>
    </Tabs>,
  ],
  ["Textarea", <Textarea label="Note" maxRows={4} clearable defaultValue="x" />],
  [
    "Tooltip",
    <Tooltip content="tip">
      <button>t</button>
    </Tooltip>,
  ],
  ["Tree", <Tree aria-label="T" data={[{ key: "a", label: "A" }]} />],
  ["Upload", <Upload />],
  // Wave A
  ["Stack", <S.Stack divider={<S.Divider />}>a{"b"}</S.Stack>],
  ["Flex", <S.Flex gap="md">x</S.Flex>],
  [
    "Grid",
    <S.Grid cols={{ base: 1, md: 2 }}>
      <S.GridItem span="full">a</S.GridItem>
    </S.Grid>,
  ],
  ["Container", <S.Container>x</S.Container>],
  ["Center", <S.Center>x</S.Center>],
  ["Space", <S.Space split="|">ab</S.Space>],
  ["AspectRatio", <S.AspectRatio>x</S.AspectRatio>],
  ["ScrollArea", <S.ScrollArea aria-label="s">x</S.ScrollArea>],
  [
    "Splitter",
    <S.Splitter>
      <S.SplitterPanel>a</S.SplitterPanel>
      <S.SplitterPanel>b</S.SplitterPanel>
    </S.Splitter>,
  ],
  ["Affix", <S.Affix>x</S.Affix>],
  [
    "AppShell",
    <S.AppShell header="h" sidebar="s">
      x
    </S.AppShell>,
  ],
  ["Text", <S.Text copyable>x</S.Text>],
  ["Heading", <S.Heading level={1}>x</S.Heading>],
  [
    "Link",
    <S.Link href="/" external>
      x
    </S.Link>,
  ],
  ["Kbd", <S.Kbd keys={["mod", "K"]} />],
  ["Code", <S.Code>x</S.Code>],
  ["CodeBlock", <S.CodeBlock code="a" lineNumbers />],
  [
    "Blockquote",
    <S.Blockquote cite="c" icon>
      x
    </S.Blockquote>,
  ],
  ["Mark", <S.Mark>x</S.Mark>],
  [
    "List",
    <S.List>
      <S.ListItem>a</S.ListItem>
    </S.List>,
  ],
  ["VisuallyHidden", <S.VisuallyHidden>x</S.VisuallyHidden>],
];

cases.push(...Object.entries(waveB).map(([n, f]) => [n, f({})] as [string, React.ReactElement]));
cases.push(...Object.entries(waveC).map(([n, f]) => [n, f({})] as [string, React.ReactElement]));
cases.push(
  ...Object.entries({ ...waveD, ...waveDNoRef }).map(
    ([n, f]) => [n, f({})] as [string, React.ReactElement],
  ),
);

describe("SSR", () => {
  it("runs without a DOM", () => {
    expect(typeof document).toBe("undefined");
  });

  it.each(cases)("%s renders on the server", (_name, ui) => {
    expect(() => renderToString(ui)).not.toThrow();
  });
});
