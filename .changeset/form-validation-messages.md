---
"sabled": patch
---

Form fields explain what is wrong instead of showing the browser's bubble: "Enter email", "Add an “@” (e.g. name@example.com)", "Use at least 8 characters (now 5)", in English or Mongolian by the page's `lang`. Invalid fields shake briefly (not with reduced motion) and the first one is focused, in `<Form>` and in a plain `<form>`. A field's own `errorMessage` replaces the built-in wording.
