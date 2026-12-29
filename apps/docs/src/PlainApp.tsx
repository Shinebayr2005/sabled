import Reliability from "./Reliability";
import RealApp from "./RealApp";
import Stress from "./Stress";
import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Combobox,
  DatePicker,
  DataTable,
  Form,
  Input,
  Modal,
  NumberInput,
  Switch,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  SearchInput,
  Rating,
  TagsInput,
  Toggle,
  Textarea,
  Tooltip,
  confirm,
  message,
} from "sabled";

const colors = ["default", "primary", "secondary", "success", "warning", "danger"] as const;

export default function PlainApp() {
  const [open, setOpen] = useState(false);
  if (new URLSearchParams(location.search).has("fields")) {
    const options = [{ value: "darkhan", label: "Darkhan" }];
    return (
      <main style={{ maxWidth: 480, padding: 12, display: "grid", gap: 18 }}>
        <h1>Delivery</h1>
        <p id="policy">Use work details</p>
        <Input
          variant="underlined"
          label="Order"
          description="Order number"
          aria-describedby="policy"
        />
        <Textarea variant="borderless" label="Notes" />
        <NumberInput label="Amount" hideStepper />
        <Select searchable label="City" options={options} />
        <Select native label="Native city" options={options} />
        <Select aria-label="Region" options={options} />
        <Switch description="Send a receipt">Email</Switch>
      </main>
    );
  }
  const stress = new URLSearchParams(location.search).get("stress");
  if (stress !== null) return <Stress view={stress} />;
  if (new URLSearchParams(location.search).has("realapp")) return <RealApp />;
  if (new URLSearchParams(location.search).has("reliability")) return <Reliability />;
  if (new URLSearchParams(location.search).has("orders")) {
    return (
      <main style={{ maxWidth: 480 }}>
        <DataTable
          aria-label="Orders"
          selectionMode="multiple"
          columns={[
            { key: "id", title: "Order", sortable: true },
            { key: "total", title: "Total", sortable: true, align: "end" },
          ]}
          loadPage={async ({ sort, search }) => {
            const rows = [
              { id: "A12", total: 48 },
              { id: "B24", total: 16 },
              { id: "C36", total: 32 },
            ].filter((row) => row.id.includes(search));
            if (sort)
              rows.sort(
                (a, b) =>
                  (sort.column === "total" ? a.total - b.total : a.id.localeCompare(b.id)) *
                  (sort.direction === "ascending" ? 1 : -1),
              );
            return { rows, total: rows.length };
          }}
        />
        <OrderDialog />
      </main>
    );
  }
  if (new URLSearchParams(location.search).has("controls")) {
    return <Controls />;
  }
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 760 }}>
      <section style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {colors.map((c) => (
          <Button key={c} color={c}>
            {c}
          </Button>
        ))}
        <Button variant="outlined" color="primary">
          outlined
        </Button>
        <Button variant="flat" color="success">
          flat
        </Button>
        <Button loading>loading</Button>
      </section>

      <section style={{ display: "grid", gap: 12, maxWidth: 360 }}>
        <Input label="Email" placeholder="you@example.com" />
        <Input label="Outlined" variant="outlined" placeholder="Outlined" />
        <Textarea label="Bio" placeholder="Tell us about yourself" />
        <Select
          label="Framework"
          placeholder="Pick one"
          options={[
            { value: "react", label: "React" },
            { value: "vue", label: "Vue" },
          ]}
        />
        <Checkbox label="Remember me" defaultChecked />
        <RadioGroup name="plan" label="Plan" defaultValue="pro">
          <Radio value="free">Free</Radio>
          <Radio value="pro">Pro</Radio>
        </RadioGroup>
      </section>

      <section style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Badge content="5" color="danger">
          <Avatar name="Jane Doe" />
        </Badge>
        <Avatar name="Bo Li" color="primary" bordered />
        <Spinner />
        <Tooltip content="Tooltip text">
          <Button variant="ghost">Hover me</Button>
        </Tooltip>
      </section>

      <Card>
        <h3>Card title</h3>
        <p>Card body text.</p>
      </Card>

      <Progress value={60} label="Upload" showValueLabel />

      <section style={{ display: "flex", gap: 8 }}>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Button onClick={() => message.success("Saved!")}>message()</Button>
        <Button
          color="danger"
          onClick={() =>
            confirm({ title: "Delete?", content: "This cannot be undone.", type: "danger" })
          }
        >
          confirm()
        </Button>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Modal title"
        footer={<Button onClick={() => setOpen(false)}>Close</Button>}
      >
        <p>Modal body.</p>
      </Modal>
    </div>
  );
}

function OrderDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit order</Button>
      <Modal title="Edit order" open={open} onClose={() => setOpen(false)}>
        <Form style={{ display: "grid", gap: 16 }} onSubmit={() => setOpen(false)}>
          <Input name="order" label="Order ID" defaultValue="B24" required />
          <Select
            name="status"
            label="Status"
            defaultValue="new"
            options={[
              { label: "New", value: "new" },
              { label: "Paid", value: "paid" },
            ]}
          />
          <Button type="submit" color="primary">
            Save
          </Button>
        </Form>
      </Modal>
    </>
  );
}

function Controls() {
  return (
    <>
      <section
        aria-label="Controls"
        style={{
          display: "grid",
          gap: 12,
          maxWidth: 280,
          padding: 8,
          gridTemplateColumns: "minmax(0,1fr)",
        }}
      >
        <SearchInput aria-label="Find" placeholder="" searchButton />
        <SearchInput aria-label="Unavailable" placeholder="" searchButton disabled />
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Rating defaultValue={3} />
          <Toggle iconOnly aria-label="Favorite" color="primary" defaultPressed>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Toggle>
        </div>
      </section>
      <Select
        label="Long list"
        maxHeight={120}
        options={Array.from({ length: 30 }, (_, i) => ({
          label: "Option " + i,
          value: i,
          disabled: i % 3 === 0,
        }))}
      />
      <section aria-label="Touch fields">
        <Combobox
          label="City"
          clearable
          defaultValue="Ulaanbaatar"
          options={["Ulaanbaatar", "Erdenet"]}
        />
        <DatePicker label="Date" defaultValue={new Date(2026, 2, 12)} />
        <Select
          label="Wide choices"
          dropdownWidth={560}
          options={[
            { value: "a", label: "Long".repeat(32), description: "Description".repeat(14) },
          ]}
        />
      </section>
      <TagsInput label="Tags" defaultValue={["Sabled", "Components"]} clearable />
    </>
  );
}
