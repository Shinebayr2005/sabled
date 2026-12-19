---
"sabled": patch
---

Phones: on a touch-first screen, text fields use at least 16px, so iOS Safari no longer zooms the page in when a field takes focus (desktop keeps 14px). Side drawers leave a 3rem strip of page beside them on narrow screens, so a tap outside can close them. After a tap in Safari, which does not focus the pressed button, closing a Modal, Drawer or other dialog returns focus to the control that opened it instead of the page. Browser tests now also run on Pixel 7 (Chromium) and iPhone 15 (WebKit) emulation.
