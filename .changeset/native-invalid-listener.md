---
"sabled": patch
---

Input, Textarea and NativeSelect in a plain `<form>` no longer attach a native `input` listener to clear their validation message: their own change handler already clears it, so each field now carries one listener fewer.
