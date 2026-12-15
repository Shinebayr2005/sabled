import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { DataTable } from "sabled";

const columns = [
  { key: "id", title: "ID", sortable: true },
  { key: "name", title: "Name" },
  { key: "group", title: "Group" },
];
const host = document.querySelector("main");
function untilRow(id) {
  return new Promise((resolve, reject) => {
    const observer = new MutationObserver(check);
    const timer = setTimeout(() => {
      observer.disconnect();
      reject(Error("Missing row " + id));
    }, 5000);
    function check() {
      if (host.querySelector("tbody td")?.textContent !== String(id)) return;
      host.getBoundingClientRect();
      clearTimeout(timer);
      observer.disconnect();
      resolve();
    }
    observer.observe(host, { childList: true, subtree: true, characterData: true });
    check();
  });
}
window.measure = async (count) => {
  // 7919 is coprime to both sample sizes. Keep the same shuffled order on every run.
  const data = Array.from({ length: count }, (_, i) => {
    const id = ((i * 7919 + count - 1) % count) + 1;
    return { id, name: "Customer " + id, group: i % 10 };
  });
  const loadPage = async ({ sort, search, pageSize, page }) => {
    let rows = search ? data.filter((row) => row.name.includes(search)) : data;
    if (sort) rows = [...rows].sort((a, b) => a.id - b.id);
    return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
  };
  const root = createRoot(host);
  const start = performance.now();
  root.render(<DataTable columns={columns} pageSize={50} loadPage={loadPage} debounceMs={0} />);
  await untilRow(count);
  const mounted = performance.now();
  host.querySelector("thead button").click();
  await untilRow(1);
  const sorted = performance.now();
  const input = host.querySelector("input");
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  for (const value of ["9", "99"]) {
    flushSync(() => {
      set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    host.getBoundingClientRect();
  }
  const typed = performance.now();
  await untilRow(99);
  const filtered = performance.now();
  root.unmount();
  return {
    mount: mounted - start,
    sort: sorted - mounted,
    typing: typed - sorted,
    filter: filtered - sorted,
  };
};
