import { useRef } from "react";
import { Avatar, Button, VirtualList, type VirtualListHandle } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const names = ["Ana Bat", "Bold Erdene", "Saraa Dorj", "Temuulen Gan", "Nomin Od", "Khulan Bayar"];

const VirtualListDocs = () => {
  const list = useRef<VirtualListHandle>(null);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                100,000 мөр, DOM-д нэг удаад 20 орчим. Мөрүүд дурын өндөртэй байж болно: render
                хийгдэхдээ хэмжигдэнэ. Хайрцаг focus авах боломжтой тул сум товч, Page Down
                гүйлгэнэ.
              </>
            }
          >
            100,000 rows, about 20 in the DOM at a time. Rows can be any height: they are measured
            as they render. The box is focusable, so arrow keys and Page Down scroll it.
          </Tx>
        </p>
        <Example
          playground="VirtualList"
          className="w-full"
          code={`<VirtualList count={100000} itemHeight={56} height={360} aria-label="Contacts">\n  {(i) => <ContactRow index={i} />}\n</VirtualList>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full max-w-md flex-col gap-3">
                <div className="flex gap-2">
                  <Button size="sm" variant="flat" onClick={() => list.current?.scrollToIndex(0)}>
                    Top
                  </Button>
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={() => list.current?.scrollToIndex(50000, "center")}
                  >
                    Row 50,000
                  </Button>
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={() => list.current?.scrollToIndex(99999)}
                  >
                    Last
                  </Button>
                </div>
                <VirtualList
                  ref={list}
                  count={100000}
                  itemHeight={56}
                  height={360}
                  aria-label="Contacts"
                  className="rounded-xl border border-line"
                  {...previewProps}
                >
                  {(i) => (
                    <div className="flex items-center gap-3 border-b border-line px-3 py-2">
                      <Avatar size="sm" name={names[i % names.length]} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">
                          {names[i % names.length]}
                        </div>
                        <div className="text-xs text-ink-muted">
                          Contact #{(i + 1).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )}
                </VirtualList>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="VirtualList" />
      </Section>
    </div>
  );
};

export default VirtualListDocs;
