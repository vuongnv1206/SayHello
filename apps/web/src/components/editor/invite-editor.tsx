"use client";

// Trình tạo/sửa thiệp Canvas-First: thanh trên mỏng 52px + tấm thiệp thật ở giữa + dock nổi 4 nút ở đáy.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ReleaseConfirm } from "./release-confirm";
import { PreviewShare } from "./preview-share";
import { ThemeTrial } from "./theme-trial";
import { StudioCanvas } from "./studio-canvas";
import type { SceneEntry } from "./scene-index";
import type { CoverFrame } from "./photos/cover-fit";
import { missingFields, StudioSheets, TemplatePickerPopover } from "./studio-sheets";
import type { InlineFieldKey, StudioSheetKey } from "./studio-types";
import { useInviteDraft } from "./use-invite-draft";
import type { ThemeChoice } from "./types";

export type { ThemeChoice } from "./types";

export function InviteEditor({
  themes: catalog,
  banks,
  tracks,
}: {
  themes: ThemeChoice[];
  banks: [string, string][];
  tracks: [string, string][];
  fxPresets?: [string, string][];
  revealStyles?: [string, string][];
}) {
  const s = useInviteDraft(catalog);
  const [confirming,confirmRelease] = useState(false);
  const { commitInlineField, commitCouple, undo, redo, canUndo, canRedo } = s;
  const [selectedEvent, selectEvent] = useState<number | null>(null);
  const [sheet, setSheet] = useState<StudioSheetKey>(null);
  const [coverFrame, setCoverFrame] = useState<CoverFrame>();
  const [sections, setSections] = useState<SceneEntry[]>([]);
  const [destination, setDestination] = useState<SceneEntry | null>(null);
  const [quickFields, setQuickFields] = useState<ReadonlySet<string>>(new Set());
  const missing = missingFields(s.groom, s.bride, s.theme, s.events);
  const [opened, setOpened] = useState(false);
  const [trial, setTrial] = useState<{ theme: ThemeChoice; variant?: string }>();
  const [previewMode, setPreviewMode] = useState(false);
  const [coverSignal, setCoverSignal] = useState(0);
  const [openSignal, setOpenSignal] = useState(0);
  const [coupleSignal, setCoupleSignal] = useState(0);
  const [structuralVersion, setStructuralVersion] = useState(0);
  const [inlineActive, setInlineActive] = useState(false);
  const [cancelSignal, setCancelSignal] = useState(0);
  const [startDismissed, setStartDismissed] = useState(false);
  const showStart = !s.hasPresetTheme && !s.draftRestored && !s.editing && !s.clonedFrom &&
    !startDismissed && !opened && !previewMode && !sheet;

  const currentTheme = s.themes.find((t) => t.id === s.theme);
  const defaultHost = (currentTheme?.topics.find(t => t.id === s.palette) || currentTheme?.topics[0])?.host;
  const mainIndex = s.events[s.main] ? s.main : 0;

  const bumpStructure = useCallback(() => {
    setStructuralVersion((v) => v + 1);
  }, []);

  const handleInlineCommit = useCallback(
    (field: InlineFieldKey, value: string, eventIndex?: number) => {
      commitInlineField(field, value, eventIndex ?? mainIndex);
      if (field === "groom" || field === "bride" || eventIndex !== undefined) bumpStructure();
    },
    [commitInlineField, mainIndex, bumpStructure]
  );

  const handleUndo = useCallback(() => {
    const res = undo();
    if (res.applied && res.structuralChanged) {
      bumpStructure();
    }
  }, [undo, bumpStructure]);

  const handleRedo = useCallback(() => {
    const res = redo();
    if (res.applied && res.structuralChanged) {
      bumpStructure();
    }
  }, [redo, bumpStructure]);

  const handleUndoButtonClick = useCallback(() => {
    if (!canUndo) return;
    if (inlineActive) {
      setCancelSignal((n) => n + 1);
    }
    handleUndo();
  }, [canUndo, inlineActive, handleUndo]);

  const handleRedoButtonClick = useCallback(() => {
    if (!canRedo) return;
    if (inlineActive) {
      setCancelSignal((n) => n + 1);
    }
    handleRedo();
  }, [canRedo, inlineActive, handleRedo]);

  const isUndoBlocked = useCallback(() => {
    if (trial || inlineActive || sheet !== null) return true;
    if (
      typeof document !== "undefined" &&
      document.querySelector('[role="dialog"], [data-radix-popper-content-wrapper]') !== null
    ) {
      return true;
    }
    return false;
  }, [inlineActive, sheet, trial]);

  const handleUndoRequest = useCallback(() => {
    if (isUndoBlocked() || !canUndo) return;
    handleUndo();
  }, [isUndoBlocked, canUndo, handleUndo]);

  const handleRedoRequest = useCallback(() => {
    if (isUndoBlocked() || !canRedo) return;
    handleRedo();
  }, [isUndoBlocked, canRedo, handleRedo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) {
        return;
      }
      const key = e.key.toLowerCase();
      const isUndoKey = key === "z" && !e.shiftKey;
      const isRedoKey = (key === "z" && e.shiftKey) || (key === "y" && !e.shiftKey);
      if (!isUndoKey && !isRedoKey) return;
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable ||
          active.closest("[contenteditable]") !== null)
      ) {
        return;
      }
      if (isUndoBlocked()) return;
      if (isUndoKey && canUndo) {
        e.preventDefault();
        handleUndo();
      } else if (isRedoKey && canRedo) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isUndoBlocked, canUndo, canRedo, handleUndo, handleRedo]);

  const handleCloseSheet = useCallback(() => {
    if ((sheet === "publish" && quickFields.size > 0) || sheet === "quick" || sheet === "event" || sheet === "events" || sheet === "bank" || sheet === "music" || sheet === "photos") {
      bumpStructure();
    }
    selectEvent(null);
    setSheet(null);
  }, [sheet, quickFields, bumpStructure]);

  if (!s.ready) {
    return (
      <div className="sh-studio flex h-[100svh] items-center justify-center bg-[var(--studio-bg)] text-[var(--studio-ink)]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--studio-line-strong)] border-t-[var(--studio-ink)]" />
      </div>
    );
  }

  return (
    <div className="sh-studio relative h-[100svh] w-full bg-[var(--studio-bg)] font-sans text-[var(--studio-ink)]">
      <div inert={!!trial} className="flex h-full w-full flex-col overflow-hidden bg-[var(--studio-bg)] font-sans text-[var(--studio-ink)]">
      {s.unavailableTheme && !currentTheme?.archived && (
        <p role="status" className="shrink-0 px-4 py-2 text-center text-sm">
          {s.unavailableTheme} đã ngừng nhận thiệp mới. Hãy chọn mẫu khác trong mục Thiết kế.
        </p>
      )}
      {currentTheme?.archived && !s.editing && !s.pendingSlug && (
        <p role="status" className="shrink-0 px-4 py-2 text-center text-sm">
          Bạn đang xem lại {currentTheme.name}. Hãy chọn mẫu khác trong mục Thiết kế để tạo thiệp mới.
        </p>
      )}
      {/* Thanh trên mỏng 52px */}
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-0 border-b border-[var(--studio-line)] bg-[var(--studio-chrome)] px-1 backdrop-blur-md sm:px-4">
        <div className="flex min-w-0 items-center sm:gap-2">
          <Link
            href="/"
            aria-label="Về trang chủ"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--studio-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <button
            type="button"
            data-sh-undo="1"
            aria-label="Quay lại bước trước"
            title="Quay lại bước trước (Ctrl+Z)"
            disabled={!canUndo}
            onClick={handleUndoButtonClick}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
              canUndo
                ? "cursor-pointer text-[var(--studio-ink)] hover:bg-[var(--studio-hover)]"
                : "cursor-default text-[var(--studio-muted)] opacity-35"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M5.5 4L2.5 7L5.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 7H9.5C11.433 7 13 8.567 13 10.5C13 12.433 11.433 14 9.5 14H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            data-sh-redo="1"
            aria-label="Làm lại bước vừa hoàn tác"
            title="Làm lại (Ctrl+Shift+Z)"
            disabled={!canRedo}
            onClick={handleRedoButtonClick}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
              canRedo
                ? "cursor-pointer text-[var(--studio-ink)] hover:bg-[var(--studio-hover)]"
                : "cursor-default text-[var(--studio-muted)] opacity-35"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10.5 4L13.5 7L10.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M13 7H6.5C4.567 7 3 8.567 3 10.5C3 12.433 4.567 14 6.5 14H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="Điều khiển bìa" className="flex min-w-0">
          <button
            type="button"
            onClick={() => (opened ? setCoverSignal((n) => n + 1) : setOpenSignal((n) => n + 1))}
            className="h-11 cursor-pointer whitespace-nowrap rounded-full px-1 text-[13px] font-medium hover:bg-[var(--studio-hover)] sm:px-3"
          >
            {opened ? "Xem bìa" : "Mở thiệp"}
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span className="hidden text-[12px] text-[var(--studio-muted)] md:inline">
            {s.saving
              ? "Đang lưu…"
              : s.editing
                ? s.localSave==="saved" ? "Đã lưu nháp trên thiết bị" : canUndo ? "Đang sửa" : "Chế độ chỉnh sửa"
                : s.localSave === "saving" ? "Đang lưu…" : s.localSave === "saved" ? "Đã lưu trên thiết bị" : ""}
          </span>
          <button
            type="button"
            aria-pressed={previewMode}
            title="Chuyển giữa chế độ sửa và bấm thử như khách"
            aria-label={previewMode ? "Quay lại sửa" : "Xem thử"}
            onClick={() => setPreviewMode((v) => !v)}
            className={`inline-flex h-10 cursor-pointer items-center rounded-full px-2 text-[13px] font-medium transition-colors sm:px-3 ${
              previewMode
                ? "bg-[var(--studio-ink)] text-[var(--studio-bg)]"
                : "text-[var(--studio-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)]"
            }`}
          >
            <svg className="sm:hidden" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              {previewMode ? <path d="M5 5l14 14M19 5L5 19" /> : <><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></>}
            </svg>
            <span className="hidden sm:inline">{previewMode ? "Quay lại sửa" : "Xem thử"}</span>
          </button>
          {previewMode ? <PreviewShare payload={s.previewPayload} placements={s.placements} missing={missing.size}
            editing={sheet === "quick"} complete={() => { setQuickFields(missing); setSheet("quick"); }} /> : <ThemeToggle className="!h-8 !w-8 !min-h-0 !min-w-0 rounded-full !border-transparent !bg-transparent hover:!bg-[var(--studio-hover)]" />}
          <button
            type="button"
            onClick={() => { setQuickFields(missing); setSheet("publish"); }}
            className="inline-flex h-8 cursor-pointer items-center rounded-full bg-[var(--studio-ink)] px-2 text-[13px] sm:px-3.5 font-medium text-[var(--studio-bg)] transition-opacity hover:opacity-90"
          >
            <span className="hidden sm:inline">Lưu &amp; gửi</span><span className="sm:hidden">Gửi</span>
          </button>
        </div>
      </header>
      {s.editing && (s.localSave==="tab" || (s.draftRestored && s.localSave!=="idle")) && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-3 px-3 text-sm">
          {s.localSave==="tab" ? "Tab khác đã sửa nháp. Thay đổi này chỉ lưu trong tab hiện tại." : "Đã mở lại nháp trên thiết bị."}
          <button type="button" className="min-h-11 underline underline-offset-4" onClick={s.resetEditDraft}>Dùng bản trên máy chủ</button>
        </div>
      )}
      {!s.editing && s.localSave === "tab" && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-3 px-3 text-center text-[13px]">
          <span>Nháp trên thiết bị đã đổi. Bản này chỉ lưu trong tab hiện tại.</span>
          <button type="button" className="min-h-11 underline underline-offset-4" onClick={s.discardTabDraft}>Bỏ bản trong tab này</button>
          <button type="button" className="min-h-11 underline underline-offset-4" onClick={s.replaceLocalDraft}>Thay nháp trên thiết bị bằng bản này</button>
        </div>
      )}
      {s.localSave === "failed" && (
        <p role="alert" className="px-3 py-2 text-center text-[13px]">
          Chưa lưu được nháp. Kiểm tra dung lượng và quyền lưu của trình duyệt trước khi thoát.
          <button type="button" onClick={s.retryLocalSave} className="ml-2 min-h-10 cursor-pointer underline underline-offset-4">Thử lưu lại</button>
        </p>
      )}

      {/* Sân khấu trung tâm: tấm thiệp thật chiếm trọn không gian */}
      {currentTheme && (
        <StudioCanvas
          onCoverFrame={setCoverFrame}
          onSections={setSections}
          destination={destination}
          defaultHost={defaultHost || (currentTheme?.defaultVoice === "trang-trong" ? "families" : "couple")}
          defaultVoice={currentTheme?.defaultVoice}
          payload={s.previewPayload}
          placements={s.placements}
          setPlacements={s.replaceCanvasPhoto}
          starting={showStart}
          missingCount={missing.size}
          onQuickEdit={() => {
            setPreviewMode(false);
            setQuickFields(missing);
            setSheet("quick");
          }}
          themeName={currentTheme.name}
          structuralVersion={structuralVersion}
          readOnly={previewMode}
          onInlineCommit={handleInlineCommit}
          onCoupleCommit={(g, b) => { commitCouple(g, b); bumpStructure(); }}
          onDateCommit={(iso, index) => { s.patchDate(index ?? mainIndex, iso); if (index !== undefined || !s.events[mainIndex]?.date) bumpStructure(); }}
          studioRevision={s.studioRevision}
          onPhotosUpdated={s.bumpPhotos}
          onOpenSheet={(next, index) => { selectEvent(index ?? null); setSheet(next === "events" && index !== undefined ? "event" : next); }}
          onOpenedChange={setOpened}
          onUndoRequest={handleUndoRequest}
          onRedoRequest={handleRedoRequest}
          onInlineActiveChange={setInlineActive}
          cancelSignal={cancelSignal}
          coverSignal={coverSignal}
          openSignal={openSignal}
          coupleSignal={coupleSignal}
        />
      )}


      {showStart && (
        <div role="group" aria-label="Tên hai bạn"
          className="flex shrink-0 items-center gap-2 border-t border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-2 md:absolute md:bottom-5 md:left-1/2 md:z-20 md:w-[420px] md:-translate-x-1/2 md:rounded-2xl md:border md:shadow-md"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) bumpStructure();
          }}>
          {([["Chú rể", s.groom, s.setGroom], ["Cô dâu", s.bride, s.setBride]] as const).map(([label, value, change]) => (
            <input key={label} aria-label={label} placeholder={label} value={value}
              maxLength={30} autoComplete="off" onChange={(event) => change(event.target.value)}
              className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--studio-line-strong)] bg-transparent px-3 text-base placeholder:text-[var(--studio-muted)]" />
          ))}
          <button type="button" aria-label="Ẩn ô nhập tên" className="h-11 w-10 cursor-pointer rounded-full text-lg hover:bg-[var(--studio-hover)]"
            onClick={() => { setStartDismissed(true); bumpStructure(); }}>×</button>
        </div>
      )}

      {!previewMode && (
        <nav
          aria-label="Công cụ chỉnh thiệp"
          className="grid shrink-0 grid-cols-4 items-center border-t border-[var(--studio-line)] bg-[var(--studio-chrome)] px-1 py-1 pb-[max(4px,env(safe-area-inset-bottom))] md:absolute md:left-4 md:top-1/2 md:z-30 md:w-24 md:-translate-y-1/2 md:grid-cols-1 md:rounded-2xl md:border md:shadow-md md:backdrop-blur-md"
        >
          <TemplatePickerPopover
            useDraftPhotos={!s.editing && !s.clonedFrom}
            placements={s.placements}
            savedDesigns={s.savedDesigns}
            themes={s.themes}
            currentTheme={currentTheme}
            palette={s.palette}
            onTryTheme={(theme, variant) => setTrial({ theme, variant })}
            onSelectTheme={(id, variant) => {
              setStartDismissed(true);
              s.selectTheme(id, variant);
              bumpStructure();
            }}
            onSelectPalette={s.setPalette}
            onResetDesign={s.resetDesign}
            changedParts={{
              palette: !!s.palette,
              layout: !!s.sectionLayout?.length,
              motion: !s.effects || s.fxPreset !== "auto",
              cover: s.revealStyle !== "auto",
              framing: !!s.placements?.some(photo => photo.frame || photo.focus !== 50),
            }}
          />
          {([["events", "Nội dung"], ["photos", "Ảnh"], ["add", "Thêm"]] as const).map(([key, label]) => (
            <button key={key} type="button" onClick={() => setSheet(key)}
              className="h-11 cursor-pointer rounded-xl px-1 text-[13px] font-medium hover:bg-[var(--studio-hover)]">
              {label}
            </button>
          ))}
        </nav>
      )}

      <StudioSheets
        restoreRelease={item=>{s.restoreRelease(item);setPreviewMode(false);}}
        reviewPayload={s.previewPayload}
        shareTextOnly={s.shareTextOnly}
        onShareTextOnly={s.setShareTextOnly}
        coverFrame={coverFrame}
        sections={sections}
        onSelectSection={(entry) => {
          setSheet(null);
          setDestination({ ...entry });
          if (entry.gate) setCoverSignal(n => n + 1);
        }}
        toggleSection={s.toggleSection}
        calendarParts={currentTheme?.calendarParts}
        sectionLayout={s.sectionLayout}
        placements={s.placements}
        setPlacements={s.setPlacements}
        sheet={sheet}
        selectedEvent={selectedEvent}
        selectEvent={selectEvent}
        quickFields={quickFields}
        onClose={handleCloseSheet}
        onOpenSheet={(next) => setSheet(next)}
        onGroom={s.setGroom}
        onBride={s.setBride}
        onRequestCoupleEdit={() => setCoupleSignal((n) => n + 1)}
        theme={s.theme}
        palette={s.palette}
        restorePalette={s.restorePalette}
        editing={s.editing}
        studioRevision={s.studioRevision}
        pendingPhotos={s.pendingPhotos}
        flushPhotos={s.flushPhotos}
        bumpPhotos={() => { s.bumpPhotos(); bumpStructure(); }}
        chapters={s.chapters}
        setChapters={s.setChapters}
        events={s.events}
        main={s.main}
        onAddEvent={() => { s.addEvent(); bumpStructure(); }}
        onDuplicateEvent={(i) => { s.duplicateEvent(i); bumpStructure(); }}
        onCountdown={currentTheme?.hasCountdown ? (i) => { s.setCountdownEvent(i); bumpStructure(); } : undefined}
        onSetMain={(i) => { s.setMainEvent(i); bumpStructure(); }}
        removedEvent={canUndo ? s.removedEvent : null}
        onUndoRemoval={handleUndo}
        onRemoveEvent={(i) => { s.removeEvent(i); bumpStructure(); }}
        onPatchEvent={s.patchEvent}
        onPatchDate={s.patchDate}
        accounts={s.accounts}
        banks={banks}
        onPatchAccount={s.patchAccount}
        groom={s.groom}
        bride={s.bride}
        order={s.order}
        onOrder={s.setOrder}
        groomInitial={s.groomInitial}
        brideInitial={s.brideInitial}
        onInitials={s.setInitials}
        groomFull={s.groomFull}
        brideFull={s.brideFull}
        onGroomFull={s.setGroomFull}
        onBrideFull={s.setBrideFull}
        guest={s.guest}
        onGuest={s.setGuest}
        families={s.families}
        onPatchFamily={s.patchFamily}
        defaultHost={defaultHost}
        defaultVoice={currentTheme?.defaultVoice}
        wording={s.wording}
        onWording={s.setWording}
        rsvpLead={s.rsvpLead}
        onRsvpLead={s.setRsvpLead}
        thanks={s.thanks}
        onThanks={s.setThanks}
        voice={s.voice}
        video={s.video} videoPoster={s.videoPoster} onVideo={s.setVideo}
        music={s.music}
        defaultMusic={s.defaultMusic}
        musicStart={s.musicStart}
        musicOptions={s.musicOptions}
        onMusicOptions={s.setMusicOptions}
        tracks={tracks}
        onVoice={s.setVoice}
        vows={s.vows}
        onVows={s.setVows}
        onMusic={s.setMusic}
        onMusicStart={s.setMusicStart}
        address={s.address}
        onSlug={s.setSlug}
        published={s.published}
        onPublished={s.setPublished}
        wishMotion={s.wishMotion} onWishMotion={s.setWishMotion}
        guestbook={s.guestbook} onGuestbook={s.setGuestbook}
        accepting={s.accepting}
        onAccepting={s.setAccepting}
        effects={s.effects}
        onEffects={s.setEffects}
        fxPreset={s.fxPreset}
        onFxPreset={s.setFxPreset}
        saving={s.saving}
        resuming={Boolean(s.pendingSlug)}
        saveProgress={s.saveProgress}
        error={s.error}
        needsAuthToSave={s.needsAuthToSave}
        onSubmit={event=>{
          event.preventDefault();
          if (missing.size) return;
          if (s.changes.length) confirmRelease(true);
          else void s.submit();
        }}
      />
      {confirming && <ReleaseConfirm changes={s.changes} published={s.published}
        onCancel={()=>confirmRelease(false)} onSave={()=>void s.submit()}/>}
      </div>
      {trial && <ThemeTrial {...trial} payload={s.previewPayload}
        saved={trial.theme.id === s.theme ? { ...s.previewPayload, placements: s.placements ?? [] } : s.savedDesigns?.[trial.theme.id]}
        wishes={s.wishChoices}
        cancel={() => setTrial(undefined)}
        apply={() => {
          setStartDismissed(true);
          s.selectTheme(trial.theme.id, trial.variant);
          bumpStructure();
          setTrial(undefined);
        }} />}
    </div>
  );
}
