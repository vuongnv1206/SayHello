"use client";

// Các ngăn kéo tối giản mở từ thanh dưới cùng hoặc nút "Lưu & gửi" của Canvas-First Studio.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Dialog as RadixDialog, DropdownMenu, Popover as RadixPopover } from "radix-ui";
import { hasMonogram, monogram } from "@sayhello/engine/monogram";
import { EventMilestones } from "./event-milestones";
import { wishStyles } from "@sayhello/engine/wish-motion";
import { QrImport } from "./qr-import";
import { EventDirections } from "./event-directions";
import { invitationCopy } from "@sayhello/engine/invitation-copy";
import { WheelTimePicker } from "./wheel-time-picker";
import { lunarText } from "@sayhello/engine/lunar";
import { videoSource } from "@sayhello/engine/video";
import { MusicControls } from "./music-controls";
import type { MusicOptions } from "./types";
import { Select, Toggle } from "@/components/ui/form-controls";
import {
  getThemeStyles,
  WEDDING_STYLE_FILTERS,
  type WeddingStyleFilter,
} from "@/lib/theme-styles";
import { FavoriteHeart, favoriteId, useDesignFavorites } from "../design-favorites";
import type { CoverFrame } from "./photos/cover-fit";
import { PhotoEditor } from "./photos/photo-editor";
import { listDraftPhotos } from "./photos/draft-photos";
import { photoTone, suggestPalette } from "./photos/photo-palette";
import { arrangeDraftPhotos, type SavedDesigns, MAX_DRAFT_EVENTS } from "./draft-history";
import { SIDES, TITLES, WHO, type AccountForm, type EventForm, type Family, type Wording, type ThemeChoice } from "./types";
import type { StudioSheetKey } from "./studio-types";
import { designPartNames, type DesignPart, type PhotoPlacement } from "./draft-history";
import { isEditorialKey } from "@/lib/studio-sections";
import { StudioExtras } from "./studio-extras";
import type { VowsCopy } from "./sections/vows-fields";
import { SceneIndex, type SceneEntry } from "./scene-index";

const studioInput =
  "h-10 w-full rounded-[8px] border border-[var(--studio-line)] bg-[var(--studio-input)] px-3 text-[16px] sm:text-[14px] text-[var(--studio-ink)] placeholder:text-[var(--studio-muted)] outline-none transition-colors hover:border-[var(--studio-line-strong)] focus:border-[var(--studio-ink)]";
// Only these designs draw individual particles with the theme's own colors.
const touchOptions = new Map([
  ["starlit", ["anh-sao", "Ánh sao"]],
  ["wild-stems", ["hoa-roi", "Cánh hoa"]],
  ["exhibit", ["kim-tuyen", "Mảnh giấy"]],
]);

const studioLabel = "mb-1.5 block text-[13px] font-medium text-[var(--studio-muted)]";

function InitialInput({ value, placeholder, change }: { value: string; placeholder: string; change: (v: string) => void }) {
  const [composing, setComposing] = useState<string | null>(null);
  return <input className={studioInput} value={composing ?? value} placeholder={placeholder || "Tự động"}
    onFocus={e => e.target.select()}
    onCompositionStart={e => setComposing(e.currentTarget.value)}
    onCompositionEnd={e => { setComposing(null); change(e.currentTarget.value); }}
    onChange={e => composing === null ? change(e.target.value) : setComposing(e.target.value)} />;
}

