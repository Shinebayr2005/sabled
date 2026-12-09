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
};
