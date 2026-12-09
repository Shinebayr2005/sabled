import { Link } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const LinkDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Link"
        component={Link as never}
        include={["color", "underline", "size", "weight", "external", "disabled"]}
        children="Read the guide"
        fixedProps={{ href: "#guide" }}
        fixedCode={['href="/guide"']}
      />
    </Section>

    <Section title="External">
      <Example code={`<Link href="https://github.com/…" external>GitHub</Link>`}>
        <Link href="https://github.com/Shinebayr2005/sabled" external>
          GitHub
        </Link>
      </Example>
    </Section>

    <Section title="In a paragraph">
      <Example
        className="max-w-md"
        code={`<p>Read the <Link href="/theming" underline="always" color="inherit">theming guide</Link>.</p>`}
      >
        <p className="text-sm text-ink">
          Colours come from a handful of tokens; read the{" "}
          <Link href="#theming" underline="always" color="inherit">
            theming guide
          </Link>{" "}
          to change them.
        </p>
      </Example>
    </Section>

    <Section title="Router links">
      <Example
        code={`import NextLink from "next/link";

<Link as={NextLink} href="/settings">Settings</Link>`}
      >
        <Link href="#settings">Settings</Link>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Link" />
    </Section>
  </div>
);

export default LinkDocs;
