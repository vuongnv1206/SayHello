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
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-kich-hoat" className="m-auto w-[min(94vw,460px)] rounded-[4px] border border-line-strong bg-elevated p-6 text-ink shadow-2xl backdrop:bg-black/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-accent">Thanh toán từng thiệp</p>
          <h2 id="h-kich-hoat" className="mt-0.5 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink">Kích hoạt thiệp</h2>
        </div>
        <button type="button" onClick={() => ref.current?.close()} className={`${ghost} !px-4 text-[13px]`}>Đóng</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-[4px] border border-danger-border bg-danger-soft px-4 py-3 text-[14px] text-danger">{error}</p>}
      {loading && !order && (
        <div className="mt-6 flex items-center gap-3 text-[15px] text-ink-muted">
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          Đang tạo mã VietQR...
        </div>
      )}
      {order && (
        <div className="mt-4 flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- mã VietQR chuyển khoản */}
          <img src={order.qrUrl} alt={`Mã VietQR đơn ${order.code}`} width={260} height={320} className="w-[240px] rounded-[4px] border border-line bg-white p-2 shadow-md" />
          <dl className="mt-4 grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[4px] border border-line bg-subtle/70 p-4 text-left text-[14px]">
            <dt className="text-ink-muted">Số tiền</dt>
            <dd className="font-semibold text-accent">
              {vnd(order.amount)}
              {order.discountPct ? ` (đã giảm ${order.discountPct}%)` : ""}
            </dd>
            <dt className="text-ink-muted">Ngân hàng</dt><dd className="text-ink">{order.bankCode} — {order.accountNumber}</dd>
            <dt className="text-ink-muted">Chủ TK</dt><dd className="text-ink">{order.accountName}</dd>
            <dt className="text-ink-muted">Nội dung CK</dt><dd className="font-mono font-semibold text-ink">{order.code}</dd>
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
              className={`${field} !min-h-[44px] font-mono text-[14px]`}
            />
            <button type="submit" disabled={loading || !promo.trim()} className={`${ghost} shrink-0 !px-4 text-[13px]`}>
              Áp dụng
            </button>
          </form>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
            Giữ nguyên nội dung chuyển khoản <strong className="font-mono text-ink">{order.code}</strong> để hệ thống tự động kích hoạt thiệp sau ít giây.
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
    <dialog ref={ref} onClose={onClose} aria-labelledby="h-xoa" className="m-auto w-[min(92vw,460px)] rounded-[4px] border border-line-strong bg-elevated p-6 text-ink shadow-2xl backdrop:bg-black/70">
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
          <button type="submit" disabled={busy || typed.trim() !== item.slug} className={`${danger} !px-5`}>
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
      <p role="alert" className="rounded-[4px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">
        {error}
      </p>
    );
  }
  if (!items) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-ink-muted`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
        Đang tải danh sách thiệp...
      </div>
    );
  }

  const initial = (email.trim()[0] || "S").toUpperCase();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-line bg-elevated px-4 py-3.5 shadow-[var(--shadow-card)] sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] border border-accent/35 bg-accent-soft text-[15px] font-semibold text-accent">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-ink-soft">Tài khoản</p>
            <p className="truncate text-[14px] font-medium text-ink">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && items.length < limit && (
            <a href="/tao-thiep/" className="inline-flex min-h-[44px] items-center rounded-[4px] bg-accent px-4 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
              + Tạo thiệp mới
            </a>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[4px] border border-line-strong px-4 text-[14px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className={`${card} py-12 text-center`}>
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-[4px] border border-accent/30 bg-accent-soft text-accent">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-7 w-7">
              <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 8.5H16M8 12.5H13M8 16.5H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="font-[family-name:var(--font-serif)] text-[32px] leading-tight text-ink">Bạn chưa có thiệp nào</p>
          <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-ink-muted">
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
                      className="aspect-[600/1233] w-[96px] shrink-0 self-start rounded-[4px] border border-line object-cover object-top shadow-md sm:w-[116px]"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink [overflow-wrap:anywhere] sm:text-[32px]">
                        {pair}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.published && item.accepting === false && (
                          <span className="inline-flex items-center rounded-[4px] border border-danger-border bg-danger-soft px-3 py-1 text-[13px] font-medium text-danger">
                            Đã khoá hồi âm
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1 text-[13px] font-medium ${
                            item.published
                              ? "border-accent/35 bg-accent-soft text-accent"
                              : "border-line bg-subtle text-ink-muted"
                          }`}
                        >
                          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-[4px] ${item.published ? "bg-accent" : "bg-ink-soft"}`} />
                          {item.published ? "Đã công khai" : "Chưa công khai"}
                        </span>
                      </div>
                    </div>

                    <p className="mt-1.5 text-[14px] text-ink-muted">
                      Mẫu <span className="font-medium text-ink">{theme?.name || item.theme}</span>
                      {item.content.date ? ` — ${when(item.content.date)}` : ""}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="inline-flex items-center rounded-[4px] border border-line bg-subtle px-3 py-1 font-medium text-ink">
                        {item.rsvp_count} xác nhận · {item.wish_count} lời chúc
                      </span>
                      {typeof item.views_count === "number" && item.views_count > 0 && (
                        <span className="inline-flex items-center rounded-[4px] border border-line bg-subtle px-3 py-1 tabular-nums text-ink-muted">
                          {item.views_count.toLocaleString("vi-VN")} lượt mở
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-[4px] border border-line bg-elevated px-3 py-1 font-mono text-[13px] text-ink-muted [overflow-wrap:anywhere]">
                        /t/{item.slug}/
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
                      <a
                        href={`/t/${item.slug}/`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                      >
                        {item.published ? "Mở thiệp" : "Xem thử"}
                      </a>
                      <a href={`/quan-ly/${encodeURIComponent(item.slug)}/`} className={`${ghost} !px-4`}>
                        Xem khách ({item.rsvp_count} hồi âm, {item.wish_count} lời chúc)
                      </a>
                      <a href={`/tao-thiep/?sua=${encodeURIComponent(item.slug)}`} className={`${ghost} !px-4`}>
                        Sửa nội dung
                      </a>
                      {items.length < limit && (
                        <a href={`/tao-thiep/?nhan-ban=${encodeURIComponent(item.slug)}`} className={`${ghost} !px-4`}>
                          Nhân bản
                        </a>
                      )}
                      <button type="button" onClick={() => copy(item.slug)} className={`${ghost} !px-4`}>
                        {copied === item.slug ? "✓ Đã chép" : "Chép đường dẫn"}
                      </button>
                      {paymentEnabled && !item.activated_at && (
                        <button type="button" onClick={() => setActivating(item)} className={`${ghost} !border-accent !px-4 !text-accent`}>
                          Kích hoạt thiệp
                        </button>
                      )}
                      <button type="button" onClick={() => setDoomed(item)} className={`${danger} sm:ml-auto`}>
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
            <p className="mt-8 text-[14px] text-ink-muted">Bạn đã tạo đủ {limit} thiệp, mức tối đa của mỗi tài khoản.</p>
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
