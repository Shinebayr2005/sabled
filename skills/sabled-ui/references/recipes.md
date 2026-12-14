# Sabled interaction recipes

Look up each named export and check its signatures against the installed version before composing these flows. Retain the app's language, loading states and error handling.

| Request                 | Start with                                                                                                 | Test the result                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Searchable multi-select | Select with searchable and multiple. Keep one array and bind onValueChange once.                           | Select two options with the keyboard and remove one.       |
| Billing settings        | Switch with checked and onValueChange. Disable the submit action while saving.                             | Toggle with Space and verify the submitted boolean.        |
| Approval                | Button and confirm. Await the decision and handle errors before showing message.success.                   | Escape must leave the record unchanged.                    |
| Account form            | Input with label, value and onValueChange. Use the returned invalid and errorMessage props when supported. | Submit an invalid email and correct it.                    |
| Editable rows           | DataTable with stable record keys. Keep a draft separate from the persisted row.                           | Cancel an edit after sorting. Check the original row.      |
| Accessible menu         | Dropdown with a named button and menu items from its example.                                              | Open using the keyboard, navigate and dismiss with Escape. |
| SSR dashboard           | Card, Progress and LineChart with deterministic labels and values.                                         | Render on the server, hydrate and check console errors.    |
| Filter preferences      | CheckboxGroup with a string array. Keep onChange and onValueChange aliases from duplicating writes.        | Check and uncheck the same option.                         |
| Details dialog          | Modal and useDisclosure. Connect the open flag to the hook and route dismissal to close.                   | Open, dismiss and immediately reopen. Check focus return.  |
| Single plan selection   | RadioGroup and RadioCard with stable string values.                                                        | Move selection with arrows. Verify one selected radio.     |

For a missing export such as useForm, inspect the available form components and hooks. Do not substitute useFormField for a form controller. When callback types differ between releases, typecheck a minimal example with the installed package before editing the full screen.
