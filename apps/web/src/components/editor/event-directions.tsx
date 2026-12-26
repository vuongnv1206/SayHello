"use client";

import { useEffect, useRef, useState } from "react";
import { googleMapsLink, mapUrl } from "@sayhello/engine/maps";
import type { EventForm } from "./types";

export function EventDirections({ event, inputClass, onChange }: {
  event: EventForm;
  inputClass: string;
  onChange: (patch: Partial<EventForm>) => void;
}) {
  const [status, setStatus] = useState("");
  const request = useRef<AbortController | null>(null);
  const location = [event.venue, event.address].join("\n");
  const link = googleMapsLink(event.mapLink);
  const invalid = Boolean(event.mapLink && !link);
  const changed = link && event.mapFor !== location;
  const waiting = status === "Đang lấy vị trí…";
  useEffect(() => {
    return () => { request.current?.abort(); };
  }, []);

  function update(value: string) {
    request.current?.abort();
    setStatus("");
    onChange({ mapLink: value.trim(), mapFor: value.trim() ? location : "" });
  }

  function locate() {
    if (!navigator.geolocation) {
      setStatus("Trình duyệt chưa hỗ trợ vị trí. Bạn có thể dán liên kết Google Maps.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setStatus("Đang lấy vị trí…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (controller.signal.aborted) return;
      update(mapUrl({ coords: coords.latitude.toFixed(6) + "," + coords.longitude.toFixed(6) }));
      setStatus("Đã lấy vị trí. Hãy mở thử để kiểm tra điểm đến.");
    }, () => {
      if (!controller.signal.aborted) setStatus("Không lấy được vị trí. Hãy kiểm tra quyền định vị hoặc dán liên kết Google Maps.");
    }, { enableHighAccuracy: true, timeout: 12000 });
  }

  return (
    <details className="group text-sm" onToggle={e => {
      if (!e.currentTarget.open) { request.current?.abort(); setStatus(""); }
    }}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        {invalid ? "Kiểm tra liên kết Google Maps" : changed ? "Địa chỉ đã đổi · Kiểm tra chỉ đường" : link ? "Chỉ đường · Đã chọn vị trí" : "Chỉ đường"}
        <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
      </summary>
      <input className={inputClass} type="text" inputMode="url" aria-label="Liên kết Google Maps"
        placeholder="Dán liên kết Google Maps" value={event.mapLink || ""} aria-invalid={invalid}
        onChange={e => update(e.target.value)} />
      <p className="mt-1 text-[13px] text-[var(--studio-muted)]" role="status">
        {status || (invalid ? "Dùng liên kết HTTPS chia sẻ từ Google Maps hoặc xoá để dùng địa chỉ."
          : changed ? "Vị trí đã chọn có thể khác địa chỉ mới."
          : link ? "Xoá liên kết để dùng địa chỉ trên thiệp." : "Để trống để dùng địa chỉ trên thiệp.")}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <button type="button" className="min-h-11 cursor-pointer" disabled={waiting} onClick={locate}>Lấy vị trí hiện tại</button>
        {!invalid && (link || event.address || event.venue) &&
          <a className="inline-flex min-h-11 items-center underline" href={mapUrl({ ...event, label: event.venue })}
            target="_blank" rel="noopener noreferrer">Mở thử chỉ đường ↗</a>}
        {changed && <button type="button" className="min-h-11 cursor-pointer" onClick={() => update(link)}>Giữ vị trí này</button>}
      </div>
    </details>
  );
}