export function TemplatePickerPopover({
  onResetDesign, changedParts, placements, savedDesigns, useDraftPhotos,
  themes,
  currentTheme,
  palette,
  onSelectTheme, onTryTheme,
  onSelectPalette,
}: {
  themes: ThemeChoice[];
  currentTheme?: ThemeChoice;
  placements?: PhotoPlacement[];
  savedDesigns?: SavedDesigns;
  useDraftPhotos: boolean;
  palette: string;
  onTryTheme: (theme: ThemeChoice, variant?: string) => void;
  onSelectTheme: (id: string, variant?: string) => void;
  onResetDesign: (part?: DesignPart) => void;
  changedParts: Record<DesignPart, boolean>;
  onSelectPalette: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parts = (Object.keys(designPartNames) as DesignPart[]).filter(key => changedParts[key]);
  const [tone, setTone] = useState<ReturnType<typeof photoTone>>();
  const request = useRef(0);
  function togglePicker(next: boolean) {
    setOpen(next);
    setTone(undefined);
    const version = ++request.current;
    if (!next || !useDraftPhotos) return;
    void listDraftPhotos().then(records => {
      if (version !== request.current) return;
      const visible = arrangeDraftPhotos(records, placements).filter(photo => !photo.hidden);
      const hero = visible.find(photo => photo.role === "hero") ?? visible[0];
      if (hero) setTone(photoTone(hero.sample, hero.frame));
    });
  }
  const [q, setQ] = useState("");
  const [styleFilter, setStyleFilter] = useState<WeddingStyleFilter>("all");
  const favorites = useDesignFavorites();
  const [savedOnly, setSavedOnly] = useState(false);
  const selected = currentTheme?.topics.find(t => t.id === palette);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return themes.filter((t) => {
      if (styleFilter !== "all") {
        const styles = t.styles?.length ? t.styles : getThemeStyles(t.id);
        if (!styles.includes(styleFilter)) return false;
      }
      if (!s) return true;
      return t.name.toLowerCase().includes(s) || t.id.includes(s);
    });
  }, [themes, q, styleFilter]);
  const suggestion = open && currentTheme && !savedOnly && !q.trim() && styleFilter === "all"
    ? suggestPalette(tone, currentTheme, list.filter(t => t.id !== currentTheme.id && !savedDesigns?.[t.id]))
    : undefined;
  const choices = list.flatMap(t => {
    const variants: { id: string; name: string }[] = [{ id: "", name: "Mặc định" }, ...t.topics];
    const options: { id?: string; name?: string }[] = savedOnly
      ? variants.filter(v => favorites.has(favoriteId(t.id, v.id))) : [{}];
    return options.map(v => ({ theme: t, variant: v.id, label: v.name }));
  });

  return (
    <div className="flex min-w-0 items-center gap-2">
      <RadixPopover.Root open={open} onOpenChange={togglePicker}>
        <RadixPopover.Trigger asChild>
          <button
            type="button"
            title={currentTheme?.name}
            className="h-11 w-full cursor-pointer rounded-xl px-1 text-[13px] font-medium hover:bg-[var(--studio-hover)]"
          >
            Thiết kế
          </button>
        </RadixPopover.Trigger>
        <RadixPopover.Portal>
          <RadixPopover.Content
            sideOffset={8}
            align="center"
            className="z-50 max-h-[var(--radix-popover-content-available-height)] w-[min(92vw,392px)] overflow-y-auto rounded-[14px] border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-3 text-[var(--studio-ink)] shadow-[var(--shadow-card)] outline-none"
          >
            {currentTheme && (
              <div className="mb-3 flex items-center justify-between gap-2 text-[13px]">
                <FavoriteHeart theme={currentTheme.id} variant={palette}
                  name={selected ? currentTheme.name + " · " + selected.name : currentTheme.name} />
                <span className="min-w-0 flex-1 truncate font-medium">{currentTheme.name}</span>
                <a className="shrink-0 underline underline-offset-4" target="_blank" rel="noopener noreferrer"
                  href={`/demo/${currentTheme.id}/${palette ? encodeURIComponent(palette) + "/" : ""}`}>
                  Xem mẫu gốc
                </a>
              </div>
            )}
            {(parts.length > 0 || !!placements?.length) && (
              <div className="mb-3 flex items-center rounded-xl bg-[var(--studio-hover)] text-[13px]">
                <button type="button" onClick={() => { onResetDesign(); setOpen(false); }}
                  className="min-w-0 flex-1 cursor-pointer p-2 text-left">
                  Khôi phục thiết kế gốc
                  <span className="block text-[var(--studio-muted)]">Giữ thông tin và ảnh của bạn</span>
                </button>
                {(parts.length > 1 || (parts.length > 0 && !!placements?.length)) && (
                  <DropdownMenu.Root modal={false}>
                    <DropdownMenu.Trigger aria-label="Khôi phục từng phần" className="size-11 cursor-pointer rounded-xl hover:bg-[var(--studio-hover)]">•••</DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content align="end" collisionPadding={12}
                        className="z-[60] rounded-xl border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-1 text-[14px] text-[var(--studio-ink)] shadow-[var(--shadow-card)]">
                        <DropdownMenu.Label className="px-3 py-2 text-[13px] text-[var(--studio-muted)]">Chỉ khôi phục</DropdownMenu.Label>
                        {parts.map(part => (
                          <DropdownMenu.Item key={part} onSelect={() => { onResetDesign(part); setOpen(false); }}
                            className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 outline-none data-[highlighted]:bg-[var(--studio-hover)]">
                            {designPartNames[part]}
                          </DropdownMenu.Item>
                        ))}
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                )}
              </div>
            )}
            <div className="relative mb-2">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm mẫu thiệp..."
                className={`${studioInput} pr-8`}
              />
              {q.length > 0 && (
                <button
                  type="button"
                  aria-label="Xoá từ khoá tìm kiếm"
                  onClick={() => setQ("")}
                  className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[16px] text-[var(--studio-muted)] outline-none transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                >
                  ×
                </button>
              )}
            </div>
            <div
              role="group"
              aria-label="Lọc theo phong cách"
              className="mb-2.5 flex flex-wrap gap-1.5"
            >
              {(favorites.size > 0 || savedOnly) && (
                <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}
                  className="cursor-pointer rounded-full border border-[var(--studio-line)] px-2.5 py-1 text-[13px] aria-pressed:bg-[var(--studio-ink)] aria-pressed:text-[var(--studio-bg)]">
                  ♥ Yêu thích
                </button>
              )}
              {WEDDING_STYLE_FILTERS.map((f) => {
                const active = styleFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStyleFilter(f.id)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                      active
                        ? "border-[var(--studio-ink)] bg-[var(--studio-ink)] text-[var(--studio-bg)]"
                        : "border-[var(--studio-line)] bg-[var(--studio-input)] text-[var(--studio-muted)] hover:border-[var(--studio-line-strong)] hover:text-[var(--studio-ink)]"
                    }`}
                  >
                    {f.shortLabel}
                  </button>
                );
              })}
            </div>
            {currentTheme && currentTheme.topics.length > 0 && (
              <div className="mb-2.5 flex flex-wrap items-center gap-2 border-b border-[var(--studio-line)] pb-2.5" role="group" aria-label="Đổi bảng màu">
                <span className="text-[13px] font-medium text-[var(--studio-muted)]">Màu</span>
                <button
                  type="button"
                  title="Mặc định"
                  aria-label="Bảng màu mặc định"
                  aria-pressed={palette === ""}
                  onClick={() => onSelectPalette("")}
                  className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                    palette === "" ? "scale-110 border-[var(--studio-ink)] ring-1 ring-[var(--studio-ink)] ring-offset-1 ring-offset-[var(--studio-chrome-solid)]" : "border-[var(--studio-line-strong)] opacity-85 hover:opacity-100"
                  }`}
                  style={{ background: "conic-gradient(#d8d4cc, #f5f4f0, #b8b3aa, #d8d4cc)" }}
                />
                {currentTheme.topics.map((p) => {
                  const active = p.id === palette;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      title={p.name}
                      aria-label={p.name}
                      aria-pressed={active}
                      onClick={() => onSelectPalette(p.id)}
                      className={`h-6 w-6 cursor-pointer rounded-full border transition-transform ${
                        active ? "scale-110 border-[var(--studio-ink)] ring-1 ring-[var(--studio-ink)] ring-offset-1 ring-offset-[var(--studio-chrome-solid)]" : "border-black/15 opacity-90 hover:opacity-100"
                      }`}
                      style={{ background: `linear-gradient(135deg, ${p.swatch[0] || "#ddd"} 50%, ${p.swatch[1] || p.swatch[0] || "#999"} 50%)` }}
                    />
                  );
                })}
              </div>
            )}
            {suggestion && (suggestion.theme.id !== currentTheme?.id || suggestion.topic.id !== palette) && (
              <button type="button" className="mb-2 flex min-h-11 w-full items-center gap-2 rounded-xl bg-[var(--studio-hover)] px-3 text-left text-[13px]"
                onClick={() => {
                  if (suggestion.theme.id === currentTheme?.id) onSelectPalette(suggestion.topic.id);
                  else {
                    onSelectTheme(suggestion.theme.id, suggestion.topic.id);
                    togglePicker(false);
                  }
                }}>
                <span aria-hidden className="size-5 shrink-0 rounded-full border border-[var(--studio-line)]"
                  style={{ background: suggestion.topic.swatch[1] ?? suggestion.topic.swatch[0] }} />
                <span>{suggestion.theme.id === currentTheme?.id ? "Hợp màu ảnh · " : "Thử mẫu hợp màu ảnh · " + suggestion.theme.name + " · "}{suggestion.topic.name}</span>
              </button>
            )}
            {choices.length > 0 ? (
              <div className="grid max-h-[52vh] grid-cols-3 gap-2 overflow-y-auto pr-0.5">
                {choices.map(({ theme: t, variant, label }) => {
                  const active = t.id === currentTheme?.id && (variant === undefined || palette === variant);
                  return (
                    <div key={favoriteId(t.id, variant ?? "")} className="relative min-w-0">
                    <button
                      type="button"
                      onClick={() => { onSelectTheme(t.id, variant); setOpen(false); }}
                      className={`group flex w-full cursor-pointer flex-col overflow-hidden rounded-[8px] border p-1 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                        active ? "border-[var(--studio-ink)] bg-[var(--studio-hover)]" : "border-transparent hover:bg-[var(--studio-hover)]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={t.poster} alt="" loading="lazy" className="aspect-[400/720] w-full rounded-[5px] object-cover object-top" />
                      <span className="mt-1 truncate px-0.5 text-[13px] font-medium text-[var(--studio-ink)]">{t.name}</span>
                      {label && <span className="max-w-full truncate px-0.5 text-[13px] text-[var(--studio-muted)]">{label}</span>}
                    </button>
                    {!active && (
                      <button type="button" aria-label={`Thử mẫu ${t.name}${label ? " · " + label : ""}`}
                        title="Thử với thiệp của bạn"
                        className="absolute right-0 top-0 grid size-11 cursor-pointer place-items-center"
                        onClick={() => { setOpen(false); onTryTheme(t, variant); }}>
                        <span className="grid size-7 place-items-center rounded-full bg-black/65 text-white">
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
                          </svg>
                        </span>
                      </button>
                    )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center text-[13px] text-[var(--studio-muted)]">
                <p>Không tìm thấy mẫu phù hợp.</p>
                <button
                  type="button"
                  onClick={() => { setQ(""); setStyleFilter("all"); setSavedOnly(false); }}
                  className="mt-2 inline-flex h-8 cursor-pointer items-center rounded-full border border-[var(--studio-line)] px-3 text-[13px] font-medium text-[var(--studio-ink)] hover:bg-[var(--studio-hover)]"
                >
                  Hiện tất cả mẫu
                </button>
              </div>
            )}
          </RadixPopover.Content>
        </RadixPopover.Portal>
      </RadixPopover.Root>

    </div>
  );
}

const SHEET_TITLES: Record<Exclude<StudioSheetKey, null>, string> = {
  story: "Chuyện đôi mình",
  program: "Lịch trình buổi tiệc",
  tips: "Lưu ý cho khách",
  dressCode: "Gợi ý trang phục",
  privateNote: "Lời nhắn",
  quick: "Hoàn thiện nhanh",
  add: "Thêm vào thiệp",
  monogram: "Chữ lồng tên",
  event: "Sửa buổi lễ",
  events: "Nội dung",
  photos: "Ảnh cưới",
  bank: "Mừng cưới",
  music: "Nhạc & cách xưng hô",
  publish: "Lưu & gửi khách",
};

export function missingFields(groom: string, bride: string, theme: string, events: EventForm[]) {
  const fields = missingEventFields(theme, events);
  if (!groom.trim()) fields.add("groom");
  if (!bride.trim()) fields.add("bride");
  return fields;
}

function missingEventFields(theme: string, events: EventForm[]) {
  const fields = new Set<string>();
  if (theme !== "tin-hy") {
    events.forEach((event, i) => {
      for (const key of ["title", "date", "venue"] as const) {
        if (!event[key].trim()) fields.add(`${i}.${key}`);
      }
    });
  }
  return fields;
}

import { ShareImages } from "../share-images";
import { ReleaseHistory, type Release } from "./release-history";
import { PublishReview, type ReviewTarget } from "./publish-review";

export type StudioSheetsProps = {
  restoreRelease: (item:Release)=>void;
  shareTextOnly: boolean;
  onShareTextOnly: (value:boolean)=>void;
  reviewPayload: import("./live-preview").LivePreviewPayload;
  sections: SceneEntry[];
  onSelectSection: (entry: SceneEntry) => void;
  calendarParts?: string[];
  sectionLayout?: string[];
  coverFrame?: CoverFrame;
  toggleSection: (token: string | string[]) => void;
  placements?: PhotoPlacement[];
  setPlacements: (items: PhotoPlacement[]) => void;
  quickFields: ReadonlySet<string>;
  sheet: StudioSheetKey;
  selectedEvent: number | null;
  selectEvent: (index: number | null) => void;
  onClose: () => void;
  onOpenSheet?: (next: StudioSheetKey) => void;
  onGroom: (value: string) => void;
  onBride: (value: string) => void;
  onRequestCoupleEdit?: () => void;
  theme: string;
  palette: string;
  restorePalette: (v: string) => void;
  editing: string | null;
  pendingPhotos: boolean;
  studioRevision?: string;
  flushPhotos: { current: null | (() => Promise<void>) };
  bumpPhotos: () => void;
  chapters: Record<string, string>;
  setChapters: (u: (c: Record<string, string>) => Record<string, string>) => void;
  events: EventForm[];
  main: number;
  onAddEvent: () => void;
  onDuplicateEvent: (i: number) => void;
  onCountdown?: (i: number) => void;
  onSetMain: (i: number) => void;
  removedEvent: { index: number; title: string } | null;
  onUndoRemoval: () => void;
  onRemoveEvent: (i: number) => void;
  onPatchEvent: (i: number, p: Partial<EventForm>) => void;
  onPatchDate: (i: number, d: string) => void;
  accounts: AccountForm[];
  banks: [string, string][];
  onPatchAccount: (i: number, p: Partial<AccountForm>) => void;
  groom?: string;
  bride?: string;
  order: string;
  onOrder: (value: string) => void;
  groomInitial: string;
  brideInitial: string;
  onInitials: (g: string, b: string) => void;
  groomFull?: string;
  brideFull?: string;
  onGroomFull?: (v: string) => void;
  onBrideFull?: (v: string) => void;
  guest?: string;
  onGuest?: (v: string) => void;
  families?: Family[];
  onPatchFamily?: (i: number, p: Partial<Family>) => void;
  defaultHost?: string;
  defaultVoice?: string;
  wording?: Wording;
  onWording: (value: Wording) => void;
  rsvpLead: string;
  onRsvpLead: (value: string) => void;
  thanks: string;
  onThanks: (value: string) => void;
  voice: string;
  music: string;
  defaultMusic: string;
  video: string;
  videoPoster: string;
  onVideo: (url: string, poster: string) => void;
  musicStart: number;
  musicOptions?: MusicOptions;
  onMusicOptions: (value: MusicOptions) => void;
  tracks: [string, string][];
  onVoice: (v: string) => void;
  vows: VowsCopy;
  onVows: (v: VowsCopy) => void;
  onMusic: (v: string) => void;
  onMusicStart: (v: number) => void;
  address: string;
  onSlug: (v: string) => void;
  published: boolean;
  onPublished: (v: boolean) => void;
  wishMotion: string;
  onWishMotion: (v:string) => void;
  guestbook: boolean;
  onGuestbook: (v: boolean) => void;
  accepting: boolean;
  onAccepting: (v: boolean) => void;
  effects: boolean;
  onEffects: (v: boolean) => void;
  fxPreset: string;
  onFxPreset: (value: string) => void;
  saving: boolean;
  resuming: boolean;
  saveProgress: string;
  error: string;
  needsAuthToSave: boolean;
  onSubmit: (e: React.FormEvent) => void;
};

export function StudioSheets({
  quickFields,
  sections, onSelectSection,
  restoreRelease, reviewPayload, shareTextOnly, onShareTextOnly, calendarParts = [], sectionLayout = [], toggleSection, placements, setPlacements, coverFrame,
  sheet, selectedEvent, selectEvent,
  onClose,
  onOpenSheet,
  onGroom,
  onBride,
  onRequestCoupleEdit,
  theme,
  palette,
  restorePalette,
  editing,
  pendingPhotos, studioRevision, flushPhotos,
  bumpPhotos,
  chapters,
  setChapters,
  events,
  main,
  onAddEvent,
  onDuplicateEvent,
  onCountdown,
  onSetMain,
  removedEvent, onUndoRemoval, onRemoveEvent,
  onPatchEvent,
  onPatchDate,
  accounts,
  banks,
  onPatchAccount,
  groom = "",
  bride = "",
  order, onOrder, groomInitial, brideInitial, onInitials,
  groomFull = "",
  brideFull = "",
  onGroomFull,
  onBrideFull,
  guest = "",
  onGuest,
  families = [],
  onPatchFamily,
  defaultHost, defaultVoice, wording = { host: "", region: "" }, onWording, rsvpLead, onRsvpLead, thanks, onThanks,
  voice,
  music,
  video, videoPoster, onVideo, defaultMusic, musicStart, musicOptions, onMusicOptions,
  tracks,
  onVoice,
  vows, onVows, onMusic,
  onMusicStart,
  address,
  onSlug,
  published,
  onPublished,
  accepting,
  onGuestbook, guestbook, wishMotion, onWishMotion,
  onAccepting,
  effects,
  onEffects, fxPreset, onFxPreset,
  saving,
  resuming,
  saveProgress,
  error,
  needsAuthToSave,
  onSubmit,
}: StudioSheetsProps) {
  const auto = monogram(theme, groom, bride, order);
  const mark = monogram(theme, groom, bride, order, groomInitial, brideInitial);
  const host = defaultHost || (defaultVoice === "trang-trong" ? "families" : "couple");
  const copy = invitationCopy(voice && !wording.host ? { ...wording, host } : wording, voice || defaultVoice, host);
  const countdownIndex = events.findIndex(event => event.countdown);
  const initialFields = hasMonogram(theme) && (
    <fieldset className="grid min-w-0 gap-2">
      <legend className={studioLabel}>Chữ lồng tên · {mark.first || "…"} &amp; {mark.second || "…"}</legend>
      <div className="grid grid-cols-2 gap-2">
        {(["groom", "bride"] as const).map(role => (
          <label key={role} className={studioLabel}>
            {role === "groom" ? "Chữ chú rể" : "Chữ cô dâu"}
            <InitialInput placeholder={auto[role]} value={role === "groom" ? groomInitial : brideInitial}
              change={v => role === "groom" ? onInitials(v, brideInitial) : onInitials(groomInitial, v)} />
          </label>
        ))}
      </div>
      {(groomInitial || brideInitial) && <button type="button" className="min-h-11 cursor-pointer text-[14px]"
        onClick={() => onInitials("", "")}>Dùng chữ tự động</button>}
    </fieldset>
  );
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget>();
  const dialog = useRef<HTMLDivElement>(null);
  function editWarning(target: ReviewTarget) {
    setReviewTarget(target);
    const index = typeof target === "object" ? target.index : typeof target === "number" ? target : null;
    selectEvent(index);
    onOpenSheet?.(index !== null ? "event" : target === "photos" || target === "bank" ? target : "events");
  }
  useEffect(() => {
    if (reviewTarget === undefined || !sheet || !dialog.current) return;
    const key = typeof reviewTarget === "object" ? reviewTarget.key : reviewTarget;
    const field = dialog.current.querySelector<HTMLElement>('[data-review-field="' + key + '"]');
    const details = field?.closest("details");
    if (details) details.open = true;
    dialog.current.scrollTop = 0;
    if (field) {
      field.focus({ preventScroll: true });
      field.scrollIntoView({ block: "center" });
    } else dialog.current.querySelector<HTMLButtonElement>("[data-review-back]")?.focus();
  }, [reviewTarget, sheet]);
  const activeEvent = selectedEvent !== null && events[selectedEvent] ? selectedEvent : main;
  const inPublish = sheet === "publish" && quickFields.size > 0;
  const singleEvent = sheet === "event";
  const quick = sheet === "quick" || inPublish;
  const particle = touchOptions.get(theme);
  const remaining = sheet === "publish" ? missingFields(groom, bride, theme, events).size : 0;
  // Chụp danh sách khi mở để ô đang nhập không biến mất sau ký tự đầu tiên.
  const show = (key: string) => !quick || quickFields.has(key);
  return (
    <RadixDialog.Root open={Boolean(sheet)} onOpenChange={(next) => { if (!next && !saving) { setReviewTarget(undefined); selectEvent(null); onClose(); } }}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]" />
        <RadixDialog.Content ref={dialog} className="fixed inset-x-0 bottom-0 z-50 max-h-[84vh] overflow-y-auto rounded-t-[18px] border border-[var(--studio-line)] bg-[var(--studio-chrome-solid)] p-5 text-[var(--studio-ink)] shadow-[var(--shadow-card)] outline-none sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-16 sm:max-h-[calc(100svh-88px)] sm:w-[min(92vw,420px)] sm:rounded-[14px]">
          <div aria-hidden="true" className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--studio-line-strong)] sm:hidden" />
          <div className={`mb-4 flex items-center justify-between border-b border-[var(--studio-line)] pb-3 ${reviewTarget !== undefined ? "sticky top-0 z-10 bg-[var(--studio-chrome-solid)]" : ""}`}>
            {reviewTarget !== undefined && <button type="button" data-review-back
              className="min-h-11 text-sm underline underline-offset-4"
              onClick={() => {
                setReviewTarget(undefined);
                selectEvent(null);
                onOpenSheet?.("publish");
                if (dialog.current) dialog.current.scrollTop = 0;
              }}>‹ Về mục Gửi</button>}
            <RadixDialog.Title className="text-[15.5px] font-semibold">
              {sheet ? SHEET_TITLES[sheet] : ""}
            </RadixDialog.Title>
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Đóng"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[18px] text-[var(--studio-muted)] outline-none transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-ink)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
              >
                ×
              </button>
            </RadixDialog.Close>
          </div>

          {isEditorialKey(sheet) && (
            <StudioExtras focus={sheet} theme={theme} value={vows} onChange={onVows} sections={sections} toggleSection={toggleSection} />
          )}

          {sheet === "add" && (
            <div className="grid gap-1">
              <StudioExtras theme={theme} value={vows} onChange={onVows} sections={sections} toggleSection={toggleSection} />
              <VideoFields url={video} poster={videoPoster} change={onVideo} />
              {(["music", "bank"] as const).filter(key => key !== "bank" || theme !== "tin-hy").map((key) => (
                <button key={key} type="button" onClick={() => onOpenSheet?.(key)}
                  className="flex min-h-12 cursor-pointer items-center justify-between rounded-lg px-2 text-left text-base hover:bg-[var(--studio-hover)]">
                  {SHEET_TITLES[key]} <span aria-hidden="true">›</span>
                </button>
              ))}
            </div>
          )}

          {sheet === "monogram" && initialFields}
          {(sheet === "events" || singleEvent || quick) && (
            <div inert={saving} className={inPublish ? "mb-5 flex flex-col gap-3" : "flex flex-col gap-5"}>
              {inPublish && <p role="status" className="text-sm text-[var(--studio-muted)]">
                {remaining ? `Còn ${remaining} mục cần điền` : "Đã đủ thông tin thiệp"}
              </p>}
              {!singleEvent && <>
              {!quick && <SceneIndex onToggle={toggleSection} entries={sections} onSelect={entry => { setReviewTarget(undefined); onSelectSection(entry); }} />}
              {(show("groom") || show("bride")) && <div className="grid grid-flow-col auto-cols-fr gap-2">
                {show("groom") && <label className={studioLabel}>Chú rể
                  <input className={studioInput} maxLength={30} data-review-field="groom" value={groom} onChange={(e) => onGroom(e.target.value)} />
                </label>}
                {show("bride") && <label className={studioLabel}>Cô dâu
                  <input className={studioInput} maxLength={30} data-review-field="bride" value={bride} onChange={(e) => onBride(e.target.value)} />
                </label>}
              </div>}
              {!quick && <h3 className="text-base font-medium">Lịch lễ</h3>}
              {!quick && events.length > 1 && (
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Chọn buổi lễ">
                  {events.map((event, index) => (
                    <button key={index} type="button" aria-pressed={activeEvent === index}
                      onClick={() => selectEvent(index)}
                      className="min-h-11 cursor-pointer truncate rounded-xl border border-[var(--studio-line)] px-2 text-left text-sm aria-pressed:border-[var(--studio-ink)] aria-pressed:bg-[var(--studio-hover)]">
                      {index + 1}. {index === main && "Chính · "}{event.title || "Buổi lễ"}
                    </button>
                  ))}
                </div>
              )}
              {!quick && calendarParts.length > 0 && (
                <details className="group text-sm">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                    Hiển thị trên thiệp
                    <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
                  </summary>
                  <div className="flex flex-wrap gap-2">
                    {calendarParts.map(part => {
                      const token = "omit:" + part;
                      const visible = !sectionLayout.includes(token);
                      const label = part === "calendar" ? "Lịch tháng" : part === "lunar" ? "Ngày âm" : "Đếm ngược";
                      return <button key={part} type="button" aria-pressed={visible} onClick={() => toggleSection(token)}
                        className="min-h-11 cursor-pointer rounded-full border border-[var(--studio-line)] px-3 text-[13px] aria-pressed:bg-[var(--studio-ink)] aria-pressed:text-[var(--studio-bg)]">
                        {visible && <span aria-hidden="true">✓ </span>}{label}
                      </button>;
                    })}
                  </div>
                </details>
              )}
              </>}
              {!quick && (!singleEvent || countdownIndex === activeEvent) && onCountdown && !sectionLayout.includes("omit:countdown") && events.length > 1 && (
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm text-[var(--studio-muted)] [&::-webkit-details-marker]:hidden">
                    <span className="truncate">Đếm ngược · {countdownIndex < 0 ? "Buổi chính" : events[countdownIndex].title || "Buổi " + (countdownIndex + 1)}</span>
                    <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
                  </summary>
                  <div className="flex flex-col gap-1">
                    {[-1, ...events.map((_, i) => i)].map(i => (
                      <button key={i} type="button" aria-pressed={countdownIndex === i}
                        disabled={i >= 0 && !events[i].date}
                        className="min-h-11 cursor-pointer rounded-lg px-2 text-left text-sm aria-pressed:bg-[var(--studio-hover)] disabled:opacity-50"
                        onClick={e => { e.currentTarget.closest("details")?.removeAttribute("open"); onCountdown(i); }}>
                        {i < 0 ? "Theo buổi chính" : (i + 1) + ". " + (events[i].title || "Buổi lễ") + " · " + (events[i].date.replace("T", " ") || "Chưa có ngày")}
                      </button>
                    ))}
                  </div>
                </details>
              )}
              {events.map((ev, i) => (quick || activeEvent === i) && (show(`${i}.title`) || show(`${i}.date`) || show(`${i}.venue`)) && (
                <div key={i} className={quick && i > 0 ? "border-t border-[var(--studio-line)] pt-4" : ""}>
                  {singleEvent && events.length === 1 && !ev.title && !ev.date && !ev.venue && !ev.address && !ev.mapLink && (
                    <p className="mb-2 text-sm text-[var(--studio-muted)]">Lịch trên thiệp là ví dụ. Nhập buổi lễ của bạn bên dưới.</p>
                  )}
                  {quick || singleEvent ? (
                    <p className={studioLabel}>{ev.title || `Buổi lễ ${i + 1}`}</p>
                  ) : <div className="mb-1 flex flex-wrap items-center gap-x-4 text-[13px] font-medium">
                    {events.length > 1 && main !== i && (
                      <button type="button" className="min-h-11 cursor-pointer" onClick={() => onSetMain(i)}>Đặt làm buổi chính</button>
                    )}
                    {events.length < MAX_DRAFT_EVENTS && (
                      <button type="button" className="min-h-11 cursor-pointer" onClick={() => { onDuplicateEvent(i); selectEvent(i + 1); }}>Nhân bản</button>
                    )}
                    {events.length > 1 && (
                      <button type="button" className="ml-auto min-h-11 cursor-pointer text-[var(--studio-muted)] hover:text-red-500" onClick={() => { onRemoveEvent(i); selectEvent(null); }}>Xoá</button>
                    )}
                  </div>}
                  {!quick && !singleEvent && removedEvent && (
                    <div role="status" className="mb-2 flex items-center gap-2 rounded-xl bg-[var(--studio-hover)] px-3 text-sm">
                      <span className="min-w-0 flex-1 break-words">Đã xoá {removedEvent.title}</span>
                      <button type="button" aria-label="Hoàn tác xoá buổi lễ"
                        className="min-h-11 shrink-0 cursor-pointer font-medium underline underline-offset-4"
                        onClick={() => { onUndoRemoval(); selectEvent(removedEvent.index); }}>Hoàn tác</button>
                    </div>
                  )}
                  <div className="flex flex-col gap-2.5">
                    {show(`${i}.title`) && <>
                    <input data-review-field="title" value={ev.title} maxLength={40} onChange={(e) => onPatchEvent(i, { title: e.target.value })} placeholder="Tên buổi lễ" className={studioInput} />
                    <div className="flex flex-wrap gap-1.5">
                      {TITLES.slice(0, 4).map((t) => (
                        <button key={t} type="button" onClick={() => onPatchEvent(i, { title: t })} className="cursor-pointer rounded-full border border-[var(--studio-line)] bg-[var(--studio-input)] px-2.5 py-0.5 text-[13px] text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-line-strong)] hover:text-[var(--studio-ink)]">
                          {t}
                        </button>
                      ))}
                    </div>
                    </>}
                    {show(`${i}.date`) && <EventDatePicker value={ev.date} onChange={(next) => onPatchDate(i, next)} />}
                    {!quick && theme !== "tin-hy" && <EventMilestones rows={ev.milestones || []} inputClass={studioInput}
                      onChange={milestones => onPatchEvent(i, { milestones })} />}
                    {show(`${i}.venue`) && <input data-review-field="venue" value={ev.venue} maxLength={80} onChange={(e) => onPatchEvent(i, { venue: e.target.value })} placeholder="Địa điểm" className={studioInput} />}
                    {!quick && <input data-review-field="address" value={ev.address} maxLength={120} onChange={(e) => onPatchEvent(i, { address: e.target.value })} placeholder="Địa chỉ chi tiết (tuỳ chọn)" className={studioInput} />}
                    {!quick && <EventDirections key={events.length} event={ev} inputClass={studioInput} onChange={patch => onPatchEvent(i, patch)} />}
                  </div>
                </div>
              ))}
              {singleEvent ? (
                <button type="button" className="min-h-11 cursor-pointer self-start text-sm underline underline-offset-4" onClick={() => onOpenSheet?.("events")}>Quản lý lịch lễ</button>
              ) : inPublish ? null : quick ? (
                <RadixDialog.Close className="h-11 cursor-pointer rounded-full bg-[var(--studio-ink)] text-sm font-medium text-[var(--studio-bg)]">Xong</RadixDialog.Close>
              ) : <>
              {events.length < MAX_DRAFT_EVENTS && (
                <button
                  type="button"
                  onClick={() => { onAddEvent(); selectEvent(events.length); }}
                  className="h-9 cursor-pointer self-start rounded-full border border-[var(--studio-line)] px-4 text-[13px] font-medium hover:bg-[var(--studio-hover)]"
                >
                  + Thêm buổi lễ
                </button>
              )}

              <details className="group border-t border-[var(--studio-line)] pt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-medium text-[var(--studio-muted)] hover:text-[var(--studio-ink)] [&::-webkit-details-marker]:hidden">
                  <span>Thông tin thêm (khách thử, họ tên)</span>
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" className="shrink-0 transition-transform group-open:rotate-180">
                    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <div className="mt-3 flex flex-col gap-3">
                  {onGuest && (
                    <div>
                      <span className={studioLabel}>Thử tên khách mời</span>
                      <input value={guest} maxLength={40} onChange={(e) => onGuest(e.target.value)} placeholder="Cô Hoa" className={studioInput} />
                    </div>
                  )}
                  <button type="button" className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg bg-[var(--studio-hover)] px-3 text-[14px]"
                    aria-label="Đổi thứ tự tên" onClick={() => onOrder(order === "bride-first" ? "groom-first" : "bride-first")}>
                    <span>{order === "bride-first" ? "Cô dâu trước" : "Chú rể trước"}</span>
                    <span>⇄ Đổi thứ tự</span>
                  </button>
                  {initialFields}
                  {onGroomFull && onBrideFull && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input data-review-field="groomFull" value={groomFull} maxLength={60} onChange={(e) => onGroomFull(e.target.value)} placeholder="Họ tên đầy đủ chú rể" className={studioInput} />
                      <input data-review-field="brideFull" value={brideFull} maxLength={60} onChange={(e) => onBrideFull(e.target.value)} placeholder="Họ tên đầy đủ cô dâu" className={studioInput} />
                    </div>
                  )}
                </div>
              </details>
              {theme !== "tin-hy" && <details className="group border-t border-[var(--studio-line)]">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm [&::-webkit-details-marker]:hidden">
                  Lời mời và xưng hô<span aria-hidden="true" className="group-open:rotate-180">⌄</span>
                </summary>
                <div className="grid min-w-0 gap-2">
                  <span className={studioLabel}>Người đứng tên mời</span>
                  <Select ariaLabel="Người đứng tên mời" size="sm" value={wording.host} onChange={host => onWording({ ...wording, host })}>
                    <option value="">Theo mẫu</option>
                    <option value="couple">Cô dâu và chú rể</option>
                    <option value="families">Hai gia đình</option>
                    <option value="groom">Gia đình nhà trai</option>
                    <option value="bride">Gia đình nhà gái</option>
                  </Select>
                  <span className={studioLabel}>Giọng văn</span>
                  <Select ariaLabel="Giọng văn" size="sm" value={voice} onChange={onVoice}>
                    <option value="">Theo mẫu</option>
                    <option value="trang-trong">Trang trọng</option>
                    <option value="than-mat">Thân mật</option>
                  </Select>
                  <span className={studioLabel}>Câu mời trong Thông tin nhanh</span>
                  <Select ariaLabel="Câu mời" size="sm" value={wording.region} onChange={region => onWording({ ...wording, region })}>
                    <option value="">Theo mẫu</option>
                    <option value="north">Miền Bắc · Dự lễ thành hôn</option>
                    <option value="central">Miền Trung · Kết tình thông gia</option>
                    <option value="south">Miền Nam · Nâng ly mừng tiệc</option>
                  </Select>
                  {copy && <p aria-live="polite" className="break-words rounded-xl bg-[var(--studio-hover)] p-3 text-base">
                    {copy.greeting} {guest?.trim() || copy.guest} {copy.ending}
                  </p>}
                  <label className={studioLabel}>Lời mời xác nhận
                    <textarea rows={2} className={studioInput + " h-auto py-2"} placeholder={copy?.rsvpLead || "Theo mẫu"} maxLength={200} data-review-field="rsvpLead" value={rsvpLead} onChange={e => onRsvpLead(e.target.value)} />
                  </label>
                  <label className={studioLabel}>Lời cảm ơn
                    <textarea rows={2} className={studioInput + " h-auto py-2"} placeholder={copy?.thanksCustom || "Theo mẫu"} maxLength={200} data-review-field="thanks" value={thanks} onChange={e => onThanks(e.target.value)} />
                  </label>
                </div>
              </details>}
              {onPatchFamily && (order === "bride-first" ? [1, 0] : [0, 1]).map(idx => {
                const fam = families[idx];
                if (!fam) return null;
                const side = SIDES[idx];
                return (
                  <details key={side} className="group border-t border-[var(--studio-line)]">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm [&::-webkit-details-marker]:hidden">
                      {side}
                      <span className="ml-auto truncate text-[13px] text-[var(--studio-muted)]">
                        {fam.representative || [fam.father, fam.mother].filter(Boolean).join(" · ") || fam.rank || fam.address}
                      </span>
                      <span aria-hidden="true" className="group-open:rotate-180">⌄</span>
                    </summary>
                    <div className="grid min-w-0 gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input aria-label={"Tên ông · " + side} value={fam.father} maxLength={40} onChange={e => onPatchFamily(idx, { father: e.target.value })} placeholder="Tên ông" className={studioInput} />
                        <input aria-label={"Tên bà · " + side} value={fam.mother} maxLength={40} onChange={e => onPatchFamily(idx, { mother: e.target.value })} placeholder="Tên bà" className={studioInput} />
                      </div>
                      <label className={studioLabel}>Người đại diện khác
                        <input aria-label={"Người đại diện · " + side} value={fam.representative || ""} maxLength={60}
                          onChange={e => onPatchFamily(idx, { representative: e.target.value })} placeholder="Ví dụ, Dì Nguyễn Thị Mai" className={studioInput} />
                      </label>
                      <input aria-label={"Thứ bậc · " + side} value={fam.rank || ""} maxLength={24} onChange={e => onPatchFamily(idx, { rank: e.target.value })}
                        placeholder={idx ? "Thứ bậc, ví dụ Trưởng nữ" : "Thứ bậc, ví dụ Trưởng nam"} className={studioInput} />
                      <input aria-label={"Địa chỉ · " + side} value={fam.address} maxLength={80} onChange={e => onPatchFamily(idx, { address: e.target.value })} placeholder="Địa chỉ gia đình" className={studioInput} />
                    </div>
                  </details>
                );
              })}
              </>}
            </div>
          )}

          {sheet === "photos" && (
            <PhotoEditor
              coverFrame={coverFrame}
              placements={placements}
              setPlacements={setPlacements}
              studioRevision={studioRevision}
              flush={flushPhotos}
              key={JSON.stringify([editing, theme])}
              theme={theme}
              palette={palette}
              restorePalette={restorePalette}
              chapters={theme === "phong-su-cuoi" ? chapters : undefined}
              setChapters={setChapters}
              slug={editing || ""}
              onChange={bumpPhotos}
            />
          )}

          {sheet === "bank" && (
            <div className="flex flex-col gap-5">
              <Toggle title="Dùng một tài khoản chung" checked={!!accounts[0].shared}
                note="Chỉ tài khoản đầu tiên hiện trong hộp mừng cưới."
                onChange={shared => onPatchAccount(0,{shared})} />
              {(accounts[0].shared ? ["Tài khoản chung"] : WHO).map((who, i) => (
                <div key={who} className={i > 0 ? "border-t border-[var(--studio-line)] pt-4" : ""}>
                  <p className="mb-2 text-[13px] font-medium text-[var(--studio-muted)]">{who}</p>
                  <div className="flex flex-col gap-2.5">
                    <QrImport who={who} banks={banks} apply={value => onPatchAccount(i,value)} />
                    <Select size="sm" ariaLabel={`Ngân hàng ${who}`} value={accounts[i].bankCode} onChange={(next) => onPatchAccount(i, next ? { bankCode: next } : {bankCode:"",number:"",name:""})}>
                      <option value="">Không dùng</option>
                      {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </Select>
                    <input inputMode="numeric" maxLength={20} value={accounts[i].number} onChange={(e) => onPatchAccount(i, { number: e.target.value.replace(/\D/g, "") })} placeholder="Số tài khoản" className={studioInput} />
                    <input maxLength={40} value={accounts[i].name} onChange={(e) => onPatchAccount(i, { name: e.target.value })} placeholder="Tên chủ tài khoản" className={studioInput} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {sheet === "music" && (
            <div className="flex flex-col gap-4">
              <div>
                <span className={studioLabel}>Cách xưng hô</span>
                <Select ariaLabel="Giọng văn" size="sm" value={voice} onChange={onVoice}>
                  <option value="">Theo mẫu</option>
                  <option value="trang-trong">Trang trọng (quý khách, chúng tôi)</option>
                  <option value="than-mat">Thân mật (bạn, chúng mình)</option>
                </Select>
              </div>
              <div>
                <span className={studioLabel}>Nhạc nền</span>
                <MusicControls slug={editing} defaultMusic={defaultMusic} tracks={tracks} music={music} start={musicStart} options={musicOptions}
                  select={onMusic} setStart={onMusicStart} update={onMusicOptions} />
              </div>
              <Toggle title="Hiệu ứng rơi và chạm" note="Tắt để giảm chuyển động. Thiệp vẫn giữ cách mở của mẫu." checked={effects} onChange={onEffects} />
              {effects && particle && (
                <div className="space-y-2">
                  <p className={studioLabel}>Khi chạm vào thiệp</p>
                  <Select ariaLabel="Khi chạm vào thiệp" size="sm" value={fxPreset} onChange={onFxPreset}>
                    <option value="auto">Hạt tròn theo mẫu</option>
                    <option value={particle[0]}>{particle[1]}</option>
                    {fxPreset !== "auto" && fxPreset !== particle[0] && <option value={fxPreset}>Hiệu ứng đã lưu</option>}
                  </Select>
                </div>
              )}
            </div>
          )}

          {sheet === "publish" && (
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              {pendingPhotos && <p role="status" className="text-sm">Ảnh nháp sẽ được lưu cùng nội dung thiệp. Hãy xem thử trước khi cập nhật.</p>}
              {resuming && !saving && (
                <p className="text-[14px]">Thiệp đã có đường dẫn. Khi lưu tiếp, Studio sẽ kiểm tra những ảnh đã tải lên.</p>
              )}
              <div inert={saving} className="flex flex-col gap-4">
              {!inPublish && <div className="flex flex-wrap gap-2 text-[13px]">
                {([
                  {
                    key: "couple",
                    label: "Tên hai bạn",
                    ok: Boolean(groom.trim() && bride.trim()),
                    action: () => {
                      onClose();
                      onRequestCoupleEdit?.();
                    },
                  },
                  {
                    key: "events",
                    label: "Ngày & địa điểm",
                    ok: missingEventFields(theme, events).size === 0,
                    action: () => {
                      onOpenSheet?.("events");
                    },
                  },
                  {
                    key: "slug",
                    label: "Đường dẫn",
                    ok: address.trim().length >= 3,
                    action: () => {
                      const slugInput = document.getElementById("st-slug") as HTMLInputElement | null;
                      slugInput?.focus();
                      slugInput?.select?.();
                    },
                  },
                ] as const).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    data-checklist-item={item.key}
                    onClick={item.action}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                      item.ok
                        ? "border-[var(--studio-line-strong)] bg-[var(--studio-hover)] text-[var(--studio-ink)] hover:border-[var(--studio-ink)]"
                        : "border-[var(--studio-line)] bg-[var(--studio-input)] text-[var(--studio-muted)] hover:border-[var(--studio-line-strong)] hover:text-[var(--studio-ink)]"
                    }`}
                  >
                    <span aria-hidden="true">{item.ok ? "✓" : "○"}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>}
              {!remaining && <PublishReview onEdit={editWarning} payload={reviewPayload} placements={placements} />}
              <div>
                <label htmlFor="st-slug" className={studioLabel}>Đường dẫn gửi khách</label>
                <div className="flex items-center overflow-hidden rounded-[8px] border border-[var(--studio-line)] bg-[var(--studio-input)] transition-colors focus-within:border-[var(--studio-ink)]">
                  <span className="px-3 text-[13px] text-[var(--studio-muted)]">/t/</span>
                  <input
                    id="st-slug"
                    required
                    minLength={3}
                    maxLength={64}
                    readOnly={Boolean(editing) || resuming}
                    value={address}
                    onChange={(e) => onSlug(e.target.value.toLowerCase())}
                    placeholder="minh-truc"
                    className="h-10 min-w-0 flex-1 bg-transparent text-[16px] sm:text-[14px] text-[var(--studio-ink)] outline-none"
                  />
                  <span className="px-3 text-[13px] text-[var(--studio-muted)]">/</span>
                </div>
              </div>
              {!remaining && <ShareImages draft={reviewPayload} textOnly={shareTextOnly} onTextOnly={onShareTextOnly} placements={placements} />}
              {editing && <ReleaseHistory slug={editing} revision={pendingPhotos?undefined:studioRevision} onPhotos={bumpPhotos} restore={item=>{restoreRelease(item); onClose();}}/>}
              <Toggle title="Mở công khai cho khách xem" note="Tắt để giữ thiệp ở chế độ riêng tư." checked={published} onChange={onPublished} />
              <Toggle title="Sổ lưu bút công khai" note="Chỉ hiện lời chúc khách đồng ý chia sẻ và bạn đã duyệt trong Quản lý."
                checked={guestbook} onChange={onGuestbook} />
              {guestbook && effects && <div className="space-y-2">
                <p className={studioLabel}>Hiệu ứng lời chúc</p>
                <Select ariaLabel="Hiệu ứng lời chúc" size="sm" value={wishMotion} onChange={onWishMotion}>
                  <option value="off">Tắt</option>
                  {wishStyles(theme,palette).map(id => <option key={id} value={id}>
                    {id === "toast" ? "Thông báo nhẹ" : id === "bubble" ? "Bong bóng" : "Bay ngang"}
                  </option>)}
                </Select>
              </div>}
              <Toggle title={theme === "tin-hy" ? "Nhận lời chúc" : "Nhận hồi âm và lời chúc"}
                note={theme === "tin-hy" ? "Thiệp báo hỷ chỉ nhận lời chúc." : "Tắt khi đã chốt số bàn tiệc."} checked={accepting} onChange={onAccepting} />

              </div>
              {needsAuthToSave && (
                <div role="alert" className="rounded-[10px] border border-[var(--studio-line)] bg-[var(--studio-hover)] p-3 text-[13.5px] leading-relaxed">
                  <p className="text-[var(--studio-ink)]">Đăng nhập để lưu thiệp và tạo đường dẫn gửi khách.</p>
                  <Link href="/dang-nhap/" className="mt-2 inline-flex h-8 items-center rounded-full bg-[var(--studio-ink)] px-4 text-[13px] font-medium text-[var(--studio-bg)]">
                    Đăng nhập để lưu
                  </Link>
                </div>
              )}
              {error && <p role="alert" className="text-[13.5px] text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={saving || remaining > 0}
                className="mt-1 h-11 w-full cursor-pointer rounded-full bg-[var(--studio-ink)] text-[14px] font-medium text-[var(--studio-bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? saveProgress : resuming ? "Lưu tiếp" : editing ? "Lưu thay đổi" : "Lưu & tạo đường dẫn"}
              </button>
            </form>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

function EventDatePicker({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const [open, setOpen] = useState(false);
  const date = new Date(value);
  const valid = Number.isFinite(date.getTime());
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      <RadixDialog.Trigger className="min-h-11 w-full cursor-pointer rounded-xl border border-[var(--studio-line)] bg-[var(--studio-input)] px-3 py-2 text-left text-base">
        {valid ? <>
          <span>{date.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })} · {value.slice(11, 16)}</span>
          <span className="block text-[13px] text-[var(--studio-muted)]">{lunarText(value)}</span>
        </> : "Chọn ngày và giờ"}
      </RadixDialog.Trigger>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-[60] bg-black/35" />
        <RadixDialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[61] max-h-[96dvh] w-[min(360px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl outline-none">
          <RadixDialog.Title className="sr-only">Ngày và giờ buổi lễ</RadixDialog.Title>
          <WheelTimePicker embedded value={value} onCancel={() => setOpen(false)}
            onCommit={(next) => { onChange(next); setOpen(false); }} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

function VideoFields({ url, poster, change }: { url: string; poster: string; change: (url: string, poster: string) => void }) {
  const [open, setOpen] = useState(false);
  const valid = videoSource(url);
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between rounded-lg px-2 text-left text-base hover:bg-[var(--studio-hover)]">
        Video cưới <span aria-hidden>{open ? "−" : valid ? "✓" : "›"}</span>
      </button>
      {open && <div className="space-y-3 px-2 pb-4">
        <label className={studioLabel}>Liên kết video
          <input type="url" inputMode="url" autoComplete="off" maxLength={600} value={url} className={studioInput}
            placeholder="https://…" onChange={e => change(e.target.value,poster)} aria-invalid={!!url.trim() && !valid} />
        </label>
        <p className="text-[13px] text-[var(--studio-muted)]">YouTube, Vimeo hoặc tệp MP4, WebM qua HTTPS. Video chỉ tải khi khách bấm xem.</p>
        {url.trim() && !valid && <p role="alert" className="text-[13px] text-danger">Kiểm tra lại liên kết video.</p>}
        {valid && <div>
          <span className={studioLabel}>Ảnh đại diện</span>
          <Select ariaLabel="Ảnh đại diện video" size="sm" value={poster} onChange={value => change(url,value)}>
            <option value="hero">Ảnh bìa</option>
            <option value="thanks">Ảnh kết</option>
            <option value="none">Chỉ hiện nút phát</option>
          </Select>
        </div>}
        {url && <button type="button" className="min-h-11 text-sm underline" onClick={() => change("","hero")}>Gỡ video</button>}
      </div>}
    </div>
  );
}
