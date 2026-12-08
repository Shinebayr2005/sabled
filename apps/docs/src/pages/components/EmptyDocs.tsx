import { Button, Card, Empty } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";

const EmptyDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Empty"
        component={Empty as never}
        include={["size", "title", "description"]}
        initial={{ title: "No projects yet" }}
      />
    </Section>

    <Section title="Basic Usage">
      <Example code={`<Empty />`}>
        <Empty />
      </Example>
    </Section>

    <Section title="With title and action">
      <p className="leading-relaxed text-ink-muted">
        Say why it's empty and what to do next. Actions go in{" "}
        <code className="prose-code">children</code>.
      </p>
      <Example
        code={`<Empty
  title="No projects yet"
  description="Projects keep your components, tokens and docs together."
>
  <Button color="primary">Create project</Button>
  <Button variant="bordered">Import</Button>
</Empty>`}
      >
        <Empty
          title="No projects yet"
          description="Projects keep your components, tokens and docs together."
        >
          <Button color="primary">Create project</Button>
          <Button variant="bordered">Import</Button>
        </Empty>
      </Example>
    </Section>

    <Section title="Small">
      <p className="leading-relaxed text-ink-muted">
        <code className="prose-code">size="sm"</code> fits inside tables, dropdowns and cards.
      </p>
      <Example
        code={`<Card>
  <Empty size="sm" description="No notifications" />
</Card>`}
      >
        <Card className="w-full max-w-xs">
          <Empty size="sm" description="No notifications" />
        </Card>
      </Example>
    </Section>

    <Section title="Custom image">
      <Example
        code={`<Empty
  image={<SearchIcon className="size-10" />}
  title="No results for “dashbord”"
  description="Check the spelling or try a shorter search."
/>`}
      >
        <Empty
          image={
            <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-10">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
          title="No results for “dashbord”"
          description="Check the spelling or try a shorter search."
        />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        Pass <code className="prose-code">image={"{null}"}</code> to show text only.
      </p>
    </Section>

    <Section title="API Reference">
      <PropTable of="Empty" />
    </Section>
  </div>
);

export default EmptyDocs;
