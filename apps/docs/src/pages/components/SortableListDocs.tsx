import { useState } from "react";
import { DragHandle, SortableList } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const SortableListDocs = () => {
  const [tasks, setTasks] = useState([
    "Write the release notes",
    "Review pull requests",
    "Update the roadmap",
    "Plan the next sprint",
    "Reply to support",
  ]);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Бариулаас чирнэ. Keyboard-оор: бариул руу Tab, авахад Space, шилжүүлэхэд сум,
                тавихад Space, цуцлахад Escape. Screen reader алхам бүрийг сонсоно.
              </>
            }
          >
            Drag the grip. With the keyboard: Tab to a grip, Space to pick up, arrow keys to move,
            Space to drop, Escape to cancel. Screen readers hear every step.
          </Tx>
        </p>
        <Example
          playground="SortableList"
          className="w-full"
          code={`<SortableList items={tasks} getKey={(t) => t} onReorder={setTasks}>\n  {(task, { handleProps }) => (\n    <div><DragHandle {...handleProps} /> {task}</div>\n  )}\n</SortableList>`}
        >
          {(previewProps) => (
            <>
              <SortableList
                className="w-full max-w-md"
                items={tasks}
                getKey={(t) => t}
                onReorder={setTasks}
                {...previewProps}
              >
                {(t, { handleProps, dragging }) => (
                  <div
                    className={
                      "flex items-center gap-2 rounded-xl border bg-content1 px-2 py-2 text-sm " +
                      (dragging ? "border-primary shadow-lg" : "border-line")
                    }
                  >
                    <DragHandle {...handleProps} />
                    {t}
                  </div>
                )}
              </SortableList>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="SortableList" />
      </Section>
    </div>
  );
};

export default SortableListDocs;
