import { useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  Textarea,
  Tooltip,
  confirm,
  message,
} from "sabled";

const colors = ["default", "primary", "secondary", "success", "warning", "danger"] as const;

export default function PlainApp() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 760 }}>
      <section style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {colors.map((c) => (
          <Button key={c} color={c}>
            {c}
          </Button>
        ))}
        <Button variant="bordered" color="primary">
          bordered
        </Button>
        <Button variant="flat" color="success">
          flat
        </Button>
        <Button loading>loading</Button>
      </section>

      <section style={{ display: "grid", gap: 12, maxWidth: 360 }}>
        <Input label="Email" placeholder="you@example.com" />
        <Input label="Bordered" variant="bordered" placeholder="Bordered" />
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
        <Avatar name="Bo Li" color="primary" isBordered />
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
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Modal title"
        footer={<Button onClick={() => setOpen(false)}>Close</Button>}
      >
        <p>Modal body.</p>
      </Modal>
    </div>
  );
}
