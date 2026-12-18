// Data table speed and memory of sabled next to antd, Mantine, HeroUI and MUI.
//
// Every library gets the same rows (1,000, 10,000 or 100,000, five columns)
// and shows them as its own paginated table, 50 rows a page, sortable by ID:
//   sabled   DataTable with a loadPage that sorts and slices in memory
//   antd     Table with dataSource, sorter and pagination
//   Mantine  Table and Pagination, sorted and sliced in a useMemo
//   HeroUI   Table and Pagination, sorted and sliced in a useMemo
//   MUI      DataGrid from @mui/x-data-grid (MUI's data table)
//
// A run opens a fresh Chromium page, then times, until the expected row's text
// is in the DOM and layout is done:
//   mount  first render of page 1
//   sort   click the ID header, ascending
//   page   click "next page"
// Memory is the JS heap after a forced GC, minus the heap before mounting, so
// the shared rows themselves do not count. The median of RUNS runs is kept.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   node bench/compare/table.mjs [--json apps/docs/src/table-compare.json]
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { bundleEntry, cleanEntries } from "./build.mjs";

const RUNS = Number(process.env.RUNS ?? 5);
const SIZES = (process.env.SIZES ?? "1000,10000,100000").split(",").map(Number);

// Sorting and slicing that the libraries without built-in paging leave to the app.
const MANUAL = `
function usePaged(data) {
  const [sort, setSort] = React.useState(null);
  const [page, setPage] = React.useState(1);
  const sorted = React.useMemo(
    () => (sort ? [...data].sort((a, b) => (a.id - b.id) * (sort === "asc" ? 1 : -1)) : data),
    [data, sort],
  );
  const rows = React.useMemo(() => sorted.slice((page - 1) * 50, page * 50), [sorted, page]);
  const toggle = () => { setSort((s) => (s === "asc" ? "desc" : "asc")); setPage(1); };
  return { rows, sort, toggle, page, setPage, pages: Math.ceil(data.length / 50) };
}`;

const LIBS = {
  sabled: {
    head: `import { DataTable } from "sabled";`,
    sortSelector: `thead button`,
    nextSelector: `button[aria-label="Next page"]`,
    app: `function App({ data }) {
  // Sort once per direction, as a server with an index would, then slice per page.
  const cache = React.useRef(new Map());
  const loadPage = React.useCallback(async ({ sort, page, pageSize }) => {
    const key = sort ? sort.direction : "";
    let list = cache.current.get(key);
    if (!list) {
      list = sort ? [...data].sort((a, b) => (a.id - b.id) * (sort.direction === "ascending" ? 1 : -1)) : data;
      cache.current.set(key, list);
    }
    return { rows: list.slice((page - 1) * pageSize, page * pageSize), total: list.length };
  }, [data]);
  return <DataTable aria-label="Customers" columns={COLUMNS.map((c) => ({ key: c, title: c, sortable: c === "id" }))}
    rowKey="id" pageSize={50} debounceMs={0} loadPage={loadPage} />;
}`,
  },
  antd: {
    head: `import { Table } from "antd";`,
    sortSelector: `th.ant-table-column-has-sorters`,
    nextSelector: `li.ant-pagination-next button`,
    app: `function App({ data }) {
  const columns = COLUMNS.map((c) => ({ key: c, dataIndex: c, title: c,
    sorter: c === "id" ? (a, b) => a.id - b.id : undefined }));
  return <Table columns={columns} dataSource={data} rowKey="id"
    pagination={{ pageSize: 50, showSizeChanger: false }} />;
}`,
  },
  mantine: {
    head: `import "@mantine/core/styles.css";
import { MantineProvider, Pagination, Table, UnstyledButton } from "@mantine/core";`,
    sortSelector: `thead button`,
    nextSelector: `button[aria-label="Next page"]`,
    app: `${MANUAL}
function App({ data }) {
  const p = usePaged(data);
  return <MantineProvider>
    <Table>
      <Table.Thead><Table.Tr>{COLUMNS.map((c) => <Table.Th key={c}>
        {c === "id" ? <UnstyledButton onClick={p.toggle}>id</UnstyledButton> : c}
      </Table.Th>)}</Table.Tr></Table.Thead>
      <Table.Tbody>{p.rows.map((r) => <Table.Tr key={r.id}>
        {COLUMNS.map((c) => <Table.Td key={c}>{r[c]}</Table.Td>)}
      </Table.Tr>)}</Table.Tbody>
    </Table>
    <Pagination total={p.pages} value={p.page} onChange={p.setPage}
      getControlProps={(control) => (control === "next" ? { "aria-label": "Next page" } : {})} />
  </MantineProvider>;
}`,
  },
  heroui: {
    head: `import "./heroui.css";
import { Pagination, Table } from "@heroui/react";`,
    sortSelector: `[role="columnheader"]`,
    nextSelector: `button[aria-label="Next page"]`,
    app: `${MANUAL}
function App({ data }) {
  const p = usePaged(data);
  const sortDescriptor = p.sort ? { column: "id", direction: p.sort === "asc" ? "ascending" : "descending" } : undefined;
  return <>
    <Table>
      <Table.ScrollContainer>
        <Table.Content aria-label="Customers" sortDescriptor={sortDescriptor} onSortChange={p.toggle}>
          <Table.Header>{COLUMNS.map((c) => <Table.Column key={c} id={c} isRowHeader={c === "id"}
            allowsSorting={c === "id"}>{c}</Table.Column>)}</Table.Header>
          <Table.Body items={p.rows}>{(r) => <Table.Row id={r.id}>
            {COLUMNS.map((c) => <Table.Cell key={c}>{r[c]}</Table.Cell>)}
          </Table.Row>}</Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
    <Pagination><Pagination.Content>
      <Pagination.Item><Pagination.Next aria-label="Next page"
        onPress={() => p.setPage((n) => Math.min(p.pages, n + 1))}>Next</Pagination.Next></Pagination.Item>
    </Pagination.Content></Pagination>
  </>;
}`,
  },
  mui: {
    head: `import { DataGrid } from "@mui/x-data-grid";`,
    sortSelector: `[role="columnheader"][data-field="id"]`,
    nextSelector: `button[aria-label="Go to next page"]`,
    app: `function App({ data }) {
  const columns = COLUMNS.map((c) => ({ field: c, headerName: c, flex: 1, sortable: c === "id" }));
  return <div style={{ height: 800 }}>
    <DataGrid rows={data} columns={columns} pageSizeOptions={[50]}
      initialState={{ pagination: { paginationModel: { pageSize: 50 } } }} disableColumnMenu />
  </div>;
}`,
  },
};

