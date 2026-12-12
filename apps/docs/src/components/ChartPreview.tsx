import { isValidElement, useRef, type ReactNode } from "react";
import { Button, exportChart, message } from "sabled";
import { useTx } from "../i18n";
export function ChartPreview({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null),
    tx = useTx();
  const loading = isValidElement<{ loading?: boolean }>(children) && children.props.loading;
  async function save(kind: "svg" | "png") {
    if (!root.current) return;
    try {
      const url = URL.createObjectURL(await exportChart(root.current, kind));
      const link = document.createElement("a");
      link.href = url;
      link.download = "report." + kind;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      message.error(tx("No chart to export", "Экспортлох график алга"));
    }
  }
  return (
    <div ref={root} className="w-full min-w-0">
      {children}
      <div className="mt-3 flex justify-end gap-2">
        {(["svg", "png"] as const).map((kind) => (
          <Button
            disabled={loading}
            type="button"
            key={kind}
            size="sm"
            variant="flat"
            onClick={() => save(kind)}
          >
            {tx("Save", "Татах")} {kind.toUpperCase()}
          </Button>
        ))}
      </div>
    </div>
  );
}
