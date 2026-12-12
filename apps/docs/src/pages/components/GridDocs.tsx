import { Grid, GridItem } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { DemoBox } from "./_demo";
import { Tx } from "../../Tx";

const GridDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Grid"
        className="w-full"
        code={`<Grid cols={3} gap="sm">
  <Box>1</Box>
  <Box>2</Box>
  <Box>3</Box>
</Grid>`}
      >
        {(previewProps) => (
          <>
            <Grid cols={3} gap="sm" className="w-full" {...previewProps}>
              {[1, 2, 3].map((n) => (
                <DemoBox key={n}>{n}</DemoBox>
              ))}
            </Grid>
          </>
        )}
      </Example>
    </Section>

    <Section title="Responsive columns">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Breakpoint бүрт нэг утга; тус бүр тэр өргөнөөс дээш үйлчилнэ (sm 40rem, md 48rem, lg
              64rem, xl 80rem). Өөрчлөгдөхийг харахын тулд цонхны хэмжээг өөрчил.
            </>
          }
        >
          One value per breakpoint; each one applies from that width up (sm 40rem, md 48rem, lg
          64rem, xl 80rem). Resize the window to see it change.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Grid cols={{ base: 1, sm: 2, lg: 4 }} gap="sm">
  {items.map((i) => <Box key={i}>{i}</Box>)}
</Grid>`}
      >
        <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap="sm" className="w-full">
          {["A", "B", "C", "D"].map((n) => (
            <DemoBox key={n}>{n}</DemoBox>
          ))}
        </Grid>
      </Example>
    </Section>

    <Section title="Spanning columns">
      <Example
        className="w-full"
        code={`<Grid cols={12} gap="sm">
  <GridItem span={{ base: "full", md: 8 }}>Main</GridItem>
  <GridItem span={{ base: "full", md: 4 }}>Side</GridItem>
  <GridItem span={4} offset={4}>Offset 4</GridItem>
</Grid>`}
      >
        <Grid cols={12} gap="sm" className="w-full">
          <GridItem span={{ base: "full", md: 8 }}>
            <DemoBox>Main</DemoBox>
          </GridItem>
          <GridItem span={{ base: "full", md: 4 }}>
            <DemoBox>Side</DemoBox>
          </GridItem>
          <GridItem span={4} offset={4}>
            <DemoBox>Offset 4</DemoBox>
          </GridItem>
        </Grid>
      </Example>
    </Section>

    <Section title="Auto-fit cards">
      <Example className="w-full" code={`<Grid minChildWidth="10rem" gap="sm">…</Grid>`}>
        <Grid minChildWidth="10rem" gap="sm" className="w-full">
          {[1, 2, 3, 4, 5].map((n) => (
            <DemoBox key={n} className="h-20">
              Card {n}
            </DemoBox>
          ))}
        </Grid>
      </Example>
    </Section>

    <Section title="API Reference">
      <SubSection title="Grid">
        <PropTable of="Grid" />
      </SubSection>
      <SubSection title="GridItem">
        <PropTable of="GridItem" />
      </SubSection>
    </Section>
  </div>
);

export default GridDocs;
