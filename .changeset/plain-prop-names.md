---
"sabled": minor
---

Prop names now follow HTML and the most used React libraries (MUI, Ant Design, Mantine, Radix, Chakra): boolean props have no `is` prefix. The old names still work until 1.0 and log one warning per prop in development, never in production.

| Old (deprecated)                                               | New                                       |
| -------------------------------------------------------------- | ----------------------------------------- |
| `isDisabled`, `isRequired`, `isReadOnly`, `isInvalid`          | `disabled`, `required`, `readOnly`, `invalid` |
| `isLoading`, `isClearable`, `isOpen`                           | `loading`, `clearable`, `open`            |
| Switch `isSelected`, `defaultSelected`                         | `checked`, `defaultChecked`               |
| `isCompact`, `isStriped`, `isBordered`, `isClosable`, `isVisible` | `compact`, `striped`, `bordered`, `closable`, `visible` |
| Card `isHoverable`, `isPressable`, `isBlurred`, `isFooterBlurred` | `hoverable`, `pressable`, `blurred`, `footerBlurred` |
| Button `isIconOnly`, ButtonGroup `isAttached`, AvatarGroup `isGrid` | `iconOnly`, `attached`, `grid`         |
| Badge `isDot`, `isInvisible`, `isOneChar`                      | `dot`, `invisible`, `oneChar`             |
| Progress `isIndeterminate`, Skeleton `isLoaded`, Table `isHeaderSticky` | `indeterminate`, `loaded`, `stickyHeader` |
| Select and Checkbox `error`, `helperText`, `errorText`         | `invalid`, `description`, `errorMessage`  |
| message() `rounded`                                            | `radius`                                  |
| `size="small" / "medium" / "large" / "xlarge"`                 | `size="sm" / "md" / "lg" / "xl"`          |
| `isDisabled` on items (Dropdown, Tree, Steps, options)         | `disabled`                                |

`isDateUnavailable` keeps its name: it is a function, not a flag. Modal and Drawer take `open` instead of the required `isOpen`.
