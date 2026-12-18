// Idiomatic Button, Input and Select markup for each library, shared by the
// render and SSR benchmarks.
// Idiomatic markup for each scenario. `i` is the copy, `k` changes the labels
// for the update run.
export const LIBS = {
  sabled: {
    head: `import { Button, Input, Select } from "sabled";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" options={OPTIONS} />`,
  },
  antd: {
    head: `import { Button, Input, Select } from "antd";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" options={OPTIONS} style={{ width: 200 }} />`,
  },
  mantine: {
    head: `import "@mantine/core/styles.css";\nimport { Button, MantineProvider, Select, TextInput } from "@mantine/core";`,
    wrap: `(el) => <MantineProvider>{el}</MantineProvider>`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<TextInput aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" data={OPTIONS} />`,
  },
  heroui: {
    head: `import "./heroui.css";\nimport { Button, Input, ListBox, Select } from "@heroui/react";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" placeholder="Fruit">
      <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
      <Select.Popover>
        <ListBox>{OPTIONS.map((o) => <ListBox.Item key={o.value} id={o.value} textValue={o.label}>{o.label}</ListBox.Item>)}</ListBox>
      </Select.Popover>
    </Select>`,
  },
  mui: {
    head: `import { Button, MenuItem, Select, TextField } from "@mui/material";`,
    wrap: `(el) => el`,
    button: `<Button variant="contained">Save {i + k}</Button>`,
    input: `<TextField size="small" label="Name" />`,
    select: `<Select size="small" value="" displayEmpty inputProps={{ "aria-label": "Fruit" }}>
      {OPTIONS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </Select>`,
  },
};
