---
"sabled": patch
---

Spinner: now announced to screen readers (`role="status"`, named "Loading" unless it has a visible `label`; change with `aria-label`). It can wrap content like antd's Spin: `<Spinner spinning={loading}>…</Spinner>` dims the content, makes it inert and centres the spinner over it. `delay` waits before showing, so quick loads don't flash a spinner.
