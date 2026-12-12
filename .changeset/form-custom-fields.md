---
"sabled": patch
---

Custom fields now behave like native ones inside a `<Form>`:

- `required` works on Combobox, Autocomplete, DatePicker, TimePicker, DateTimePicker, MonthPicker, DateRangePicker, ColorInput, Cascader, TreeSelect, TagsInput and PinInput: an empty one blocks the submit and shows its message, like Input and Select already did. PinInput also shows the Form's errors.
- Reset (`type="reset"` or `form.reset()`) puts every custom field back to its default, not just the native inputs.
- NumberInput submits the plain number (`1000`, not `1,000`), and an empty single TreeSelect submits `""` instead of leaving its name out.
- A disabled field is left out of the submitted values, like a disabled native input.
