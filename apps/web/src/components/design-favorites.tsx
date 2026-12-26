"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

const key = "sayhello:yeu-thich";
function snapshot() {
  try { return localStorage.getItem(key) || ""; } catch { return ""; }
}
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}
function parse(raw: string) {
  try {
    const values = JSON.parse(raw || "[]");
    if (Array.isArray(values)) return new Set<string>(values.filter(v => typeof v === "string"));
  } catch { /* Ignore damaged local preferences. */ }
  return new Set<string>();
}
export const favoriteId = (theme: string, variant: string) => JSON.stringify([theme, variant]);

export function useDesignFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(() => parse(raw), [raw]);
}

export function FavoriteHeart({ theme, variant, name }: { theme: string; variant: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const id = favoriteId(theme, variant);
  const saved = useDesignFavorites().has(id);
  function toggle() {
    const next = parse(snapshot());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    try {
      localStorage.setItem(key, JSON.stringify([...next]));
      setFailed(false);
      window.dispatchEvent(new Event(key));
    } catch { setFailed(true); }
  }
  return (
    <span className="inline-flex shrink-0 flex-col items-center">
      <button type="button" aria-label={`Yêu thích ${name}`} title={saved ? "Bỏ yêu thích" : "Lưu trên thiết bị"}
        aria-pressed={saved} onClick={toggle} className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-current/5">
        <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M12 21 3.8 13C-2 7.2 5.5-.7 12 5.8 18.5-.7 26 7.2 20.2 13Z" />
        </svg>
      </button>
      {failed && <span role="alert" className="max-w-24 text-[13px]">Không lưu được trên thiết bị</span>}
    </span>
  );
}
