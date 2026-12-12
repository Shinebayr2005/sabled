import { useState } from "react";
import { Button, Input, Tour } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Demo = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Input id="tour-search" label="Search" placeholder="Find a component" className="w-56" />
        <Button id="tour-new" color="primary">
          New project
        </Button>
        <Button id="tour-share" variant="flat">
          Share
        </Button>
      </div>
      <Button variant="ghost" className="self-start" onClick={() => setOpen(true)}>
        Start tour
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { title: "Welcome to sabled", description: "A quick look around. It takes 20 seconds." },
          { target: "#tour-search", title: "Search", description: "Find any component by name." },
          {
            target: "#tour-new",
            title: "Create",
            description: "Start a new project here.",
            placement: "top",
          },
          {
            target: "#tour-share",
            title: "Share",
            description: "Invite your team when you're ready.",
          },
        ]}
      />
    </div>
  );
};

const TourDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Чиглүүлсэн танилцуулга. Алхам бүр элемент (selector, ref эсвэл функц) рүү зааж эсвэл
              голд байрлана. Хуудас spotlight-ийн эргэн тойронд бүдгэрч, бай харагдах хэсэгт
              гүйлгэгдэж, focus card дотор үлдэж, Escape алгасна.
            </>
          }
        >
          A guided walkthrough. Each step points at an element (a selector, a ref or a function) or
          sits in the centre. The page is dimmed around a spotlight, the target scrolls into view,
          focus stays in the card and Escape skips.
        </Tx>
      </p>
      <Example
        playground="Tour"
        className="w-full"
        code={`<Tour open={open} onOpenChange={setOpen} steps={[
  { title: "Welcome", description: "A quick look around." },
  { target: "#search", title: "Search", description: "Find any component." },
]} />`}
      >
        <Demo />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Tour" />
    </Section>
  </div>
);

export default TourDocs;