const entry = (lib) => `import * as React from "react";
import { createRoot } from "react-dom/client";
${LIBS[lib].head}

const COLUMNS = ["id", "name", "email", "group", "amount"];
${LIBS[lib].app}

window.BENCH = { React, createRoot, App };
`;

// Runs inside the page: builds the rows the same way for every library.
const makeRows = (n) => {
  // 7919 is coprime to every size, so the order is shuffled but repeatable.
  // Row 0 has the largest ID, so page 1 sorted ascending never shows it.
  window.ROWS = Array.from({ length: n }, (_, i) => {
    const id = ((i * 7919 + n - 1) % n) + 1;
    return {
      id,
      name: `C-${id}-x`,
      email: `c${id}@example.com`,
      group: `G${i % 10}`,
      amount: (id * 37) % 1000,
    };
  });
};

// Runs inside the page.
const measure = async ({ n, sortSelector, nextSelector }) => {
  const { React, createRoot, App } = window.BENCH;
  const host = document.createElement("main");
  document.body.append(host);
  const until = (text) =>
    new Promise((resolve, reject) => {
      const done = () => {
        if (!host.textContent.includes(text)) return false;
        void document.body.offsetHeight;
        observer.disconnect();
        clearTimeout(timer);
        resolve(performance.now());
        return true;
      };
      const observer = new MutationObserver(done);
      const timer = setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Missing ${text}`));
      }, 30_000);
      if (!done()) observer.observe(host, { childList: true, subtree: true, characterData: true });
    });
  const click = (selector) => {
    const el = host.querySelector(selector);
    if (!el) throw new Error(`Missing ${selector}`);
    el.click();
  };
  const root = createRoot(host);
  const t0 = performance.now();
  root.render(React.createElement(App, { data: window.ROWS }));
  const t1 = await until(`C-${n}-x`);
  click(sortSelector);
  const t2 = await until("C-1-x");
  click(nextSelector);
  const t3 = await until("C-51-x");
  return {
    mount: t1 - t0,
    sort: t2 - t1,
    page: t3 - t2,
    nodes: host.querySelectorAll("*").length,
  };
};

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return Math.round(s[s.length >> 1] * 10) / 10;
};

const heap = async (cdp) => {
  await cdp.send("HeapProfiler.collectGarbage");
  const { metrics } = await cdp.send("Performance.getMetrics");
  return metrics.find((m) => m.name === "JSHeapUsedSize").value;
};

const only = process.env.LIBS?.split(",");
const browser = await chromium.launch();
const rows = [];
try {
  for (const lib of Object.keys(LIBS).filter((l) => !only || only.includes(l))) {
    const { js, css } = await bundleEntry(entry(lib), lib === "heroui");
    for (const n of SIZES) {
      const samples = [];
      for (let r = 0; r < RUNS; r++) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.setContent("<!doctype html><html><head></head><body></body></html>");
        if (css) await page.addStyleTag({ content: css });
        await page.addScriptTag({ content: js });
        await page.evaluate(makeRows, n);
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Performance.enable");
        const before = await heap(cdp);
        const t = await page
          .evaluate(measure, { n, ...LIBS[lib] })
          .catch((e) => ({ error: e.message }));
        const after = await heap(cdp);
        await page.close();
        if (t.error || errors.length) throw new Error(`${lib} ${n}: ${t.error ?? errors[0]}`);
        samples.push({ ...t, heap: (after - before) / 1e6 });
      }
      const pick = (k) => median(samples.map((s) => s[k]));
      const row = {
        rows: n,
        lib,
        mount: pick("mount"),
        sort: pick("sort"),
        page: pick("page"),
        heapMB: pick("heap"),
        nodes: samples[0].nodes,
      };
      rows.push(row);
      console.log(
        String(n).padStart(6),
        lib.padEnd(8),
        `mount ${row.mount} ms, sort ${row.sort} ms, page ${row.page} ms, heap ${row.heapMB} MB, ${row.nodes} nodes`,
      );
    }
  }
} finally {
  await browser.close();
  cleanEntries();
}

const out = process.argv.indexOf("--json");
if (out > 0)
  writeFileSync(
    process.argv[out + 1],
    JSON.stringify(
      {
        measured: new Date().toISOString().slice(0, 10),
        method: `Fresh headless Chromium page per run, React production, 50 rows a page, median of ${RUNS} runs. Heap is after a forced GC, without the shared rows.`,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
