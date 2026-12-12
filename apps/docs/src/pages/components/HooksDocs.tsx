import { useState } from "react";
import {
  Button,
  Input,
  Kbd,
  Modal,
  useDebouncedValue,
  useDisclosure,
  useHotkeys,
  useLocalStorage,
  useMediaQuery,
  usePagination,
} from "sabled";
import { CodeBlock, Example, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const DisclosureDemo = () => {
  const [opened, { open, close }] = useDisclosure();
  return (
    <>
      <Button onClick={open}>Open modal</Button>
      <Modal open={opened} onClose={close} title="Hello">
        Opened with useDisclosure.
      </Modal>
    </>
  );
};

const DebounceDemo = () => {
  const [q, setQ] = useState("");
  const slow = useDebouncedValue(q, 400);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Input label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="m-0 text-sm text-ink-muted">
        Searching for: <strong className="text-ink">{slow || "…"}</strong>
      </p>
    </div>
  );
};

const HotkeyDemo = () => {
  const [count, setCount] = useState(0);
  useHotkeys([["shift+j", () => setCount((c) => c + 1)]]);
  return (
    <p className="m-0 text-sm">
      Press <Kbd>Shift</Kbd> + <Kbd>J</Kbd>: pressed {count} times
    </p>
  );
};

const StorageDemo = () => {
  const [n, setN] = useLocalStorage("sabled-docs-count", 0);
  const wide = useMediaQuery("(min-width: 768px)");
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Button size="sm" onClick={() => setN((x) => x + 1)}>
        Saved count: {n}
      </Button>
      <span className="text-ink-muted">
        Reload the page: it stays. Screen is {wide ? "wide" : "narrow"}.
      </span>
    </div>
  );
};

const PaginationDemo = () => {
  const p = usePagination({ total: 20, defaultPage: 7 });
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center gap-1 text-sm">
      <Button size="sm" variant="flat" onClick={p.previous} disabled={p.isFirst}>
        Prev
      </Button>
      {p.range.map((it, i) =>
        typeof it === "number" ? (
          <Button
            key={i}
            size="sm"
            variant={it === p.active ? "solid" : "ghost"}
            color={it === p.active ? "primary" : "default"}
            aria-current={it === p.active ? "page" : undefined}
            onClick={() => p.setPage(it)}
          >
            {it}
          </Button>
        ) : (
          <span key={i} aria-hidden className="px-1 text-ink-muted">
            …
          </span>
        ),
      )}
      <Button size="sm" variant="flat" onClick={p.next} disabled={p.isLast}>
        Next
      </Button>
    </nav>
  );
};

const list: [string, string][] = [
  [
    "useDisclosure(initial?, { onOpen, onClose })",
    "Open/close state: [open, { open, close, toggle, set }].",
  ],
  ["useClipboard({ timeout })", "copy(text), copied, error, reset."],
  ["useMediaQuery(query, serverValue?)", "Whether a media query matches; SSR-safe."],
  ["useReducedMotion()", "True when the user asked for less motion."],
  ["useDebouncedValue(value, ms)", "The value once it stops changing."],
  ["useDebouncedCallback(fn, ms)", "[run, { cancel, flush }]."],
  ["useThrottledCallback(fn, ms)", "Runs at most once per interval, keeps the last call."],
  ["useLocalStorage(key, initial)", "[value, set, remove], JSON, synced across hooks and tabs."],
  ["useHotkeys([[combo, fn]], { allowIn })", "Shortcuts like mod+k; ignored while typing."],
  ["useClickOutside(fn, also?)", "Returns a ref; calls fn on presses outside it."],
  ["useIntersection(options)", "{ ref, entry, inView }."],
  ["useResizeObserver()", "{ ref, width, height }."],
  [
    "usePagination({ total, page, onChange })",
    "Headless pager: range with ellipses, next, previous.",
  ],
  ["useControllable(value, default, onChange)", "Controlled-or-not state, as the components use."],
  ["useFocusTrap(ref, active)", "Keep Tab inside a dialog, restore focus after."],
  ["useDismiss(open, refs, onDismiss)", "Escape and outside press, Escape stops at the top layer."],
  [
    "useFloating(anchor, floating, open, placement)",
    "Position a panel against an anchor, flipping at edges.",
  ],
  ["usePresence(open, exitMs)", "Keep an element mounted for its leave animation."],
  ["useLatest(value)", "A ref that always holds the latest value."],
];

const HooksDocs = () => (
  <div>
    <Section title="Import">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Компонентуудын суурь болсон hook-ууд болон өдөр тутмын туслахууд. <code>sabled</code>
              -ээс, эсвэл зөвхөн hook хэрэгтэй апп бол <code>sabled/hooks</code>-оос import хийнэ
              (компонентын код, CSS байхгүй, бүгд нийлээд 3 kB орчим).
            </>
          }
        >
          The hooks the components are built on, plus everyday helpers. Import them from{" "}
          <code>sabled</code>, or from <code>sabled/hooks</code> in apps that only want hooks (no
          component code or CSS, about 3 kB for all of them).
        </Tx>
      </p>
      <CodeBlock code={`import { useDisclosure, useHotkeys } from "sabled/hooks";`} />
    </Section>
    <Section title="useDisclosure">
      <Example playground="Hooks" code={`const [opened, { open, close }] = useDisclosure();`}>
        <DisclosureDemo />
      </Example>
    </Section>
    <Section title="useDebouncedValue">
      <Example className="w-full" code={`const slow = useDebouncedValue(query, 400);`}>
        <DebounceDemo />
      </Example>
    </Section>
    <Section title="useHotkeys">
      <Example code={`useHotkeys([["shift+j", () => setCount((c) => c + 1)]]);`}>
        <HotkeyDemo />
      </Example>
    </Section>
    <Section title="useLocalStorage and useMediaQuery">
      <Example
        code={`const [n, setN] = useLocalStorage("count", 0);
const wide = useMediaQuery("(min-width: 768px)");`}
      >
        <StorageDemo />
      </Example>
    </Section>
    <Section title="usePagination">
      <Example code={`const p = usePagination({ total: 20 }); // p.range, p.next, p.setPage…`}>
        <PaginationDemo />
      </Example>
    </Section>
    <Section title="All hooks">
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-sunken text-ink-muted">
            <tr>
              <th className="px-4 py-2 font-medium">Hook</th>
              <th className="px-4 py-2 font-medium">What it gives you</th>
            </tr>
          </thead>
          <tbody>
            {list.map(([h, d]) => (
              <tr key={h} className="border-t border-line">
                <td className="px-4 py-2 align-top font-mono text-xs text-ink">{h}</td>
                <td className="px-4 py-2 text-ink-muted">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  </div>
);

export default HooksDocs;
