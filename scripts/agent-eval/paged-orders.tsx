"use client";
import { Button, DataTable, type DataPage, type DataQuery } from "sabled";

interface Order {
  id: string;
  amount: number;
}

async function loadPage(query: DataQuery, signal: AbortSignal): Promise<DataPage<Order>> {
  const params = new URLSearchParams({
    page: String(query.page),
    search: query.search,
    direction: query.sort?.direction ?? "",
  });
  const response = await fetch("/orders?" + params.toString(), { signal });
  if (!response.ok) throw new Error("Request failed");
  return (await response.json()) as DataPage<Order>;
}

export default function Orders() {
  return (
    <>
      <Button>New order</Button>
      <DataTable
        aria-label="Orders"
        pageSize={2}
        searchLabel="Search"
        rowKey="id"
        loadPage={loadPage}
        columns={[
          { key: "id", title: "Order", dataIndex: "id" },
          { key: "amount", title: "Amount", dataIndex: "amount", sortable: true },
        ]}
      />
    </>
  );
}
