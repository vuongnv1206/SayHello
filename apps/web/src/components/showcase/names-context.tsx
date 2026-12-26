"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type TryNamesState = { chu: string; dau: string; ngay: string };
export const EMPTY_NAMES: TryNamesState = { chu: "", dau: "", ngay: "" };

export const GUEST_PRESETS = ["Cô Hoa", "Bà ngoại", "Chú Minh", "Hội bạn đại học"] as const;
export const DEFAULT_GUEST = "Cô Hoa";

type NamesContextValue = {
  names: TryNamesState;
  set: (next: TryNamesState) => void;
  guest: string;
  setGuest: (next: string) => void;
  activeGuest: string;
};

const NamesContext = createContext<NamesContextValue>({
  names: EMPTY_NAMES,
  set: () => {},
  guest: DEFAULT_GUEST,
  setGuest: () => {},
  activeGuest: DEFAULT_GUEST,
});

export function useNames() {
  return useContext(NamesContext);
}

export function NamesProvider({ children }: { children: ReactNode }) {
  const [names, set] = useState<TryNamesState>(EMPTY_NAMES);
  const [guest, setGuest] = useState<string>(DEFAULT_GUEST);
  const activeGuest = guest.trim() || DEFAULT_GUEST;
  return (
    <NamesContext.Provider value={{ names, set, guest, setGuest, activeGuest }}>
      {children}
    </NamesContext.Provider>
  );
}

export const hasNames = (n: TryNamesState) => Boolean(n.chu.trim() || n.dau.trim() || n.ngay);

export function demoHrefFor(id: string, guestName = DEFAULT_GUEST, variant = "", announce = false) {
  const k = guestName.trim() || DEFAULT_GUEST;
  const qs = `?k=${encodeURIComponent(k)}`;
  if (announce) return `/demo/${id}/bao-hy/${qs}${variant ? "&topic=" + encodeURIComponent(variant) : ""}`;
  if (variant) return `/demo/${id}/${encodeURIComponent(variant)}/${qs}`;
  return `/demo/${id}/${qs}`;
}

export function previewUrl(
  id: string,
  names: TryNamesState,
  announce = false,
  variant = "",
  guestName = DEFAULT_GUEST
) {
  const k = guestName.trim() || DEFAULT_GUEST;
  if (announce) return demoHrefFor(id, k, variant, true);
  if (!hasNames(names)) {
    return demoHrefFor(id, k, variant, false);
  }
  const query = new URLSearchParams({ k });
  if (variant) query.set("topic", variant);
  for (const [key, value] of Object.entries(names)) if (value.trim()) query.set(key, value.trim());
  return `/thu/${id}/?${query}`;
}
