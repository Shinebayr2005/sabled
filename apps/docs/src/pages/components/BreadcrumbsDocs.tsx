import { Breadcrumbs } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { Tx } from "../../Tx";

const BreadcrumbsDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Эрэмбэлсэн жагсаалттай nav landmark; сүүлийн зүйл нь одоогийн хуудас.</>}>
          A nav landmark with an ordered list; the last item is the current page.
        </Tx>
      </p>
      <Example
        playground="Breadcrumbs"
        code={`<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects", href: "/projects" }, { label: "sabled" }]} />`}
      >
        {(previewProps) => (
          <>
            <Breadcrumbs
              items={[
                { label: "Home", href: "#", icon: <span className="flex size-4">{I.home}</span> },
                { label: "Projects", href: "#" },
                { label: "sabled" },
              ]}
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Collapse and separator">
      <Example code={`<Breadcrumbs maxItems={3} separator="/" items={items} />`}>
        <div className="flex flex-col gap-4">
          <Breadcrumbs
            maxItems={3}
            items={["Home", "Workspace", "Team", "Projects", "Q4", "Report"].map((l, i, a) => ({
              label: l,
              href: i < a.length - 1 ? "#" : undefined,
            }))}
          />
          <Breadcrumbs
            separator="/"
            size="lg"
            items={[
              { label: "Docs", href: "#" },
              { label: "Components", href: "#" },
              { label: "Breadcrumbs" },
            ]}
          />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Breadcrumbs" />
    </Section>
  </div>
);

export default BreadcrumbsDocs;
