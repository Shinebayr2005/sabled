import { Button, Card, Chip, Input } from "sabled";

// Sabled's styles sit in cascade layers below Tailwind's utilities, so your
// classes add to a component without tailwind-merge. For a property Sabled
// already sets on that element (radius, padding, background), use the prop, or
// mark the utility important with a trailing ! so class order cannot decide.
// A `dark` class on any ancestor switches the tokens for that subtree only.
function Panel({ label }: { label: string }) {
  return (
    <Card className="grid gap-3 p-4 shadow-lg" aria-label={label}>
      <div className="flex flex-wrap items-center gap-2">
        <Button color="primary">Default</Button>
        <Button color="primary" radius="full">
          Pill
        </Button>
        <Button className="bg-emerald-600! text-white! hover:bg-emerald-700!">Brand</Button>
        <Chip className="uppercase tracking-wide">Beta</Chip>
      </div>
      <Input label="Search" placeholder="Type to filter" />
    </Card>
  );
}

export default function TailwindTheme() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Panel label="Light panel" />
      <div className="dark rounded-xl bg-[#0b0b0f] p-2">
        <Panel label="Dark panel" />
      </div>
    </div>
  );
}
