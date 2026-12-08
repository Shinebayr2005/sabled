import { useState } from "react";
import { Avatar, Button, Card, Skeleton } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";

const ProfileCard = () => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Card className="w-full p-4">
        <div className="flex items-center gap-3">
          <Skeleton isLoaded={loaded} circle label="Loading profile">
            <Avatar name="Ada Lovelace" />
          </Skeleton>
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton isLoaded={loaded} label="" className="w-fit">
              <p className="text-sm font-semibold">Ada Lovelace</p>
            </Skeleton>
            <Skeleton isLoaded={loaded} label="" className="w-fit">
              <p className="text-sm text-default-500">Analyst, Engine team</p>
            </Skeleton>
          </div>
        </div>
      </Card>
      <div>
        <Button size="sm" variant="bordered" onClick={() => setLoaded((v) => !v)}>
          {loaded ? "Show skeleton" : "Show content"}
        </Button>
      </div>
    </div>
  );
};

const SkeletonDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Skeleton"
        component={Skeleton as never}
        include={["animation", "radius", "circle", "isLoaded"]}
        fixedProps={{ className: "w-fit", children: <Button color="primary">Get started</Button> }}
        fixedCode={['className="w-fit"']}
        childrenCode='<Button color="primary">Get started</Button>'
      />
    </Section>

    <Section title="Basic Usage">
      <p className="leading-relaxed text-ink-muted">
        Size a block with <code className="prose-code">className</code>, or draw a paragraph with{" "}
        <code className="prose-code">lines</code>.
      </p>
      <Example
        className="flex w-full max-w-sm flex-col gap-4"
        code={`<Skeleton className="h-32 w-full" />
<Skeleton lines={3} label="" />`}
      >
        <Skeleton className="h-32 w-full" />
        <Skeleton lines={3} label="" />
      </Example>
    </Section>

    <Section title="Wrapping content">
      <p className="leading-relaxed text-ink-muted">
        Wrap the real content and toggle <code className="prose-code">isLoaded</code>. The
        placeholder takes the content's exact size, so nothing jumps when it arrives. Only one block
        needs a <code className="prose-code">label</code>; pass{" "}
        <code className="prose-code">label=""</code> to the others so a screen reader says “Loading”
        once.
      </p>
      <Example
        code={`<Skeleton isLoaded={loaded} circle label="Loading profile">
  <Avatar name="Ada Lovelace" />
</Skeleton>
<Skeleton isLoaded={loaded} label="" className="w-fit">
  <p>Ada Lovelace</p>
</Skeleton>
<Skeleton isLoaded={loaded} label="" className="w-fit">
  <p>Analyst, Engine team</p>
</Skeleton>`}
      >
        <ProfileCard />
      </Example>
    </Section>

    <Section title="Animation">
      <Example
        className="flex w-full max-w-sm flex-col gap-4"
        code={`<Skeleton animation="pulse" className="h-10" />
<Skeleton animation="wave" className="h-10" />
<Skeleton animation="none" className="h-10" />`}
      >
        <Skeleton animation="pulse" className="h-10" label="" />
        <Skeleton animation="wave" className="h-10" label="" />
        <Skeleton animation="none" className="h-10" label="" />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        Both animations stop when the reader has asked for reduced motion.
      </p>
    </Section>

    <Section title="Shapes">
      <Example
        className="flex items-center gap-4"
        code={`<Skeleton circle className="size-12" />
<Skeleton radius="md" className="h-12 w-20" />
<Skeleton radius="full" className="h-6 w-24" />`}
      >
        <Skeleton circle className="size-12" label="" />
        <Skeleton radius="md" className="h-12 w-20" label="" />
        <Skeleton radius="full" className="h-6 w-24" label="" />
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Skeleton"
        props={[
          { name: "animation", type: "", description: "Pulse, a moving shine, or none." },
          { name: "radius", type: "", description: "Corner rounding." },
        ]}
      />
    </Section>
  </div>
);

export default SkeletonDocs;
