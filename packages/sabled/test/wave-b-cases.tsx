import NativeSelect from "../src/components/native-select/NativeSelect";
// Wave B samples shared by the behaviour, class-matrix and SSR tests.
import React from "react";
import * as S from "../src";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
export const waveB: Record<string, (p: P) => React.ReactElement> = {
  CloseButton: (p) => <S.CloseButton {...p} />,
  CopyButton: (p) => <S.CopyButton value="x" {...p} />,
  Toggle: (p) => (
    <S.Toggle aria-label="Bold" {...p}>
      B
    </S.Toggle>
  ),
  ToggleGroup: (p) => (
    <S.ToggleGroup aria-label="Align" defaultValue="l" {...p}>
      <S.ToggleGroupItem value="l">Left</S.ToggleGroupItem>
      <S.ToggleGroupItem value="r">Right</S.ToggleGroupItem>
    </S.ToggleGroup>
  ),
  SegmentedControl: (p) => (
    <S.SegmentedControl aria-label="View" options={["Day", "Week", "Month"]} {...p} />
  ),
  CheckboxCard: (p) => <S.CheckboxCard title="Pro" description="All features" {...p} />,
  RadioCard: (p) => (
    <S.RadioGroup label="Plan" defaultValue="a">
      <S.RadioCard value="a" title="Basic" {...p} />
      <S.RadioCard value="b" title="Pro" {...p} />
    </S.RadioGroup>
  ),
  ChipGroup: (p) => <S.ChipGroup aria-label="Tags" options={["React", "Vue"]} {...p} />,
  Fieldset: (p) => (
    <S.Fieldset legend="Address" description="Where we ship" {...p}>
      <S.Input label="City" />
    </S.Fieldset>
  ),
  InputGroup: (p) => (
    <S.InputGroup aria-label="Website" {...p}>
      <S.InputAddon>https://</S.InputAddon>
      <S.Input aria-label="Domain" />
    </S.InputGroup>
  ),
  FloatButton: (p) => <S.FloatButton aria-label="Help" icon="?" {...p} />,
  FloatButtonGroup: (p) => (
    <S.FloatButtonGroup trigger defaultOpen {...p}>
      <S.FloatButton aria-label="Chat" icon="c" />
    </S.FloatButtonGroup>
  ),
  SearchInput: (p) => <S.SearchInput aria-label="Search docs" {...p} />,
  PinInput: (p) => <S.PinInput label="Code" length={4} {...p} />,
  Rating: (p) => <S.Rating defaultValue={3} {...p} />,
  Editable: (p) => <S.Editable defaultValue="Title" {...p} />,
  NativeSelect: (p) => (
    <NativeSelect
      label="Country"
      options={["Mongolia", { group: "Asia", options: ["Japan"] }]}
      {...p}
    />
  ),
  TagsInput: (p) => <S.TagsInput label="Tags" defaultValue={["a"]} {...p} />,
  Combobox: (p) => <S.Combobox label="Fruit" options={["Apple", "Banana"]} {...p} />,
  Autocomplete: (p) => <S.Autocomplete label="City" options={["Paris", "Rome"]} {...p} />,
  Mentions: (p) => <S.Mentions label="Comment" options={["ana", "bat"]} {...p} />,
  TreeSelect: (p) => (
    <S.TreeSelect
      label="Folder"
      data={[{ key: "a", label: "A", children: [{ key: "a1", label: "A1" }] }]}
      {...p}
    />
  ),
  Cascader: (p) => (
    <S.Cascader
      label="Place"
      options={[{ value: "mn", label: "Mongolia", children: [{ value: "ub", label: "UB" }] }]}
      {...p}
    />
  ),
  Transfer: (p) => <S.Transfer options={["a", "b", "c"]} defaultValue={["b"]} {...p} />,
  TimePicker: (p) => <S.TimePicker label="Start" defaultValue="09:30" {...p} />,
  DateRangePicker: (p) => (
    <S.DateRangePicker
      label="Stay"
      defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) }}
      {...p}
    />
  ),
  DateTimePicker: (p) => (
    <S.DateTimePicker label="Meeting" defaultValue={new Date(2026, 0, 5, 14, 30)} {...p} />
  ),
  MonthPicker: (p) => <S.MonthPicker label="Month" defaultValue={new Date(2026, 2, 1)} {...p} />,
  YearPicker: (p) => <S.YearPicker label="Year" defaultValue={new Date(2026, 0, 1)} {...p} />,
  ColorPicker: (p) => <S.ColorPicker alpha swatches={["#ff0000", "#00ff00"]} {...p} />,
  ColorInput: (p) => <S.ColorInput label="Brand" defaultValue="#6366f1" {...p} />,
  AngleSlider: (p) => <S.AngleSlider defaultValue={45} marks={45} {...p} />,
};
