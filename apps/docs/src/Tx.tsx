import type { ReactNode } from "react";
import { useLang } from "./i18n";

/** Prose in a component page: English children, Mongolian in `mn`. */
export const Tx = ({ children, mn }: { children: ReactNode; mn: ReactNode }) => (
  <>{useLang() === "mn" ? mn : children}</>
);
