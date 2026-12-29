import { useState } from "react";
import {
  Button,
  Combobox,
  DatePicker,
  DrawerForm,
  Input,
  NumberInput,
  Select,
  Textarea,
  Upload,
} from "sabled";
import { api, customers, day, products, toDate, totalOf, type Line, type Order } from "../api";
import Money from "../Money";
import { PlusIcon, TrashIcon } from "../icons";

type Draft = Line & { key: number };

export default function OrderForm({
  order,
  open,
  onClose,
  onSaved,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onSaved: (order: Order) => void;
}) {
  const start = (): Draft[] =>
    (order?.lines ?? [{ productId: "", quantity: 1 }]).map((l, i) => ({ ...l, key: i }));
  const [lines, setLines] = useState(start);
  const [phone, setPhone] = useState(order?.phone ?? "");
  const change = (key: number, next: Partial<Line>) =>
    setLines((all) => all.map((l) => (l.key === key ? { ...l, ...next } : l)));

  return (
    <DrawerForm
      open={open}
      size="lg"
      title={order ? `${order.id} засах` : "Захиалга нэмэх"}
      onOpenChange={(next) => {
        if (next) return;
        onClose();
        setLines(start());
        setPhone(order?.phone ?? "");
      }}
      onSave={async (values) => {
        const customer = customers.find((c) => c.id === values.customer);
        const errors: Record<string, string> = {};
        if (!customer) errors.customer = "Харилцагч сонгоно уу";
        if (!/^\d{8}$/.test(phone)) errors.phone = "8 оронтой дугаар оруулна уу";
        lines.forEach((l) => {
          if (!l.productId) errors["product-" + l.key] = "Бараа сонгоно уу";
        });
        if (Object.keys(errors).length || !customer) return errors;
        onSaved(
          await api.saveOrder({
            id: order?.id,
            customerId: customer.id,
            customer: customer.name,
            phone,
            status: order?.status ?? "new",
            date: order?.date ?? day(new Date()),
            deliverOn: String(values.deliverOn ?? "") || null,
            lines: lines.map(({ productId, quantity }) => ({ productId, quantity })),
            note: String(values.note ?? ""),
          }),
        );
      }}
    >
      <Combobox
        name="customer"
        label="Харилцагч"
        required
        defaultValue={order?.customerId}
        options={customers.map((c) => ({ value: c.id, label: c.name, description: c.phone }))}
        onValueChange={(id) => {
          const c = customers.find((x) => x.id === id);
          if (c) setPhone(c.phone);
        }}
      />
      <Input
        name="phone"
        type="tel"
        inputMode="numeric"
        label="Утас"
        required
        value={phone}
        onValueChange={setPhone}
        fullWidth
      />
      <DatePicker
        name="deliverOn"
        label="Хүргэх өдөр"
        locale="mn"
        format="YYYY.MM.DD"
        editable
        minValue={order ? undefined : new Date()}
        defaultValue={order?.deliverOn ? toDate(order.deliverOn) : null}
      />
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-medium">Бараа</legend>
        {lines.map((l) => (
          <div key={l.key} className="flex items-end gap-2">
            <Select
              name={"product-" + l.key}
              aria-label="Бараа"
              placeholder="Бараа сонгох"
              searchable
              fullWidth
              value={l.productId}
              onValueChange={(v) => change(l.key, { productId: String(v) })}
              options={products.map((p) => ({
                value: p.id,
                label: p.name,
                disabled: !p.active,
              }))}
            />
            <NumberInput
              aria-label="Тоо"
              className="w-28 shrink-0"
              min={1}
              max={99}
              value={l.quantity}
              onValueChange={(q) => change(l.key, { quantity: q ?? 1 })}
            />
            <Button
              iconOnly
              variant="ghost"
              aria-label="Мөр хасах"
              disabled={lines.length === 1}
              onClick={() => setLines((all) => all.filter((x) => x.key !== l.key))}
            >
              <TrashIcon />
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Button
            size="sm"
            variant="flat"
            startContent={<PlusIcon size={16} />}
            onClick={() =>
              setLines((all) => [
                ...all,
                { key: Math.max(...all.map((x) => x.key)) + 1, productId: "", quantity: 1 },
              ])
            }
          >
            Мөр нэмэх
          </Button>
          <span className="font-semibold">
            <Money value={totalOf(lines)} />
          </span>
        </div>
      </fieldset>
      <Textarea
        name="note"
        label="Тэмдэглэл"
        defaultValue={order?.note}
        maxLength={200}
        fullWidth
      />
      <Upload
        label="Баримт хавсаргах"
        accept="image/*,.pdf"
        maxCount={3}
        multiple
        upload={async (_, { onProgress }) => {
          for (const p of [30, 70, 100]) {
            await new Promise((r) => setTimeout(r, 150));
            onProgress(p);
          }
        }}
      />
    </DrawerForm>
  );
}
