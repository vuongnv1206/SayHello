"use client";

// Hộp sửa nhanh mở khi chạm trực tiếp vào bản xem trước hoặc thanh chọn nhanh.
// Trên desktop hiển thị dạng popup nổi gọn; trên điện thoại hiển thị dạng bottom sheet.
import { useState } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { field, ghost, label, primary } from "@/components/ui/couple-styles";
import { WeddingDateTimePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/form-controls";
import {
  LETTER_PRESETS,
  RSVP_PRESETS,
  THANKS_PRESETS,
  TITLES,
  WHO,
  type AccountForm,
  type EventForm,
  type ThemeChoice,
} from "./types";

export type QuickEditTarget =
  | "couple"
  | "events"
  | "texts"
  | "rsvpLead"
  | "bank"
  | "palette"
  | "photos"
  | "editorial";

const TITLES_BY_TARGET: Record<QuickEditTarget, string> = {
  couple: "Tên hai bạn",
  events: "Buổi lễ chính",
  texts: "Lời văn & cảm ơn",
  rsvpLead: "Lời mời hồi âm",
  bank: "Mừng cưới",
  palette: "Bảng màu mẫu",
  photos: "Ảnh cưới",
  editorial: "Trang riêng",
};

function ToneChips({
  presets,
  currentValue,
  onPick,
}: {
  presets: readonly { tone: string; text: string }[];
  currentValue: string;
  onPick: (next: string) => void;
}) {
  const [previous, setPrevious] = useState<string | null>(null);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {presets.map((p) => (
        <button
          key={p.tone}
          type="button"
          onClick={() => {
            if (currentValue.trim() && currentValue !== p.text) setPrevious(currentValue);
            onPick(p.text);
          }}
          className={`inline-flex min-h-[34px] cursor-pointer items-center rounded-[6px] border px-3 text-[13px] transition-colors ${
            currentValue === p.text
              ? "border-accent bg-accent-soft font-medium text-accent"
              : "border-line bg-subtle/70 text-ink-muted hover:border-accent/60 hover:text-ink"
          }`}
        >
          {p.tone}
        </button>
      ))}
      {previous !== null && (
        <button
          type="button"
          onClick={() => {
            onPick(previous);
            setPrevious(null);
          }}
          className="inline-flex min-h-[34px] cursor-pointer items-center px-2 text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80"
        >
          Hoàn tác
        </button>
      )}
    </div>
  );
}

