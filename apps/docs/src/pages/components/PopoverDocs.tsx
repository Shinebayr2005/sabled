import { useState } from "react";
import { Button, Input, Popover } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const ShareForm = () => {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      title="Invite to project"
      placement="bottom-start"
      content={
        <form
          className="flex w-64 flex-col gap-3 pt-1"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
        >
          <Input label="Email" type="email" placeholder="ada@example.com" size="sm" />
          <Button type="submit" color="primary" size="sm">
            Send invite
          </Button>
        </form>
      }
    >
      <Button variant="outlined">Invite</Button>
    </Popover>
  );
};

const PopoverDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Popover"
        component={Popover as never}
        include={["placement", "trigger", "radius", "showArrow", "disabled"]}
        fixedProps={{
          title: "Plan usage",
          content: "You've used 8.2 GB of 10 GB.",
          children: <Button>Usage</Button>,
        }}
        fixedCode={['title="Plan usage"', 'content="You\'ve used 8.2 GB of 10 GB."']}
        childrenCode="<Button>Usage</Button>"
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Popover
  title="Storage"
  content="You've used 8.2 GB of 10 GB. Old backups are removed after 30 days."
>
  <Button>Details</Button>
</Popover>`}
      >
        <Popover
          title="Storage"
          content="You've used 8.2 GB of 10 GB. Old backups are removed after 30 days."
        >
          <Button>Details</Button>
        </Popover>
      </Example>
      <Callout title="Popover or Tooltip?">
        <Tx
          mn={
            <>
              Tooltip нь харилцах боломжгүй богино зөвлөмж. Агуулга нь холбоос, товч, маягттай бол
              Popover ашигла. Дарахад нээгдэж, focus авч, Escape, гадна дарах эсвэл focus гарахад
              хаагдана.
            </>
          }
        >
          A Tooltip is a short hint you can't interact with. Use a Popover when the content holds
          links, buttons or a form. It opens on click, takes focus, and closes with Escape, an
          outside click, or when focus moves away.
        </Tx>
      </Callout>
    </Section>

    <Section title="With a form">
      <Example
        code={`const [open, setOpen] = useState(false);

<Popover
  open={open}
  onOpenChange={setOpen}
  title="Invite to project"
  placement="bottom-start"
  content={
    <form onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
      <Input label="Email" type="email" size="sm" />
      <Button type="submit" color="primary" size="sm">Send invite</Button>
    </form>
  }
>
  <Button variant="outlined">Invite</Button>
</Popover>`}
      >
        <ShareForm />
      </Example>
    </Section>

    <Section title="Placement">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Зай хүрэхгүй бол popover нөгөө тал руугаа шилжиж, дэлгэцэнд үлдэхийн тулд ирмэгээ
              дагаж гулсана.
            </>
          }
        >
          The popover flips to the other side when there isn't room, and slides along the edge to
          stay on screen.
        </Tx>
      </p>
      <Example
        className="flex flex-wrap gap-3"
        code={`<Popover placement="top" content="Top"><Button>Top</Button></Popover>
<Popover placement="bottom" content="Bottom"><Button>Bottom</Button></Popover>
<Popover placement="left" content="Left"><Button>Left</Button></Popover>
<Popover placement="right" content="Right"><Button>Right</Button></Popover>`}
      >
        {(["top", "bottom", "left", "right"] as const).map((p) => (
          <Popover key={p} placement={p} content={`Opens on the ${p}`} showArrow aria-label={p}>
            <Button variant="flat" className="capitalize">
              {p}
            </Button>
          </Popover>
        ))}
      </Example>
    </Section>

    <Section title="On hover">
      <Example
        code={`<Popover trigger="hover" content={<ProfileCard />} aria-label="Ada Lovelace">
  <Button variant="ghost">@ada</Button>
</Popover>`}
      >
        <Popover
          trigger="hover"
          aria-label="Ada Lovelace"
          content={
            <div className="flex w-56 flex-col gap-1">
              <span className="font-semibold">Ada Lovelace</span>
              <span className="text-default-500">Analyst, Engine team</span>
              <a
                href="#on-hover"
                className="mt-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                View profile
              </a>
            </div>
          }
        >
          <Button variant="ghost">@ada</Button>
        </Popover>
      </Example>
    </Section>

    <Section title="Keep the content while closed">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>keepMounted</code>-тэй бол агуулга нь хаалттай үед нуугдаад үлдэнэ: бичсэн зүйл
              алга болохгүй. <code>afterOpenChange</code> нь хөдөлгөөн дууссаны дараа дуудагдана.
            </>
          }
        >
          With <code>keepMounted</code> the content is hidden, not removed, while closed, so typed
          text stays. <code>afterOpenChange</code> is called once the motion has ended.
        </Tx>
      </p>
      <Example
        code={`<Popover title="Quick note" keepMounted content={<Input label="Note" size="sm" />}>
  <Button variant="flat">Note</Button>
</Popover>`}
      >
        <Popover title="Quick note" keepMounted content={<Input label="Note" size="sm" />}>
          <Button variant="flat">Note</Button>
        </Popover>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Popover"
        props={[{ name: "radius", type: "", description: "Corner rounding." }]}
      />
    </Section>
  </div>
);

export default PopoverDocs;
