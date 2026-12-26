"use client";

import { Dialog } from "radix-ui";
import { useRef, useState } from "react";
import { RangeSlider } from "@/components/ui/form-controls";
import type { Framing } from "../draft-history";

const base = { x: 50, y: 50, zoom: 100 };
const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

export function FrameDialog({ url, initial, close, apply }: {
  url: string;
  initial?: Framing;
  close: () => void;
  apply: (frame?: Framing) => void;
}) {
  const [frame, setFrame] = useState(initial ?? base);
  const start = useRef<{ id: number; x: number; y: number; frame: Framing } | null>(null);
  const scale = frame.zoom / 100;
  return (
    <Dialog.Root open onOpenChange={open => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[9998] bg-black/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[9999] max-h-[95dvh] w-[min(94vw,480px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-subtle p-4 text-ink shadow-xl">
          <Dialog.Title className="text-lg font-semibold">Căn ảnh</Dialog.Title>
          <Dialog.Description className="mb-3 text-sm text-ink-muted">Phóng to rồi kéo ảnh để chọn vùng giữ lại.</Dialog.Description>
          <div className="grid place-items-center rounded-lg bg-black/10">
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
              <img src={url} draggable={false} alt="Vùng ảnh được giữ" tabIndex={0}
                className="block max-h-[48dvh] w-auto max-w-full touch-none select-none cursor-grab active:cursor-grabbing"
                style={{ transform: "scale(" + scale + ")", transformOrigin: frame.x + "% " + frame.y + "%" }}
                onPointerDown={e => {
                  if (!e.isPrimary || scale <= 1) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start.current = { id: e.pointerId, x: e.clientX, y: e.clientY, frame };
                }}
                onLostPointerCapture={() => { start.current = null; }}
                onPointerMove={e => {
                  const p = start.current;
                  if (!p || p.id !== e.pointerId || scale <= 1) return;
                  setFrame({ ...p.frame,
                    x: clamp(p.frame.x - (e.clientX - p.x) * 100 / (e.currentTarget.offsetWidth * (scale - 1))),
                    y: clamp(p.frame.y - (e.clientY - p.y) * 100 / (e.currentTarget.offsetHeight * (scale - 1))),
                  });
                }}
                onKeyDown={e => {
                  if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
                  e.preventDefault();
                  setFrame({ ...frame,
                    x: clamp(frame.x + (e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0)),
                    y: clamp(frame.y + (e.key === "ArrowUp" ? -5 : e.key === "ArrowDown" ? 5 : 0)),
                  });
                }} />
            </div>
          </div>
          <div className="my-4 flex items-center gap-3">
            <RangeSlider ariaLabel="Thu phóng ảnh" min={100} max={300} value={frame.zoom}
              onChange={zoom => setFrame({ ...frame, zoom })} className="flex-1" />
            <span className="text-sm tabular-nums">{frame.zoom}%</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <button type="button" className="mr-auto min-h-11" onClick={() => setFrame(base)}>Đặt lại</button>
            <Dialog.Close className="min-h-11 px-2">Hủy</Dialog.Close>
            <button type="button" className="min-h-11 rounded-full bg-accent px-4 text-accent-ink"
              onClick={() => apply(frame.zoom > 100 ? frame : undefined)}>Áp dụng</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
