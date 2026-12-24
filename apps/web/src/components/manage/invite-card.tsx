"use client";

import { card, danger, ghost } from "@/components/ui/couple-styles";
import type { InviteListItem, ThemeLabel } from "./invite-dialogs";

const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

export function InviteCard({
  item,
  theme,
  canClone,
  copied,
  paymentEnabled,
  onCopy,
  onActivate,
  onDelete,
}: {
  item: InviteListItem;
  theme?: ThemeLabel;
  canClone: boolean;
  copied: boolean;
  paymentEnabled: boolean;
  onCopy: () => void;
  onActivate: () => void;
  onDelete: () => void;
}) {
  const pair = `${item.content.groom?.short || ""} & ${item.content.bride?.short || ""}`;

  return (
    <li className={`${card} flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6`}>
      {theme && (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu
        <img
          src={theme.poster}
          alt=""
          width={600}
          height={1233}
          loading="lazy"
          className="aspect-[600/1233] w-[96px] shrink-0 self-start rounded-[6px] border border-line object-cover object-top shadow-md sm:w-[116px]"
        />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink [overflow-wrap:anywhere] sm:text-[32px]">{pair}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {item.published && item.accepting === false && (
              <span className="inline-flex items-center rounded-[6px] border border-danger-border bg-danger-soft px-3 py-1 text-[13px] font-medium text-danger">Đã khoá hồi âm</span>
            )}
            <span className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-1 text-[13px] font-medium ${item.published ? "border-accent/35 bg-accent-soft text-accent" : "border-line bg-subtle text-ink-muted"}`}>
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-[6px] ${item.published ? "bg-accent" : "bg-ink-soft"}`} />
              {item.published ? "Đã công khai" : "Chưa công khai"}
            </span>
          </div>
        </div>

        <p className="mt-1.5 text-[14px] text-ink-muted">
          Mẫu <span className="font-medium text-ink">{theme?.name || item.theme}</span>
          {item.content.date ? ` — ${when(item.content.date)}` : ""}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="inline-flex items-center rounded-[6px] border border-line bg-subtle px-3 py-1 font-medium text-ink">
            {item.rsvp_count} xác nhận · {item.wish_count} lời chúc
          </span>
          {typeof item.views_count === "number" && item.views_count > 0 && (
            <span className="inline-flex items-center rounded-[6px] border border-line bg-subtle px-3 py-1 tabular-nums text-ink-muted">
              {item.views_count.toLocaleString("vi-VN")} lượt mở
            </span>
          )}
          <span className="inline-flex items-center rounded-[6px] border border-line bg-elevated px-3 py-1 font-mono text-[13px] text-ink-muted [overflow-wrap:anywhere]">
            /t/{item.slug}/
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
          <a href={`/t/${item.slug}/`} className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-colors hover:bg-accent-hover">
            {item.published ? "Mở thiệp" : "Xem thử"}
          </a>
          <a href={`/quan-ly/${encodeURIComponent(item.slug)}/`} className={`${ghost} !px-4`}>
            Xem khách ({item.rsvp_count} hồi âm, {item.wish_count} lời chúc)
          </a>
          <a href={`/tao-thiep/?sua=${encodeURIComponent(item.slug)}`} className={`${ghost} !px-4`}>Sửa nội dung</a>
          {canClone && (
            <a href={`/tao-thiep/?nhan-ban=${encodeURIComponent(item.slug)}`} className={`${ghost} !px-4`}>Nhân bản</a>
          )}
          <button type="button" onClick={onCopy} className={`${ghost} !px-4`}>{copied ? "✓ Đã chép" : "Chép đường dẫn"}</button>
          {paymentEnabled && !item.activated_at && (
            <button type="button" onClick={onActivate} className={`${ghost} !border-accent !px-4 !text-accent`}>Kích hoạt thiệp</button>
          )}
          <button type="button" onClick={onDelete} className={`${danger} sm:ml-auto`}>Xoá thiệp</button>
        </div>
      </div>
    </li>
  );
}
