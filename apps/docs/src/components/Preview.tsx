import { Button } from "sabled";
import { useState, type ReactNode } from "react";
import { useT } from "../i18n";
import { usePath } from "../router";
import { usePageDark } from "../theme";
import { useClient } from "../useClient";
import { CodeView } from "./Code";
import { MoonIcon, SunIcon } from "./icons";

export function PreviewPanel({
  children,
  controls,
  code,
  flipped,
  setFlipped,
}: {
  children: ReactNode;
  controls?: ReactNode;
  code?: string;
  flipped: boolean;
  setFlipped: (value: boolean) => void;
}) {
  const t = useT();
  const client = useClient();
  // Locale, clock and browser color support can differ from the build machine.
  const dynamic =
    /^\/components\/(color-picker|number-formatter|statistic|relative-time|date-picker|event-calendar|scheduler|date-range-picker|month-picker|date-time-picker)$/.test(
      usePath(),
    );
  const pageDark = usePageDark();
  const dark = flipped ? !pageDark : pageDark;
  return (
    <div className="demo-panel my-5 overflow-hidden rounded-xl border border-line">
      <div className={controls ? "demo-layout" : undefined}>
        <div
          className={dark ? "dark flex min-w-0 flex-col" : "flex min-w-0 flex-col"}
          data-theme={dark ? "dark" : "light"}
        >
          <div
            className={
              controls
                ? "preview-canvas relative flex min-h-56 min-w-0 flex-1 items-center justify-center py-10"
                : "preview-canvas relative px-5 py-8 sm:px-8"
            }
          >
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setFlipped(!flipped)}
              aria-label={dark ? t("example.light") : t("example.dark")}
              aria-pressed={flipped}
              className="absolute! right-2 top-2 inline-flex size-7 items-center justify-center rounded-md text-ink-faint transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              {dark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
            </Button>

            {client || !dynamic ? children : <div className="min-h-36" aria-hidden="true" />}
          </div>
        </div>
        {controls && (
          <form
            aria-label={t("playground.controls")}
            onSubmit={(e) => e.preventDefault()}
            className="demo-controls min-w-0 border-line p-4"
          >
            {controls}
          </form>
        )}
      </div>
      {code && (
        <div className="border-t border-line">
          <CodeView code={code} framed={false} />
        </div>
      )}
    </div>
  );
}

/**
 * Rendered components on a canvas, with their source below. Component pages use
 * Example from DocComponents, which adds the playground controls and with them
 * the prop data of every component.
 */
export const Preview = ({
  children,
  code,
  className = "",
}: {
  children: ReactNode;
  /** Source shown under the preview. Omit for a preview on its own. */
  code?: string;
  /** Layout classes for the preview area, e.g. "flex flex-wrap gap-4". */
  className?: string;
}) => {
  const [flipped, setFlipped] = useState(false);
  return (
    <PreviewPanel flipped={flipped} setFlipped={setFlipped} code={code}>
      <div className={className}>{children}</div>
    </PreviewPanel>
  );
};
