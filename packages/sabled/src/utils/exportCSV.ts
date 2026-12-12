export interface CSVColumn<T> {
  title: string;
  value: (row: T) => string | number | boolean | null | undefined;
}
function quote(value: unknown) {
  let s = String(value ?? "");
  if (typeof value === "string" && /^(?:[\t\r\n]|\s*[=+@-])/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
// Pure so it also works on servers. Only export caller-selected rows and columns.
export function exportCSV<T>(rows: readonly T[], columns: readonly CSVColumn<T>[]): Blob {
  const lines = [
    columns.map((c) => quote(c.title)).join(","),
    ...rows.map((row) => columns.map((c) => quote(c.value(row))).join(",")),
  ];
  return new Blob(["\ufeff", lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
}
