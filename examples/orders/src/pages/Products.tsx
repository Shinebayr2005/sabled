import { useState } from "react";
import { Editable, NumberInput, Progress, Switch, Table, message } from "sabled";
import Money from "../Money";
import { api, products as initial, type Product } from "../api";

export default function Products() {
  const [products, setProducts] = useState(initial);
  const save = async (id: string, change: Partial<Product>) => {
    const before = products;
    setProducts((all) => all.map((p) => (p.id === id ? { ...p, ...change } : p)));
    try {
      await api.saveProduct(id, change);
    } catch (error) {
      setProducts(before);
      message.error((error as Error).message);
    }
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Бараа</h1>
      <Table
        aria-label="Бараа"
        rowKey="id"
        data={products}
        summary={(rows) => ({
          name: "Нийт үнэ",
          price: <Money value={rows.reduce((sum, p) => sum + p.price * p.stock, 0)} />,
        })}
        columns={[
          {
            key: "name",
            title: "Нэр",
            sortable: true,
            sorter: (a, b) => a.name.localeCompare(b.name, "mn"),
            render: (p) => (
              <Editable
                aria-label={p.name + " нэр"}
                value={p.name}
                size="sm"
                onValueChange={(name) => name.trim() && void save(p.id, { name })}
              />
            ),
          },
          {
            key: "price",
            title: "Үнэ",
            align: "end",
            sortable: true,
            sorter: (a, b) => a.price - b.price,
            render: (p) => <Money value={p.price} />,
          },
          {
            key: "stock",
            title: "Үлдэгдэл",
            width: 150,
            render: (p) => (
              <NumberInput
                aria-label={p.name + " үлдэгдэл"}
                size="sm"
                min={0}
                value={p.stock}
                onValueChange={(stock) => void save(p.id, { stock: stock ?? 0 })}
              />
            ),
          },
          {
            key: "level",
            title: "Хэмжээ",
            width: 140,
            render: (p) => (
              <Progress
                aria-label={p.name + " хэмжээ"}
                size="sm"
                value={Math.min(100, (p.stock / 60) * 100)}
                color={p.stock < 10 ? "danger" : "primary"}
              />
            ),
          },
          {
            key: "active",
            title: "Зарж байгаа",
            align: "center",
            render: (p) => (
              <Switch
                aria-label={p.name + " зарах"}
                size="sm"
                checked={p.active}
                onValueChange={(active) => void save(p.id, { active })}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