export function QuickEditSheet({
  target,
  onClose,
  snippet,
  theme,
  currentTheme,
  palette,
  news,
  groom,
  bride,
  order,
  mainEvent,
  mainIndex,
  letter,
  rsvpLead,
  thanks,
  accounts,
  banks,
  onPalette,
  onGroom,
  onBride,
  onOrder,
  onPatchEvent,
  onPatchDate,
  onLetter,
  onRsvpLead,
  onThanks,
  onPatchAccount,
  onJumpToSection,
}: {
  target: QuickEditTarget | null;
  onClose: () => void;
  snippet?: string;
  theme: string;
  currentTheme?: ThemeChoice;
  palette: string;
  news: boolean;
  groom: string;
  bride: string;
  order: string;
  mainEvent: EventForm;
  mainIndex: number;
  letter: string;
  rsvpLead: string;
  thanks: string;
  accounts: AccountForm[];
  banks: [string, string][];
  onPalette: (v: string) => void;
  onGroom: (v: string) => void;
  onBride: (v: string) => void;
  onOrder: (v: string) => void;
  onPatchEvent: (i: number, patch: Partial<EventForm>) => void;
  onPatchDate: (i: number, date: string) => void;
  onLetter: (v: string) => void;
  onRsvpLead: (v: string) => void;
  onThanks: (v: string) => void;
  onPatchAccount: (i: number, patch: Partial<AccountForm>) => void;
  onJumpToSection: (hash: string) => void;
}) {
  const open = Boolean(target);

  function jump(hash: string) {
    onClose();
    window.setTimeout(() => {
      onJumpToSection(hash);
    }, 60);
  }

  return (
    <RadixDialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px]" />
        <RadixDialog.Content
          aria-describedby={snippet ? "quick-edit-snippet" : undefined}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-[14px] border border-line-strong bg-elevated p-5 text-ink shadow-2xl outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[min(92vw,420px)] sm:rounded-[10px]"
        >
          <div className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-3">
            <div className="min-w-0">
              <p className="text-[12.5px] font-medium text-accent">Sửa nhanh trên thiệp</p>
              <RadixDialog.Title className="mt-0.5 text-[18px] font-semibold leading-snug text-ink">
                {target ? TITLES_BY_TARGET[target] : ""}
              </RadixDialog.Title>
              {snippet && (
                <p id="quick-edit-snippet" className="mt-1 truncate text-[13px] text-ink-muted">
                  Vừa chạm: “{snippet}”
                </p>
              )}
            </div>
            <RadixDialog.Close asChild>
              <button
                type="button"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line text-[16px] text-ink-muted hover:border-accent hover:text-ink"
                aria-label="Đóng hộp sửa nhanh"
              >
                ×
              </button>
            </RadixDialog.Close>
          </div>

          {target === "couple" && (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="qe-groom" className={label}>Tên chú rể</label>
                  <input id="qe-groom" autoFocus maxLength={30} value={groom} onChange={(e) => onGroom(e.target.value)} placeholder="Nhật Minh" className={field} />
                </div>
                <div>
                  <label htmlFor="qe-bride" className={label}>Tên cô dâu</label>
                  <input id="qe-bride" maxLength={30} value={bride} onChange={(e) => onBride(e.target.value)} placeholder="Thanh Trúc" className={field} />
                </div>
              </div>
              <div>
                <label htmlFor="qe-order" className={label}>Thứ tự đứng trước</label>
                <Select id="qe-order" value={order} onChange={onOrder}>
                  <option value="groom-first">Chú rể đứng trước</option>
                  <option value="bride-first">Cô dâu đứng trước</option>
                </Select>
              </div>
              <button type="button" onClick={() => jump("#h-doi")} className="self-start text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80">
                Mở thêm họ tên đầy đủ &amp; hai gia đình
              </button>
            </div>
          )}

          {target === "events" && (
            <div className="flex flex-col gap-3.5">
              <div>
                <label htmlFor="qe-title" className={label}>Tên buổi lễ</label>
                <input id="qe-title" autoFocus maxLength={40} value={mainEvent.title} onChange={(e) => onPatchEvent(mainIndex, { title: e.target.value })} placeholder="Lễ thành hôn" className={field} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TITLES.slice(0, 4).map((t) => (
                    <button key={t} type="button" onClick={() => onPatchEvent(mainIndex, { title: t })} className={`cursor-pointer rounded-[6px] border px-2.5 py-1 text-[12.5px] ${mainEvent.title === t ? "border-accent bg-accent-soft text-accent" : "border-line bg-subtle/60 text-ink-muted hover:text-ink"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="qe-date" className={label}>Ngày và giờ</label>
                <WeddingDateTimePicker id="qe-date" value={mainEvent.date} onChange={(next) => onPatchDate(mainIndex, next)} />
              </div>
              <div>
                <label htmlFor="qe-venue" className={label}>Địa điểm</label>
                <input id="qe-venue" maxLength={80} value={mainEvent.venue} onChange={(e) => onPatchEvent(mainIndex, { venue: e.target.value })} placeholder="Nhà hàng Bên Sông" className={field} />
              </div>
              <div>
                <label htmlFor="qe-address" className={label}>Địa chỉ chi tiết</label>
                <input id="qe-address" maxLength={120} value={mainEvent.address} onChange={(e) => onPatchEvent(mainIndex, { address: e.target.value })} placeholder="12 Lê Lợi, Huế" className={field} />
              </div>
              <button type="button" onClick={() => jump("#h-le")} className="self-start text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80">
                Thêm hoặc sửa buổi lễ khác
              </button>
            </div>
          )}

          {target === "rsvpLead" && (
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="qe-rsvp" className={`${label} !mb-0`}>Lời mời xác nhận tham dự</label>
                <span className="text-[12.5px] text-ink-soft tabular-nums">{rsvpLead.length}/200</span>
              </div>
              <textarea id="qe-rsvp" autoFocus rows={3} maxLength={200} value={rsvpLead} onChange={(e) => onRsvpLead(e.target.value)} placeholder="Chọn giọng gợi ý bên dưới hoặc tự viết..." className={`${field} py-3`} />
              <ToneChips presets={RSVP_PRESETS} currentValue={rsvpLead} onPick={onRsvpLead} />
            </div>
          )}

          {target === "texts" && (
            <div className="flex flex-col gap-4">
              {(theme === "thu-tay" || news) && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="qe-letter" className={`${label} !mb-0`}>{news ? "Lời báo tin" : "Nội dung Thư Tay"}</label>
                    <span className="text-[12.5px] text-ink-soft tabular-nums">{letter.length}/800</span>
                  </div>
                  <textarea id="qe-letter" rows={4} maxLength={800} value={letter} onChange={(e) => onLetter(e.target.value)} placeholder="Viết lời nhắn gửi tới khách..." className={`${field} py-3`} />
                  <ToneChips presets={LETTER_PRESETS} currentValue={letter} onPick={onLetter} />
                </div>
              )}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="qe-thanks" className={`${label} !mb-0`}>Lời cảm ơn cuối thiệp</label>
                  <span className="text-[12.5px] text-ink-soft tabular-nums">{thanks.length}/200</span>
                </div>
                <textarea id="qe-thanks" autoFocus rows={3} maxLength={200} value={thanks} onChange={(e) => onThanks(e.target.value)} placeholder="Chọn giọng gợi ý bên dưới hoặc tự viết..." className={`${field} py-3`} />
                <ToneChips presets={THANKS_PRESETS} currentValue={thanks} onPick={onThanks} />
              </div>
              <button type="button" onClick={() => jump("#h-loi")} className="self-start text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80">
                Chọn nhạc nền &amp; cách xưng hô
              </button>
            </div>
          )}

          {target === "bank" && (
            <div className="flex flex-col gap-4">
              {WHO.map((who, i) => (
                <div key={who} className="rounded-[6px] border border-line bg-subtle/50 p-3">
                  <p className="mb-2 text-[13px] font-semibold text-accent">Tài khoản {who.toLowerCase()}</p>
                  <div className="flex flex-col gap-2.5">
                    <Select ariaLabel={`Ngân hàng ${who.toLowerCase()}`} size="sm" value={accounts[i].bankCode} onChange={(next) => onPatchAccount(i, { bankCode: next })}>
                      <option value="">Không dùng</option>
                      {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </Select>
                    <input inputMode="numeric" maxLength={20} value={accounts[i].number} onChange={(e) => onPatchAccount(i, { number: e.target.value.replace(/\D/g, "") })} placeholder="Số tài khoản" className={`${field} !min-h-[42px] text-[14px]`} />
                    <input maxLength={40} value={accounts[i].name} onChange={(e) => onPatchAccount(i, { name: e.target.value })} placeholder="Tên chủ tài khoản" className={`${field} !min-h-[42px] text-[14px]`} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {target === "palette" && currentTheme && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {[{ id: "", name: "Mặc định", swatch: [] as string[] }, ...currentTheme.topics].map((p) => {
                  const active = p.id === palette;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onPalette(p.id)}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[6px] border px-3.5 text-[14px] transition-colors ${active ? "border-accent bg-accent-soft font-medium text-ink" : "border-line bg-subtle/60 text-ink-muted hover:border-accent hover:text-ink"}`}
                    >
                      {p.swatch.length > 0 && <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[4px] border border-white/25" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1] || p.swatch[0]} 50%)` }} />}
                      {p.name}
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={() => jump("#h-mau")} className="self-start text-[13px] font-medium text-accent underline underline-offset-4 hover:opacity-80">
                Đổi sang mẫu thiệp khác
              </button>
            </div>
          )}

          {target === "photos" && (
            <div className="flex flex-col gap-3">
              <p className="text-[14px] leading-relaxed text-ink-muted">
                Tải ảnh, sắp thứ tự và chạm trực tiếp vào ảnh nhỏ để chọn vùng hiển thị ở phần Ảnh cưới.
              </p>
              <button type="button" onClick={() => jump("#h-anh")} className={primary}>
                Mở quản lý ảnh cưới
              </button>
            </div>
          )}

          {target === "editorial" && (
            <div className="flex flex-col gap-3">
              <p className="text-[14px] leading-relaxed text-ink-muted">
                Mục này thuộc trang riêng của mẫu (câu chuyện, lịch trình tiệc, lưu ý cho khách).
              </p>
              <button type="button" onClick={() => jump("#vows-heading")} className={primary}>
                Mở mục Trang riêng
              </button>
            </div>
          )}

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-line pt-3.5">
            <RadixDialog.Close asChild>
              <button type="button" className={`${ghost} !min-h-[40px] !px-5 text-[14px]`}>Xong</button>
            </RadixDialog.Close>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
