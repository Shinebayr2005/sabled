---
"sabled": patch
---

Inputs: new `onValueChange` on Input, Textarea (text) and Checkbox (checked boolean), and `onClear` on Input. The Input clear button now sends a real change event (it used to pass a fake `{ target: { value: "" } }` object, so `e.target.name` was undefined) and returns focus to the field.
