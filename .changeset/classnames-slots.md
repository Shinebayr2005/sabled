---
"sabled": patch
---

New `classNames={{ slot: "..." }}` prop to style the inner parts of a component (HeroUI-style), e.g. `<Input classNames={{ label: "uppercase", input: "font-mono" }} />`. Slots: Input/Textarea (base, label, inputWrapper/textarea, input, startContent, endContent, clearButton, helper, counter), Select (base, label, trigger, value, listbox, option, helper), Checkbox, Radio, RadioGroup, Card (header, body, footer), Modal (backdrop, base, header, title, closeButton, body, footer), Avatar, Badge, Progress, Tooltip (base, content, arrow), and `confirm()` / `message()` options. Modal also gets a `className` prop. Slot types are exported (`InputSlot`, `SelectSlot`, ...).
