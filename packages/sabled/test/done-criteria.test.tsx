// "Done" criteria that apply to every component: forwardRef reaches a DOM
// element, and the shared naming (isClearable, onValueChange, options) holds.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { axeViolations } from "./axe";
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
  Empty,
  Input,
  Modal,
  NumberInput,
  Pagination,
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
  Tabs,
  Textarea,
  Tree,
  Upload,
} from "../src";

type AnyRef = React.Ref<never>;
const cases: Array<[string, (ref: AnyRef) => React.ReactElement]> = [
  [
    "Accordion",
    (ref) => (
      <Accordion ref={ref}>
        <AccordionItem id="a" title="A">
          x
        </AccordionItem>
      </Accordion>
    ),
  ],
  ["Alert", (ref) => <Alert ref={ref} title="Hi" />],
  ["Avatar", (ref) => <Avatar ref={ref} name="Ada" />],
  [
    "AvatarGroup",
    (ref) => (
      <AvatarGroup ref={ref}>
        <Avatar name="A" />
      </AvatarGroup>
    ),
  ],
  ["Badge", (ref) => <Badge ref={ref} content="1" />],
  ["Button", (ref) => <Button ref={ref}>Go</Button>],
  [
    "ButtonGroup",
    (ref) => (
      <ButtonGroup ref={ref}>
        <Button>A</Button>
      </ButtonGroup>
    ),
  ],
  ["Calendar", (ref) => <Calendar ref={ref} aria-label="Date" />],
  ["Card", (ref) => <Card ref={ref}>x</Card>],
  ["Checkbox", (ref) => <Checkbox ref={ref}>Ok</Checkbox>],
  ["CheckboxGroup", (ref) => <CheckboxGroup ref={ref} label="G" options={["a"]} />],
  ["Chip", (ref) => <Chip ref={ref}>Tag</Chip>],
  ["DatePicker", (ref) => <DatePicker ref={ref} label="Due" />],
  ["Divider", (ref) => <Divider ref={ref} />],
  [
    "Drawer",
    (ref) => (
      <Drawer ref={ref} isOpen onClose={() => {}} title="D">
        x
      </Drawer>
    ),
  ],
  ["Empty", (ref) => <Empty ref={ref} />],
  ["Input", (ref) => <Input ref={ref} aria-label="I" />],
  [
    "Modal",
    (ref) => (
      <Modal ref={ref} isOpen onClose={() => {}} title="M">
        x
      </Modal>
    ),
  ],
  ["NumberInput", (ref) => <NumberInput ref={ref} label="Q" />],
  ["Pagination", (ref) => <Pagination ref={ref} total={3} />],
  ["Progress", (ref) => <Progress ref={ref} value={1} aria-label="p" />],
  [
    "Radio",
    (ref) => (
      <Radio ref={ref} value="a">
        A
      </Radio>
    ),
  ],
  ["RadioGroup", (ref) => <RadioGroup ref={ref} label="R" options={["a"]} />],
  ["Select", (ref) => <Select ref={ref} aria-label="S" options={[]} />],
  ["Skeleton", (ref) => <Skeleton ref={ref} />],
  ["Slider", (ref) => <Slider ref={ref} label="V" />],
  ["Spinner", (ref) => <Spinner ref={ref} />],
  ["Steps", (ref) => <Steps ref={ref} items={[{ title: "A" }]} />],
  ["Switch", (ref) => <Switch ref={ref}>On</Switch>],
  [
    "Tabs",
    (ref) => (
      <Tabs ref={ref} aria-label="T">
        <Tab id="a" title="A">
          x
        </Tab>
      </Tabs>
    ),
  ],
  ["Textarea", (ref) => <Textarea ref={ref} aria-label="T" />],
  ["Tree", (ref) => <Tree ref={ref} aria-label="T" data={[{ key: "a", label: "A" }]} />],
  ["Upload", (ref) => <Upload ref={ref} />],
];

describe("forwardRef", () => {
  it.each(cases)("%s forwards its ref to a DOM element", (_name, make) => {
    const ref = createRef<HTMLElement>();
    render(make(ref as AnyRef));
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
});

describe("axe", () => {
  it.each(cases)("%s has no axe violations", async (_name, make) => {
    render(make(createRef<HTMLElement>() as AnyRef));
    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe("shared naming", () => {
  it("Checkbox takes its label from children", () => {
    render(<Checkbox>Accept</Checkbox>);
    expect(screen.getByRole("checkbox", { name: "Accept" })).toBeInTheDocument();
  });

  it("Input isClearable is the same as clearable", () => {
    const onClear = vi.fn();
    render(<Input aria-label="Name" defaultValue="x" isClearable onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("CheckboxGroup options render checkboxes and onValueChange fires", () => {
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup
        label="Toppings"
        options={["Cheese", { value: "ham", label: "Ham", isDisabled: true }]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Ham" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Cheese" }));
    expect(onValueChange).toHaveBeenCalledWith(["Cheese"]);
  });
});
