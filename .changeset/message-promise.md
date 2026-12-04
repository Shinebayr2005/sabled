---
"sabled": minor
---

Message: new `message.loading()`, `message.update(id, patch)` and `message.promise(promise, { loading, success, error })`. Ids returned by `message.*()` are now always the real id (queued messages used to return a guess). `dismiss`, `dismissAll` and `clear` close messages without firing `onDismiss`, and also drop queued messages. Error messages are announced with `role="alert"`, others with `role="status"`.
