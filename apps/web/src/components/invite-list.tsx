"use client";
import { useEffect, useRef, useState } from "react";
import { card, danger, field, ghost, label, primary } from "@/components/couple-styles";

type Item = {
  slug: string; theme: string; palette: string; published: boolean; accepting?: boolean;
  rsvp_count: number; wish_count: number; views_count?: number; activated_at?: string | null;
  content: { groom?: { short?: string }; bride?: { short?: string }; date?: string; events?: { title: string; date: string; venue: string }[] };
};
type OrderInfo = { code: string; amount: number; promo?: string; discountPct?: number; bankCode: string; accountNumber: string; accountName: string; qrUrl: string };
export type ThemeLabel = { id: string; name: string; poster: string };

const vnd = (amount: number) => `${amount.toLocaleString("vi-VN")}đ`;

function ActivateDialog({ item, onClose }: { item: Item; onClose: () => void }) {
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
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Chưa tạo được đơn thanh toán");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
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
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-kich-hoat" className="m-auto w-[min(94vw,460px)] rounded-2xl border border-[#F4EDE1]/14 bg-[#1B1714] p-6 text-[#F4EDE1] backdrop:bg-black/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] uppercase tracking-[0.2em] text-[#D9A86C]">Thanh toán từng thiệp</p>
          <h2 id="h-kich-hoat" className="mt-1 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight">Kích hoạt thiệp</h2>
        </div>
        <button type="button" onClick={() => ref.current?.close()} className={`${ghost} !min-h-[36px] !px-3.5 text-[13px]`}>Đóng</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-4 py-3 text-[14px] text-[#F0A08A]">{error}</p>}
      {loading && !order && (
        <div className="mt-6 flex items-center gap-3 text-[15px] text-[#C9BCA6]">
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9A86C]/30 border-t-[#D9A86C]" />
          Đang tạo mã VietQR...
        </div>
      )}
      {order && (
        <div className="mt-4 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- mã VietQR chuyển khoản */}
          <img src={order.qrUrl} alt={`Mã VietQR đơn ${order.code}`} width={260} height={320} className="w-[240px] rounded-2xl bg-white p-2 shadow-lg" />
          <dl className="mt-4 grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl border border-[#F4EDE1]/10 bg-[#120F0D]/70 p-4 text-left text-[14px]">
            <dt className="text-[#A89B86]">Số tiền</dt>
            <dd className="font-semibold text-[#D9A86C]">
              {vnd(order.amount)}
              {order.discountPct ? ` (đã giảm ${order.discountPct}%)` : ""}
            </dd>
            <dt className="text-[#A89B86]">Ngân hàng</dt><dd>{order.bankCode} · {order.accountNumber}</dd>
            <dt className="text-[#A89B86]">Chủ TK</dt><dd>{order.accountName}</dd>
            <dt className="text-[#A89B86]">Nội dung CK</dt><dd className="font-mono font-semibold text-[#F4EDE1]">{order.code}</dd>
          </dl>
          <form
            className="mt-3 flex w-full gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void requestOrder(promo);
            }}
          >
            <input
              value={promo}
              onChange={(e) => setPromo(e.target.value.toUpperCase())}
              maxLength={32}
              placeholder="Mã ưu đãi (nếu có)"
              aria-label="Mã ưu đãi"
              className={`${field} !min-h-[42px] font-mono text-[14px]`}
            />
            <button type="submit" disabled={loading || !promo.trim()} className={`${ghost} !min-h-[42px] shrink-0 !px-4 text-[13px]`}>
              Áp dụng
            </button>
          </form>
          <p className="mt-3 text-[13px] leading-relaxed text-[#A89B86]">
            Giữ nguyên nội dung chuyển khoản <strong className="font-mono text-[#E9DFCD]">{order.code}</strong> để hệ thống tự động kích hoạt thiệp sau ít giây.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => copy("code", order.code)} className={primary}>
              {copied === "code" ? "✓ Đã chép mã" : "Chép nội dung CK"}
            </button>
            <button type="button" onClick={() => copy("stk", order.accountNumber)} className={ghost}>
              {copied === "stk" ? "✓ Đã chép STK" : "Chép số tài khoản"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

// Hộp thoại xoá thiệp: gõ lại đúng địa chỉ mới bấm được, để không xoá nhầm
function DeleteDialog({ item, onClose, onDeleted }: { item: Item; onClose: () => void; onDeleted: () => void }) {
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
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-xoa" className="m-auto w-[min(92vw,460px)] rounded-2xl border border-[#F4EDE1]/14 bg-[#1B1714] p-6 text-[#F4EDE1] backdrop:bg-black/70">
      <form onSubmit={submit}>
        <h2 id="h-xoa" className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight">Xoá thiệp</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#C9BCA6]">
          Thiệp cùng {item.rsvp_count} hồi âm và {item.wish_count} lời chúc sẽ bị xoá hẳn, không khôi phục được. Đường dẫn đã gửi khách sẽ ngừng hoạt động.
        </p>
        <label htmlFor="xoa-slug" className={`${label} mt-5`}>
          Gõ <span className="font-mono text-[#D9A86C] [overflow-wrap:anywhere]">{item.slug}</span> để xác nhận
        </label>
        <input id="xoa-slug" value={typed} onChange={(e) => setTyped(e.target.value.toLowerCase())} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${field} font-mono`} />
        {error && <p role="alert" className="mt-3 text-[14px] text-[#F0A08A]">{error}</p>}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button type="submit" disabled={busy || typed.trim() !== item.slug} className={`${danger} !min-h-[44px] !px-5`}>
            {busy ? "Đang xoá..." : "Xoá vĩnh viễn"}
          </button>
          <button type="button" onClick={() => ref.current?.close()} className={ghost}>Giữ lại</button>
        </div>
      </form>
    </dialog>
  );
}

export function InviteList({ themes, limit, paymentEnabled = false }: { themes: ThemeLabel[]; limit: number; paymentEnabled?: boolean }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [doomed, setDoomed] = useState<Item | null>(null);
  const [activating, setActivating] = useState<Item | null>(null);

  useEffect(() => {
    fetch("/api/cua-toi/thiep/")
      .then(async (response) => {
        if (response.status === 401) return window.location.replace("/dang-nhap/");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setItems(data.items);
        setEmail(data.email);
      })
      .catch((e) => setError(e instanceof Error && e.message ? e.message : "Chưa đọc được danh sách thiệp"));
  }, []);

  async function logout() {
    await fetch("/api/dang-xuat/", { method: "POST" }).catch(() => {});
    window.location.replace("/");
  }

  async function copy(slug: string) {
    const url = `${window.location.origin}/t/${slug}/`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
      setTimeout(() => setCopied(""), 2500);
    } catch {
      window.prompt("Sao chép đường dẫn thiệp", url);
    }
  }

  if (error) {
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
        Đang tải danh sách thiệp...
      </div>
    );
  }

  const initial = (email.trim()[0] || "S").toUpperCase();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4EDE1]/10 bg-white/[0.025] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#D9A86C]/40 bg-[#D9A86C]/15 text-[14px] font-semibold text-[#D9A86C]">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] uppercase tracking-[0.14em] text-[#8F8372]">Tài khoản</p>
            <p className="truncate text-[14px] font-medium text-[#E9DFCD]">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && items.length < limit && (
            <a href="/tao-thiep/" className="inline-flex min-h-[40px] items-center rounded-full bg-[#D9A86C]/15 px-4 text-[13px] font-medium text-[#D9A86C] transition-colors hover:bg-[#D9A86C] hover:text-[#1A140F]">
              + Tạo thiệp mới
            </a>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[#F4EDE1]/14 px-4 text-[13px] text-[#C9BCA6] transition-colors hover:border-[#F4EDE1]/35 hover:text-[#F4EDE1]"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className={`${card} py-12 text-center`}>
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-[#D9A86C]/30 bg-[#D9A86C]/10 text-[#D9A86C]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-7 w-7">
              <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 8.5H16M8 12.5H13M8 16.5H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="font-[family-name:var(--font-serif)] text-[32px] leading-tight text-[#F4EDE1]">Bạn chưa có thiệp nào</p>
          <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-[#C9BCA6]">
            Chọn mẫu, điền tên hai bạn và ngày cưới là có ngay đường dẫn riêng để gửi khách qua Zalo.
          </p>
          <a href="/tao-thiep/" className={`${primary} mt-7`}>Tạo thiệp đầu tiên</a>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-5">
            {items.map((item) => {
              const theme = themes.find((t) => t.id === item.theme);
              const pair = `${item.content.groom?.short || ""} & ${item.content.bride?.short || ""}`;
              return (
                <li key={item.slug} className={`${card} flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6`}>
                  {theme && (
                    // eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu
                    <img
                      src={theme.poster}
                      alt=""
                      width={600}
                      height={1233}
                      loading="lazy"
                      className="aspect-[600/1233] w-[96px] shrink-0 self-start rounded-xl border border-[#F4EDE1]/12 object-cover object-top shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:w-[116px]"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-[#F4EDE1] [overflow-wrap:anywhere] sm:text-[32px]">
                        {pair}
                      </h2>
                      {item.published && item.accepting === false && (
                        <span className="inline-flex items-center rounded-full border border-[#F0A08A]/30 bg-[#F0A08A]/10 px-3 py-1 text-[13px] font-medium text-[#F0A08A]">
                          Đã khoá hồi âm
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-medium ${
                          item.published
                            ? "border-[#D9A86C]/35 bg-[#D9A86C]/12 text-[#D9A86C]"
                            : "border-[#F4EDE1]/15 bg-white/[0.05] text-[#C9BCA6]"
                        }`}
                      >
                        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${item.published ? "bg-[#D9A86C]" : "bg-[#8F8372]"}`} />
                        {item.published ? "Đã công khai" : "Chưa công khai"}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[14px] text-[#A89B86]">
                      Mẫu <span className="text-[#D8CCB6]">{theme?.name || item.theme}</span>
                      {item.content.date ? ` · ${when(item.content.date)}` : ""}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="inline-flex items-center rounded-lg border border-[#F4EDE1]/10 bg-[#120F0D]/70 px-3 py-1 text-[#E9DFCD]">
                        {item.rsvp_count} xác nhận · {item.wish_count} lời chúc
                      </span>
                      {typeof item.views_count === "number" && item.views_count > 0 && (
                        <span className="inline-flex items-center rounded-lg border border-[#F4EDE1]/10 bg-[#120F0D]/70 px-3 py-1 tabular-nums text-[#C9BCA6]">
                          {item.views_count.toLocaleString("vi-VN")} lượt mở
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-lg border border-[#F4EDE1]/8 bg-white/[0.02] px-3 py-1 font-mono text-[13px] text-[#A89B86] [overflow-wrap:anywhere]">
                        /t/{item.slug}/
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#F4EDE1]/8 pt-4">
                      <a
                        href={`/t/${item.slug}/`}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#E2B57B] to-[#D19E5E] px-5 text-[14px] font-semibold text-[#1A140F] shadow-[0_8px_20px_rgba(217,168,108,0.2)] transition-all hover:-translate-y-0.5 hover:from-[#EAC18B] hover:to-[#D9A86C]"
                      >
                        {item.published ? "Mở thiệp" : "Xem thử"}
                      </a>
                      <a href={`/quan-ly/${encodeURIComponent(item.slug)}/`} className={`${ghost} !min-h-[42px] !px-4`}>
                        Xem khách ({item.rsvp_count} hồi âm, {item.wish_count} lời chúc)
                      </a>
                      <a href={`/tao-thiep/?sua=${encodeURIComponent(item.slug)}`} className={`${ghost} !min-h-[42px] !px-4`}>
                        Sửa nội dung
                      </a>
                      {items.length < limit && (
                        <a href={`/tao-thiep/?nhan-ban=${encodeURIComponent(item.slug)}`} className={`${ghost} !min-h-[42px] !px-4`}>
                          Nhân bản
                        </a>
                      )}
                      <button type="button" onClick={() => copy(item.slug)} className={`${ghost} !min-h-[42px] !px-4`}>
                        {copied === item.slug ? "✓ Đã chép" : "Chép đường dẫn"}
                      </button>
                      {paymentEnabled && !item.activated_at && (
                        <button type="button" onClick={() => setActivating(item)} className={`${ghost} !min-h-[42px] !border-[#D9A86C]/50 !px-4 !text-[#D9A86C]`}>
                          Kích hoạt thiệp
                        </button>
                      )}
                      <button type="button" onClick={() => setDoomed(item)} className={`${danger} !min-h-[42px] sm:ml-auto`}>
                        Xoá thiệp
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {items.length < limit ? (
            <a href="/tao-thiep/" className={`${ghost} mt-8`}>+ Tạo thêm thiệp</a>
          ) : (
            <p className="mt-8 text-[14px] text-[#A89B86]">Bạn đã tạo đủ {limit} thiệp, mức tối đa của mỗi tài khoản.</p>
          )}
        </>
      )}
      {activating && <ActivateDialog item={activating} onClose={() => setActivating(null)} />}
      {doomed && (
        <DeleteDialog
          item={doomed}
          onClose={() => setDoomed(null)}
          onDeleted={() => { setItems((list) => list && list.filter((i) => i.slug !== doomed.slug)); setDoomed(null); }}
        />
      )}
    </>
  );
}
