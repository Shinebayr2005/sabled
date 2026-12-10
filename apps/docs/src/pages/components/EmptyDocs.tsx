import { Button, Card, Empty } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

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
        <Tx
          mn={
            <>
              Яагаад хоосон, дараа нь юу хийхийг хэл. Үйлдлүүд{" "}
              <code className="prose-code">children</code>-д орно.
            </>
          }
        >
          Say why it's empty and what to do next. Actions go in{" "}
          <code className="prose-code">children</code>.
        </Tx>
      </p>
      <Example
        code={`<Empty
  title="No projects yet"
  description="Projects keep your components, tokens and docs together."
>
  <Button color="primary">Create project</Button>
  <Button variant="outlined">Import</Button>
</Empty>`}
      >
        <Empty
          title="No projects yet"
          description="Projects keep your components, tokens and docs together."
        >
          <Button color="primary">Create project</Button>
          <Button variant="outlined">Import</Button>
        </Empty>
      </Example>
    </Section>

    <Section title="Presets">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Түгээмэл тохиолдлуудад зориулсан бэлэн зургууд, theme-ийн өнгөөр зурагдсан тул бараан
              горим болон брэндийг чинь дагана.
            </>
          }
        >
          Built-in pictures for common cases, drawn with theme colours so they follow dark mode and
          your brand.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Empty preset="search" title="No results" description="Try another word." />`}
      >
        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["search", "No results"],
              ["inbox", "Inbox zero"],
              ["folder", "No files"],
              ["cart", "Cart is empty"],
              ["error", "Something broke"],
              ["offline", "You're offline"],
              ["no-access", "No access"],
              ["done", "All done"],
            ] as const
          ).map(([preset, title]) => (
            <Empty key={preset} preset={preset} title={title} description={preset} size="sm" />
          ))}
        </div>
      </Example>
    </Section>

    <Section title="Small">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code className="prose-code">size="sm"</code> хүснэгт, dropdown, card дотор багтана.
            </>
          }
        >
          <code className="prose-code">size="sm"</code> fits inside tables, dropdowns and cards.
        </Tx>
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
        <Tx
          mn={
            <>
              Зөвхөн текст харуулах бол <code className="prose-code">image={"{null}"}</code>{" "}
              дамжуулна.
            </>
          }
        >
          Pass <code className="prose-code">image={"{null}"}</code> to show text only.
        </Tx>
      </p>
    </Section>

    <Section title="API Reference">
      <PropTable of="Empty" />
    </Section>
  </div>
);

export default EmptyDocs;
