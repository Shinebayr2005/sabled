import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copy text to the clipboard. `copied` stays true for `timeout` ms afterwards,
 * so a button can show a check mark.
 */
export function useClipboard({ timeout = 1500 }: { timeout?: number } = {}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          // older browsers and insecure contexts
          const area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        setError(null);
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), timeout);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e : new Error("Copy failed"));
        setCopied(false);
        return false;
      }
    },
    [timeout],
  );

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setCopied(false);
  }, []);

  return { copy, copied, error, reset };
}
