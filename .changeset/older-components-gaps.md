---
"sabled": minor
---

The older components catch up with antd and HeroUI.

- Card, Avatar, Badge, Progress, Spinner and Select forward their ref.
- Card: `title`, `extra`, `cover`, `isLoading` and `isDisabled`. `onClick` now receives the event.
- Avatar: `icon` and `getInitials`. A new `src` is tried again after an earlier image failed, and initials handle extra spaces.
- Spinner: `classNames`.
- Textarea: `isClearable` / `onClear`. With `maxRows` it grows with the text between `minRows` and `maxRows`. `label`, `description` and `errorMessage` accept nodes.
- RadioGroup: an `options` list and `onValueChange`.
- Select: `onValueChange`, `onOpenChange`, `maxTagCount`, and Home/End in the list.
- confirm(): `title` and `content` accept nodes. New `maskClosable` and `showCancel`.
- message(): `key` updates a message that is already showing instead of adding another.
