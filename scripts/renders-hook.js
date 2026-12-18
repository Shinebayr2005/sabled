// A minimal React DevTools hook for scripts/check-renders.mjs. Imported before
// React so React registers with it, it counts the components that rendered
// (PerformedWork) in every commit.
const COMPONENT_TAGS = new Set([0, 1, 11, 14, 15]);
const PERFORMED_WORK = 1;
const counts = new Map();
const nameOf = (fiber) => {
  const type = fiber.type?.type ?? fiber.type?.render ?? fiber.type;
  return type?.displayName || type?.name || "Anonymous";
};
const count = (fiber) => {
  if (!COMPONENT_TAGS.has(fiber.tag)) return;
  const name = nameOf(fiber);
  counts.set(name, (counts.get(name) ?? 0) + 1);
};
// Every component in a newly mounted subtree rendered.
const mounted = (fiber) => {
  for (let f = fiber; f; f = f.sibling) {
    count(f);
    if (f.child) mounted(f.child);
  }
};
// As React DevTools does: a subtree whose child list was reused bailed out and
// keeps stale flags, so only descend where the children changed.
const updated = (next, prev) => {
  if (next.child === prev.child) return;
  for (let f = next.child; f; f = f.sibling) {
    const before = f.alternate;
    if (!before) {
      count(f);
      if (f.child) mounted(f.child);
      continue;
    }
    if (f.flags & PERFORMED_WORK) count(f);
    updated(f, before);
  }
};
let renderers = 0;
window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
  supportsFiber: true,
  isDisabled: false,
  renderers: new Map(),
  inject(renderer) {
    this.renderers.set(++renderers, renderer);
    return renderers;
  },
  onCommitFiberRoot(_id, root) {
    const next = root.current;
    if (next.alternate) updated(next, next.alternate);
    else mounted(next.child);
  },
  onCommitFiberUnmount() {},
  onPostCommitFiberRoot() {},
  checkDCE() {},
};
window.RENDERS = {
  reset: () => counts.clear(),
  read: () => Object.fromEntries([...counts].sort((a, b) => b[1] - a[1])),
};
