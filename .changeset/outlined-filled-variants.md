---
"sabled": minor
---

Variant names follow MUI and Ant Design. Old values still work until 1.0 and warn once in development; the look doesn't change.

| Where                                                                                             | Old (deprecated)                 | New                          |
| ------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------- |
| Button, ButtonGroup, Badge, Chip, Card, Alert, Accordion, Tabs, Pagination, Progress, Tooltip, confirm() | `bordered`                       | `outlined`                   |
| Input, Textarea, NumberInput, DatePicker                                                          | `flat`, `bordered`               | `filled`, `outlined`         |
| Select                                                                                            | `standard`, `ghost`              | `underlined`, `borderless`   |
| Radio, RadioGroup                                                                                 | `bordered`, `soft`, `outline-filled` | `outlined`, `light`, `solid` |

Radio's `soft` and `outline-filled` looked almost the same as `light` and `solid`, so they now render as those. Input's default variant is `filled` (same look as before). `flat` on Button, Chip and the other non-field components keeps its name.
