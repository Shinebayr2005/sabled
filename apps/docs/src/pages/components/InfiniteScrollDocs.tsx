import { useState } from "react";
import { InfiniteScroll } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const InfiniteScrollDocs = () => {
  const [rows, setRows] = useState(12);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хайрцгийг гүйлгээрэй: төгсгөлд хүрэхээс өмнө дараагийн хуудас ачаалагдана. Keyboard
                хэрэглэгч төгсгөлд Tab хийхэд “Load more” товч гарч, амжилтгүй ачаалалт дахин
                оролдох товч харуулна.
              </>
            }
          >
            Scroll the box: the next page loads before you reach the end. Keyboard users get a “Load
            more” button when they Tab to the end, and a failed load shows a retry.
          </Tx>
        </p>
        <Example
          playground="InfiniteScroll"
          className="w-full"
          code={`<InfiniteScroll hasMore={hasMore} onLoadMore={fetchNext} endMessage="You're all caught up">\n  {posts.map(…)}\n</InfiniteScroll>`}
        >
          {(previewProps) => (
            <>
              <div
                id="infinite-demo"
                className="h-80 w-full max-w-md overflow-auto rounded-xl border border-line"
              >
                <InfiniteScroll
                  root={() => document.getElementById("infinite-demo")}
                  hasMore={rows < 48}
                  onLoadMore={() =>
                    new Promise<void>((ok) => setTimeout(() => (setRows((r) => r + 12), ok()), 700))
                  }
                  endMessage="You're all caught up"
                  {...previewProps}
                >
                  <ul className="m-0 list-none p-0">
                    {Array.from({ length: rows }, (_, i) => (
                      <li key={i} className="border-b border-line px-4 py-3 text-sm">
                        <div className="font-medium">Post {i + 1}</div>
                        <div className="text-ink-muted">A short summary of the post goes here.</div>
                      </li>
                    ))}
                  </ul>
                </InfiniteScroll>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="InfiniteScroll" />
      </Section>
    </div>
  );
};

export default InfiniteScrollDocs;
