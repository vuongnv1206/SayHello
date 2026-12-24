"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type TryNamesState = { chu: string; dau: string; ngay: string };
export const EMPTY_NAMES: TryNamesState = { chu: "", dau: "", ngay: "" };

const NamesContext = createContext<{ names: TryNamesState; set: (next: TryNamesState) => void }>({
  names: EMPTY_NAMES,
  set: () => {},
});

export function useNames() {
  return useContext(NamesContext);
}

export function NamesProvider({ children }: { children: ReactNode }) {
  const [names, set] = useState<TryNamesState>(EMPTY_NAMES);
  return <NamesContext.Provider value={{ names, set }}>{children}</NamesContext.Provider>;
}

export const hasNames = (n: TryNamesState) => Boolean(n.chu.trim() || n.dau.trim() || n.ngay);

export function previewUrl(id: string, names: TryNamesState, announce = false, variant = "") {
  if (announce) return `/demo/${id}/bao-hy/?k=${encodeURIComponent("Khách mời")}`;
  if (!hasNames(names)) {
    return variant
      ? `/demo/${id}/${encodeURIComponent(variant)}/?k=${encodeURIComponent("Khách mời")}`
      : `/demo/${id}/?k=${encodeURIComponent("Khách mời")}`;
  }
  const query = new URLSearchParams({ k: "Khách mời" });
  if (variant) query.set("topic", variant);
  for (const [key, value] of Object.entries(names)) if (value.trim()) query.set(key, value.trim());
  return `/thu/${id}/?${query}`;
}
