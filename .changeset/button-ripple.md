---
"sabled": patch
---

Button: rewritten ripple. The wave now starts on press, grows smoothly from the press point to cover the whole button, uses the button's text color (so it fits every color, variant and dark mode) and fades out. Rapid clicking no longer re-renders the button or piles up waves: at most three are alive and older ones fade quickly. Keyboard presses ripple from the center; `prefers-reduced-motion` turns it off. The hover zoom was removed; the press scale is subtler.
