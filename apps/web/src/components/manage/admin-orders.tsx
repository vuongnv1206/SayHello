"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { card, ghost, primary } from "@/components/ui/couple-styles";
import { formatTime } from "@/lib/guests";

type PendingOrder = {
  code: string;
  slug: string;
  amount: number;
  promo_code: string;
  created_at: string;
};

export function AdminOrders() {
  const [items, setItems] = useState<PendingOrder[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    fetch("/api/quan-tri/don-hang/")
      .then(async (res) => {
        if (res.status === 401) return window.location.replace("/dang-nhap/");
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Không có quyền truy cập");
        setItems(data.items || []);
        setEmail(data.email || "");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Chưa đọc được danh sách đơn"));
  }, []);

  async function approve(code: string) {
    setBusy(code);
    setError("");
    try {
      const res = await fetch("/api/quan-tri/don-hang/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Chưa duyệt được đơn");
      setItems((list) => (list ? list.filter((o) => o.code !== code) : list));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa duyệt được đơn");
    } finally {
      setBusy("");
    }
  }

  if (error && !items) {
    return (
      <p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">
        {error}
      </p>
    );
  }
  if (!items) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-ink-muted`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
        Đang tải đơn chờ duyệt...
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-[14px] text-ink-muted">
        Quản trị viên: <strong className="font-medium text-ink">{email}</strong>
        <Link className="ml-4 underline" href="/admin/kho-sang-tao/">Kho sáng tạo →</Link>
      </p>
      {error && (
        <p role="alert" className="mb-4 rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[14px] text-danger">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <p className={`${card} text-[16px] text-ink-muted`}>Hiện không có đơn thanh toán nào đang chờ duyệt.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((order) => (
            <li key={order.code} className={`${card} flex flex-wrap items-center justify-between gap-4`}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[17px] font-semibold text-accent">{order.code}</span>
                  <span className="font-mono text-[13px] text-ink-muted">/t/{order.slug}/</span>
                  {order.promo_code && (
                    <span className="rounded-[6px] border border-accent/35 bg-accent-soft px-2.5 py-0.5 font-mono text-[13px] text-accent">
                      {order.promo_code}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[14px] text-ink-muted">
                  <strong className="font-semibold text-ink">{order.amount.toLocaleString("vi-VN")}đ</strong> — tạo lúc {formatTime(order.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a href={`/t/${order.slug}/`} target="_blank" rel="noopener" className={`${ghost} !px-4 text-[13px]`}>
                  Xem thiệp
                </a>
                <button
                  type="button"
                  disabled={busy === order.code}
                  onClick={() => approve(order.code)}
                  className={`${primary} !min-h-[44px] !px-5 text-[14px]`}
                >
                  {busy === order.code ? "Đang duyệt..." : "Duyệt kích hoạt"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
