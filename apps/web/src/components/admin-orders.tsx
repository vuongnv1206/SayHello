"use client";
import { useEffect, useState } from "react";
import { card, ghost, primary } from "@/components/couple-styles";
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
      <p role="alert" className="rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[15px] text-[#F0A08A]">
        {error}
      </p>
    );
  }
  if (!items) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-[#C9BCA6]`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9A86C]/30 border-t-[#D9A86C]" />
        Đang tải đơn chờ duyệt...
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-[14px] text-[#A89B86]">
        Quản trị viên: <strong className="font-medium text-[#E9DFCD]">{email}</strong>
      </p>
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[14px] text-[#F0A08A]">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <p className={`${card} text-[16px] text-[#C9BCA6]`}>Hiện không có đơn thanh toán nào đang chờ duyệt.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((order) => (
            <li key={order.code} className={`${card} flex flex-wrap items-center justify-between gap-4`}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[17px] font-semibold text-[#D9A86C]">{order.code}</span>
                  <span className="font-mono text-[13px] text-[#A89B86]">/t/{order.slug}/</span>
                  {order.promo_code && (
                    <span className="rounded-full border border-[#D9A86C]/35 bg-[#D9A86C]/12 px-2.5 py-0.5 font-mono text-[13px] text-[#D9A86C]">
                      {order.promo_code}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[14px] text-[#C9BCA6]">
                  <strong className="font-semibold text-[#F4EDE1]">{order.amount.toLocaleString("vi-VN")}đ</strong> · tạo lúc {formatTime(order.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a href={`/t/${order.slug}/`} target="_blank" rel="noopener" className={`${ghost} !min-h-[40px] !px-4 text-[13px]`}>
                  Xem thiệp
                </a>
                <button
                  type="button"
                  disabled={busy === order.code}
                  onClick={() => approve(order.code)}
                  className={`${primary} !min-h-[40px] !px-5 text-[14px]`}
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
