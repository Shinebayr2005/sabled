# Agent evaluation

Written by `npm run report:agent` from [agent-eval.json](agent-eval.json). Do not edit by hand.

Coding agents get the same 20 product tasks with the Sabled skill and without it, in English and Mongolian. Each answer is one try, without retries.

- **Compiles**: strict TypeScript, no `any`, no suppressed errors, imports only from react and sabled.
- **Works**: a browser test uses the component with the mouse and keyboard and checks what it sends.
- **Invented API**: type errors that name a prop, export or member Sabled does not have.

| Agent                        | Skill   | Language | Sabled | Compiles | Works | Invented API |
| ---------------------------- | ------- | -------- | ------ | -------- | ----- | ------------ |
| claude 2.1.357 (Claude Code) | with    | en       | 0.9.30 | 20/20    | 20/20 | 0            |
| claude 2.1.357 (Claude Code) | with    | mn       | 0.9.30 | 20/20    | 20/20 | 0            |
| claude 2.1.357 (Claude Code) | without | en       | 0.9.30 | 11/20    | 9/20  | 15           |
| claude 2.1.357 (Claude Code) | without | mn       | 0.9.30 | 11/20    | 9/20  | 21           |
| codex codex-cli 0.177.4      | with    | en       | 0.9.14 | 3/3      | 3/3   | 0            |
| codex codex-cli 0.177.4      | with    | mn       | 0.9.14 | 3/3      | 3/3   | 0            |

## Run it

```sh
npm ci && npm run build
npm run bench:agent -- claude en all current   # or codex; mn; none for no skill
npm run grade:agent -- --latest
npm run report:agent
```

## Tasks

1. Add a searchable multi-city field for Ulaanbaatar (11), Darkhan (22) and Erdenet (33). Preselect 11. Pass the selected numeric IDs to saveCities on save.
2. Wire the orders page to the provided orders API. Add pagination, search, sorting by amount and retry. A late response must never replace newer results. Keep the New order button on first load.
3. Add order approval with confirmation. Cancel must leave the record unchanged. Prevent duplicate submissions, support retry after failure and show success only after the server accepts the update.
4. Build a sign-up form with email, password, an accept-the-terms checkbox and a Create account button. The email needs an @, the password 8 or more characters, and the terms must be accepted. Show each problem on its field and call register only when everything passes.
5. Show the users in a table with a search box that filters by name, ignoring case. Show "No users" when nothing matches.
6. Add an email-notifications switch and a Save button that is disabled until something changed, and again after saving.
7. Make an account page with Profile, Billing and Security tabs, each panel with its own heading.
8. A Rename button opens a modal with the current name filled in. Save passes the trimmed name to rename; Cancel calls nothing.
9. Add a due-date picker that opens on January 2026 and a Save button that passes the picked day to save as "YYYY-MM-DD" in the user's own time zone.
10. An Export button that shows loading while exportData runs and cannot start twice. Notify "Export ready" on success and "Export failed" on failure.
11. Add a quantity field from 1 to 10 and an Add to cart button.
12. Paginate 5 pages with previous and next buttons and show "Page N of 5" below.
13. Build an FAQ accordion with Shipping, Returns and Payments, one open at a time.
14. An Actions button opens a menu with Edit, Duplicate and Delete; choosing one calls act with its key.
15. A three-step checkout (Cart, Shipping, Payment) with Back and Next and the text "Step N of 3".
16. A tags field with no duplicates and at most 3 tags; Save passes them to save.
17. A Filters button opens a drawer with an Only active checkbox; Apply calls apply and closes it.
18. A plan radio group (Free, Pro, Team) with Free selected; Continue passes the choice to choose.
19. A volume slider from 0 to 100 starting at 50, with "Volume: N%" beside it.
20. A 5-star rating with nothing chosen and a Submit button that is disabled until a rating is picked.
