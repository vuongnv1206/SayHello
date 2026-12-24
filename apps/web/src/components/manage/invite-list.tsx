"use client";

import { useEffect, useState } from "react";
import { card, ghost, primary } from "@/components/ui/couple-styles";
import { ActivateDialog, DeleteDialog, type InviteListItem, type ThemeLabel } from "./invite-dialogs";
import { InviteCard } from "./invite-card";

export type { ThemeLabel } from "./invite-dialogs";

export function InviteList({ themes, limit, paymentEnabled = false }: { themes: ThemeLabel[]; limit: number; paymentEnabled?: boolean }) {
  const [items, setItems] = useState<InviteListItem[] | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [doomed, setDoomed] = useState<InviteListItem | null>(null);
  const [activating, setActivating] = useState<InviteListItem | null>(null);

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

  if (error) return <p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">{error}</p>;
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
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-elevated px-4 py-3.5 shadow-[var(--shadow-card)] sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-[6px] border border-accent/35 bg-accent-soft text-[15px] font-semibold text-accent">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] text-ink-soft">Tài khoản</p>
            <p className="truncate text-[14px] font-medium text-ink">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && items.length < limit && (
            <a href="/tao-thiep/" className="inline-flex min-h-[44px] items-center rounded-[6px] bg-accent px-4 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
              + Tạo thiệp mới
            </a>
          )}
          <button type="button" onClick={logout} className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-line-strong px-4 text-[14px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink">
            Đăng xuất
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className={`${card} py-12 text-center`}>
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-[6px] border border-accent/30 bg-accent-soft text-accent">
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
            {items.map((item) => (
              <InviteCard
                key={item.slug}
                item={item}
                theme={themes.find((t) => t.id === item.theme)}
                canClone={items.length < limit}
                copied={copied === item.slug}
                paymentEnabled={paymentEnabled}
                onCopy={() => copy(item.slug)}
                onActivate={() => setActivating(item)}
                onDelete={() => setDoomed(item)}
              />
            ))}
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
