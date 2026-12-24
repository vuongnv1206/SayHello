"use client";

import { useEffect, useRef, useState } from "react";
import { danger, field, ghost, label, primary } from "@/components/ui/couple-styles";

export type InviteListItem = {
  slug: string; theme: string; palette: string; published: boolean; accepting?: boolean;
  rsvp_count: number; wish_count: number; views_count?: number; activated_at?: string | null;
  content: { groom?: { short?: string }; bride?: { short?: string }; date?: string; events?: { title: string; date: string; venue: string }[] };
};
type OrderInfo = { code: string; amount: number; promo?: string; discountPct?: number; bankCode: string; accountNumber: string; accountName: string; qrUrl: string };
export type ThemeLabel = { id: string; name: string; poster: string };

const vnd = (amount: number) => `${amount.toLocaleString("vi-VN")}đ`;

export function ActivateDialog({ item, onClose }: { item: InviteListItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [promo, setPromo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function requestOrder(promoCode = "") {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/cua-toi/don-hang/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: item.slug, promo: promoCode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Chưa tạo được đơn thanh toán");
      if (data.activated) return window.location.reload();
      setOrder(data as OrderInfo);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa tạo được đơn thanh toán");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ref.current?.showModal();
    let alive = true;
    fetch("/api/cua-toi/don-hang/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: item.slug }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!alive) return;
        if (!res.ok) throw new Error(data.error || "Chưa tạo được đơn thanh toán");
        if (data.activated) return window.location.reload();
        setOrder(data as OrderInfo);
      })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : "Chưa tạo được đơn thanh toán"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [item.slug]);

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 2000);
    } catch { /* bỏ qua */ }
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-kich-hoat" className="m-auto w-[min(94vw,460px)] rounded-[6px] border border-line-strong bg-elevated p-6 text-ink shadow-2xl backdrop:bg-black/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-accent">Thanh toán từng thiệp</p>
          <h2 id="h-kich-hoat" className="mt-0.5 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">Kích hoạt thiệp</h2>
        </div>
        <button type="button" onClick={() => ref.current?.close()} className={`${ghost} !px-4 text-[13px]`}>Đóng</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[14px] text-danger">{error}</p>}
      {loading && !order && (
        <div className="mt-6 flex items-center gap-3 text-[15px] text-ink-muted">
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          Đang tạo mã VietQR...
        </div>
      )}
      {order && (
        <div className="mt-4 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- mã VietQR chuyển khoản */}
          <img src={order.qrUrl} alt={`Mã VietQR đơn ${order.code}`} width={260} height={320} className="w-[240px] rounded-[6px] border border-line bg-white p-2 shadow-md" />
          <dl className="mt-4 grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[6px] border border-line bg-subtle/70 p-4 text-left text-[14px]">
            <dt className="text-ink-muted">Số tiền</dt>
            <dd className="font-semibold text-accent">{vnd(order.amount)}{order.discountPct ? ` (đã giảm ${order.discountPct}%)` : ""}</dd>
            <dt className="text-ink-muted">Ngân hàng</dt><dd className="text-ink">{order.bankCode} — {order.accountNumber}</dd>
            <dt className="text-ink-muted">Chủ TK</dt><dd className="text-ink">{order.accountName}</dd>
            <dt className="text-ink-muted">Nội dung CK</dt><dd className="font-mono font-semibold text-ink">{order.code}</dd>
          </dl>
          <form className="mt-3 flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); void requestOrder(promo); }}>
            <input value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} maxLength={32} placeholder="Mã ưu đãi (nếu có)" aria-label="Mã ưu đãi" className={`${field} !min-h-[44px] font-mono text-[14px]`} />
            <button type="submit" disabled={loading || !promo.trim()} className={`${ghost} shrink-0 !px-4 text-[13px]`}>Áp dụng</button>
          </form>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
            Giữ nguyên nội dung chuyển khoản <strong className="font-mono text-ink">{order.code}</strong> để hệ thống tự động kích hoạt thiệp sau ít giây.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => copy("code", order.code)} className={primary}>{copied === "code" ? "✓ Đã chép mã" : "Chép nội dung CK"}</button>
            <button type="button" onClick={() => copy("stk", order.accountNumber)} className={ghost}>{copied === "stk" ? "✓ Đã chép STK" : "Chép số tài khoản"}</button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export function DeleteDialog({ item, onClose, onDeleted }: { item: InviteListItem; onClose: () => void; onDeleted: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (typed.trim() !== item.slug) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/cua-toi/thiep/${encodeURIComponent(item.slug)}/`, {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: item.slug }),
      });
      if (response.status === 401) return window.location.replace("/dang-nhap/");
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error);
      onDeleted();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Chưa xoá được, bạn thử lại");
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-xoa" className="m-auto w-[min(92vw,460px)] rounded-[6px] border border-line-strong bg-elevated p-6 text-ink shadow-2xl backdrop:bg-black/70">
      <form onSubmit={submit}>
        <h2 id="h-xoa" className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">Xoá thiệp</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
          Thiệp cùng {item.rsvp_count} hồi âm và {item.wish_count} lời chúc sẽ bị xoá hẳn, không khôi phục được. Đường dẫn đã gửi khách sẽ ngừng hoạt động.
        </p>
        <label htmlFor="xoa-slug" className={`${label} mt-5`}>
          Gõ <span className="font-mono text-accent [overflow-wrap:anywhere]">{item.slug}</span> để xác nhận
        </label>
        <input id="xoa-slug" value={typed} onChange={(e) => setTyped(e.target.value.toLowerCase())} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${field} font-mono`} />
        {error && <p role="alert" className="mt-3 text-[14px] text-danger">{error}</p>}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button type="submit" disabled={busy || typed.trim() !== item.slug} className={`${danger} !px-5`}>{busy ? "Đang xoá..." : "Xoá vĩnh viễn"}</button>
          <button type="button" onClick={() => ref.current?.close()} className={ghost}>Giữ lại</button>
        </div>
      </form>
    </dialog>
  );
}
