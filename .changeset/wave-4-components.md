---
"sabled": minor
---

New components: Form, Table, DatePicker (with a standalone Calendar), Steps and Tree, plus CheckboxGroup, AvatarGroup and ButtonGroup.

- Form validates on submit using the browser's own checks, shown as field messages, plus your `validate()` and server `validationErrors`; it focuses the first problem and submit buttons show loading during an async `onSubmit`. Fields read their error by `name`; custom fields can use `useFormField()`.
- Select gains `name`, `isRequired` and `errorMessage`; RadioGroup's `isRequired` now reaches its radios.
- Avatars that show initials are named for screen readers, and success/warning initials meet contrast.
