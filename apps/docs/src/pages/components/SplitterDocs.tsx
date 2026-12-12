import { useState } from "react";
import { Splitter, SplitterPanel } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Pane = ({ children }: { children: string }) => (
  <div className="flex h-full items-center justify-center px-1 text-center text-sm [overflow-wrap:anywhere] text-ink-muted">
    {children}
  </div>
);

const SplitterDocs = () => {
  const [sizes, setSizes] = useState([30, 70]);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>Шугамыг чирэх эсвэл Tab-аар focus хийгээд сум товч ашиглана (том алхамд Shift).</>
            }
          >
            Drag the line, or focus it with Tab and use the arrow keys (Shift for bigger steps).
          </Tx>
        </p>
        <Example
          playground="Splitter"
          className="w-full"
          code={`<Splitter className="h-56">
  <SplitterPanel defaultSize={30} min={20}>Files</SplitterPanel>
  <SplitterPanel min={20}>Editor</SplitterPanel>
</Splitter>`}
        >
          {(previewProps) => (
            <>
              <div className="h-56 w-full overflow-hidden rounded-lg border border-line">
                <Splitter {...previewProps}>
                  <SplitterPanel defaultSize={30} min={20}>
                    <Pane>Files</Pane>
                  </SplitterPanel>
                  <SplitterPanel min={20}>
                    <Pane>Editor</Pane>
                  </SplitterPanel>
                </Splitter>
              </div>
            </>
          )}
        </Example>
      </Section>

      <Section title="Vertical and nested">
        <Example
          className="w-full"
          code={`<Splitter>
  <SplitterPanel defaultSize={25}>Sidebar</SplitterPanel>
  <SplitterPanel>
    <Splitter orientation="vertical">
      <SplitterPanel>Editor</SplitterPanel>
      <SplitterPanel defaultSize={30}>Terminal</SplitterPanel>
    </Splitter>
  </SplitterPanel>
</Splitter>`}
        >
          <div className="h-72 w-full overflow-hidden rounded-lg border border-line">
            <Splitter>
              <SplitterPanel defaultSize={25}>
                <Pane>Sidebar</Pane>
              </SplitterPanel>
              <SplitterPanel>
                <Splitter orientation="vertical">
                  <SplitterPanel>
                    <Pane>Editor</Pane>
                  </SplitterPanel>
                  <SplitterPanel defaultSize={30}>
                    <Pane>Terminal</Pane>
                  </SplitterPanel>
                </Splitter>
              </SplitterPanel>
            </Splitter>
          </div>
        </Example>
      </Section>

      <Section title="Controlled">
        <Example
          className="w-full"
          code={`const [sizes, setSizes] = useState([30, 70]);
<Splitter sizes={sizes} onSizesChange={setSizes}>…</Splitter>`}
        >
          <div className="w-full">
            <div className="h-40 overflow-hidden rounded-lg border border-line">
              <Splitter sizes={sizes} onSizesChange={setSizes}>
                <SplitterPanel>
                  <Pane>{`${Math.round(sizes[0])}%`}</Pane>
                </SplitterPanel>
                <SplitterPanel>
                  <Pane>{`${Math.round(sizes[1])}%`}</Pane>
                </SplitterPanel>
              </Splitter>
            </div>
          </div>
        </Example>
      </Section>

      <Section title="API Reference">
        <SubSection title="Splitter">
          <PropTable of="Splitter" />
        </SubSection>
        <SubSection title="SplitterPanel">
          <PropTable of="SplitterPanel" />
        </SubSection>
      </Section>
    </div>
  );
};

export default SplitterDocs;
