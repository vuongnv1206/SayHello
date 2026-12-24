"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { card, ghost, primary } from "@/components/ui/couple-styles";
import { SectionHeader } from "@/components/ui/form-controls";
import { LivePreview } from "./live-preview";
import { PhotoEditor } from "./photos/photo-editor";
import { ThemePicker } from "./sections/theme-picker";
import { CoupleInfoSection } from "./sections/couple-info";
import { EventsSection } from "./sections/events-section";
import { BankSection } from "./sections/bank-section";
import { TextsMusicSection } from "./sections/texts-music";
import { PublishSection } from "./sections/publish-section";
import { VowsFields } from "./sections/vows-fields";
import { useInviteDraft } from "./use-invite-draft";
import type { ThemeChoice } from "./types";

export type { ThemeChoice } from "./types";

export function InviteEditor({
  themes: catalog,
  banks,
  tracks,
  fxPresets = [],
  revealStyles = [],
}: {
  themes: ThemeChoice[];
  banks: [string, string][];
  tracks: [string, string][];
  fxPresets?: [string, string][];
  revealStyles?: [string, string][];
}) {
  const s = useInviteDraft(catalog);
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (previewOpen) previewDialogRef.current?.showModal();
  }, [previewOpen]);

  if (!s.ready) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-ink-muted`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/35 border-t-accent" />
        Đang tải trình chỉnh sửa...
      </div>
    );
  }

  const news = s.theme === "tin-hy";
  const current = s.themes.find((t) => t.id === s.theme);
  const filledAccounts = s.accounts.filter((a) => a.bankCode && a.number.trim()).length;
  const hasCustomCopyOrAudio = Boolean(s.voice || s.music || s.letter.trim() || s.rsvpLead.trim() || s.thanks.trim());
  const checklist = [
    { label: "Tên hai bạn", done: Boolean(s.groom.trim() && s.bride.trim()), href: "#h-doi" },
    { label: news ? "Ngày báo hỷ (tuỳ chọn)" : "Giờ & địa điểm lễ", done: news || s.events.some((e) => Boolean(e.title.trim() && e.date && e.venue.trim())), href: "#h-le" },
    { label: "Đường dẫn thiệp", done: s.address.trim().length >= 3, href: "#h-dc" },
    ...(news ? [] : [{ label: "Mừng cưới (tuỳ chọn)", done: filledAccounts > 0, href: "#h-mung" }]),
  ];
  const readyRequired = checklist.slice(0, 3).filter((c) => c.done).length;

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <form onSubmit={s.submit} className="flex min-w-0 flex-col gap-10 pb-20 xl:pb-0">
        <div className="rounded-[6px] border border-line bg-elevated p-4 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] font-semibold text-ink">
              Mức độ sẵn sàng: <span className="text-accent tabular-nums">{readyRequired}/3 mục bắt buộc</span>
            </p>
            <span className="text-[13px] text-ink-muted">
              {readyRequired === 3 ? "Đã đủ thông tin để lưu và gửi khách" : "Điền đủ 3 mục bắt buộc để tạo đường dẫn"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {checklist.map((item) => (
              <a key={item.label} href={item.href} className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] border px-3 text-[13px] transition-colors ${item.done ? "border-accent/40 bg-accent-soft font-medium text-accent" : "border-line bg-subtle/60 text-ink-muted hover:border-accent hover:text-ink"}`}>
                <span aria-hidden="true">{item.done ? "✓" : "○"}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>

        {s.clonedFrom && (
          <div role="status" className="rounded-[6px] border border-accent/40 bg-accent-soft px-4 py-3 text-[14px] text-ink">
            Đang nhân bản từ <span className="font-mono text-accent">/t/{s.clonedFrom}/</span> — bạn có thể đổi thứ tự hai họ, buổi chính hoặc số tài khoản rồi lưu thành thiệp mới.
          </div>
        )}
        {s.draftRestored && !s.clonedFrom && !s.editing && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-subtle/60 px-4 py-3 text-[14px] text-ink-muted">
            <span>Đã khôi phục bản nháp tự lưu trên trình duyệt này.</span>
            <button type="button" onClick={s.clearDraft} className="cursor-pointer text-[13px] font-medium text-accent underline underline-offset-4 hover:text-accent-hover">Xoá bản nháp</button>
          </div>
        )}

        <nav aria-label="Chuyển nhanh mục chỉnh sửa" className="no-scrollbar sticky top-[72px] z-20 -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto rounded-[6px] border border-line bg-elevated/95 p-1.5 shadow-[var(--shadow-card)] backdrop-blur-md">
          {([["#h-mau", "01 Mẫu"], ["#h-doi", "02 Hai bạn"], ["#h-le", "03 Lịch lễ"], ["#h-anh", "Ảnh cưới"], ["#h-mung", "04 Mừng cưới"], ["#h-loi", "05 Lời & Nhạc"], ["#h-dc", "06 Xuất bản"]] as const)
            .filter(([href]) => !news || href !== "#h-mung")
            .map(([href, text]) => (
              <a key={href} href={href} className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink">
                {text}
              </a>
            ))}
        </nav>

        <ThemePicker themes={s.themes} theme={s.theme} palette={s.palette} onSelectTheme={(id) => { s.setTheme(id); s.setPalette(""); }} onSelectPalette={s.setPalette} />

        <CoupleInfoSection
          groom={s.groom} bride={s.bride} groomFull={s.groomFull} brideFull={s.brideFull} order={s.order} families={s.families} hasFamilies={s.hasFamilies}
          onGroom={s.setGroom} onBride={s.setBride} onGroomFull={s.setGroomFull} onBrideFull={s.setBrideFull} onOrder={s.setOrder} onPatchFamily={s.patchFamily}
        />

        <EventsSection
          theme={s.theme} news={news} events={s.events} main={s.main} city={s.city}
          onSetEvents={s.setEvents} onSetMain={s.setMain} onPatchEvent={s.patchEvent} onPatchDate={s.patchDate} onCity={s.setCity}
        />

        {["vows", "hiyori-b", "exhibit", "botanical-pressed-wildflower"].includes(s.theme) && <VowsFields botanical={s.theme==="botanical-pressed-wildflower"} exhibit={s.theme === "exhibit"} hiyori={s.theme === "hiyori-b"} value={s.vows} onChange={s.setVows} />}

        <section className={card} aria-labelledby="h-anh">
          <SectionHeader step="Ảnh" id="h-anh" title="Ảnh cưới của hai bạn" />
          {s.theme === "phong-su-cuoi" && <p className="mb-4 text-sm text-ink-muted">Đặt tên chương ở ảnh đầu nhóm. Những ảnh tiếp theo ở cùng chương cho đến khi có tên mới. Bấm lưu thiệp sau khi sắp xếp ảnh.</p>}
          <PhotoEditor flush={s.flushPhotos} key={JSON.stringify([s.editing, s.theme])} theme={s.theme} palette={s.palette} restorePalette={s.setPalette} chapters={s.theme === "phong-su-cuoi" ? s.chapters : undefined} setChapters={s.setChapters} slug={s.editing || ""} onChange={s.bumpPhotos} />
        </section>

        {!news && <BankSection accounts={s.accounts} banks={banks} filledAccounts={filledAccounts} onPatchAccount={s.patchAccount} />}

        <TextsMusicSection
          theme={s.theme} news={news} voice={s.voice} music={s.music} musicStart={s.musicStart} letter={s.letter} rsvpLead={s.rsvpLead} thanks={s.thanks} tracks={tracks} hasCustomCopyOrAudio={hasCustomCopyOrAudio}
          onVoice={s.setVoice} onMusic={s.setMusic} onMusicStart={s.setMusicStart} onLetter={s.setLetter} onRsvpLead={s.setRsvpLead} onThanks={s.setThanks}
        />

        <PublishSection
          address={s.address} editing={s.editing} published={s.published} effects={s.effects} fxPreset={s.fxPreset} revealStyle={s.revealStyle} accepting={s.accepting} news={news}
          fxPresets={fxPresets} revealStyles={revealStyles}
          onSlug={s.setSlug} onPublished={s.setPublished} onEffects={s.setEffects} onFxPreset={s.setFxPreset} onRevealStyle={s.setRevealStyle} onAccepting={s.setAccepting}
        />

        {s.error && <p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">{s.error}</p>}

        <div className="sticky bottom-0 z-30 -mx-5 flex flex-wrap items-center gap-2.5 border-t border-line bg-elevated/95 px-5 py-3 shadow-lg backdrop-blur-md sm:-mx-8 sm:px-8 xl:static xl:mx-0 xl:border-t-0 xl:bg-transparent xl:px-0 xl:py-0 xl:pt-2 xl:shadow-none xl:backdrop-blur-none">
          <button type="submit" disabled={s.saving} className={`${primary} flex-1 xl:flex-none`}>{s.saving ? "Đang lưu..." : s.editing ? "Lưu thay đổi" : "Tạo thiệp"}</button>
          <button type="button" onClick={() => setPreviewOpen(true)} className={`${ghost} flex-1 xl:hidden`}>Xem trước thiệp</button>
          <Link href="/quan-ly/" className={`${ghost} hidden sm:inline-flex`}>Quay lại</Link>
        </div>
      </form>

      {current && (
        <aside className="hidden xl:sticky xl:top-24 xl:block" aria-label="Xem trước thiệp">
          <LivePreview payload={s.previewPayload} themeName={current.name} poster={current.poster} hasAnnounce={Boolean(current.hasAnnounce)} />
        </aside>
      )}

      {previewOpen && current && (
        <dialog ref={previewDialogRef} onClose={() => setPreviewOpen(false)} aria-label="Xem trước thiệp" className="m-auto max-h-[94vh] w-[min(96vw,420px)] overflow-y-auto rounded-[6px] border border-line-strong bg-elevated p-4 text-ink backdrop:bg-black/75">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[14px] font-medium text-accent">Xem trước thiệp</span>
            <button type="button" onClick={() => previewDialogRef.current?.close()} className="inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border border-line-strong px-3.5 text-[13px] text-ink">Đóng</button>
          </div>
          <LivePreview payload={s.previewPayload} themeName={current.name} poster={current.poster} hasAnnounce={Boolean(current.hasAnnounce)} autoStart />
        </dialog>
      )}
    </div>
  );
}
