"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { card, field, fieldGroup, ghost, label, primary, subCard } from "@/components/couple-styles";
import { WeddingDateTimePicker } from "@/components/datetime-picker";
import { HANDOFF_STORAGE_KEY } from "@/components/gallery";
import { LivePreview, type LivePreviewPayload } from "@/components/live-preview";
import { PhotoEditor } from "@/components/photo-editor";
import Link from "next/link";
import { lunarText } from "@sayhello/engine/lunar";
import type { ThemeCategory } from "@/lib/theme-types";

export type ThemeChoice = { archived?: boolean; id: string; name: string; tier: "basic" | "premium" | "signature"; poster: string; hasAnnounce?: boolean; category?: ThemeCategory; topics: { id: string; name: string; swatch: string[] }[] };
// Apply successors only to new drafts and old gallery links. Saved invitations retain their IDs.
const successors = new Map([
  ["thiep-noi-vip", "thiep-noi-anh-vip"], ["gio-lanh-vip", "gio-lanh-nhat-quang"],
  ["den-trang", "den-trang-bac"], ["cuon-phim", "cuon-phim-am-ban"],
  ["tiec-duoi-tan-cay", "tan-cay-chang-vang"],
]);
function choiceForDraft(catalog: ThemeChoice[], id: string) {
  const target = successors.get(id) ?? id;
  return catalog.find(t => !t.archived && t.id === target);
}
type EventForm = { region?: string; familyRole?: string; arrival?: string; title: string; date: string; venue: string; address: string; lunar: string };
type Family = { father: string; mother: string; address: string };
type Stored = {
  slug: string; theme: string; palette: string; published: boolean; accepting?: boolean;
  content: {
    chapters?: Record<string, string>;
    groom?: { short?: string; full?: string }; bride?: { short?: string; full?: string }; city?: string; events?: (EventForm & { main?: boolean })[];
    order?: string; families?: (Family & { side: string })[]; voice?: string; music?: string; musicStart?: number; effects?: boolean; fxPreset?: string; revealStyle?: string; texts?: { letter?: string; rsvpLead?: string; thanks?: string };
    accounts?: { who: string; bankCode: string; number: string; name: string }[];
  };
};

const TITLES = ["Lễ thành hôn", "Lễ vu quy", "Lễ đính hôn", "Tiệc cưới", "Tiệc mừng nhà trai", "Tiệc mừng nhà gái"];
const RSVP_PRESETS = [
  "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.",
  "Rất mong bạn bớt chút thời gian tới chung vui cùng chúng mình.",
  "Vui lòng xác nhận trước ngày cưới để gia đình chu đáo đón tiếp.",
];
const THANKS_PRESETS = [
  "Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi.",
  "Cảm ơn bạn thật nhiều vì đã luôn bên cạnh và chúc phúc cho chúng mình.",
  "Trân trọng cảm ơn tình cảm và sự hiện diện quý báu của quý khách.",
];
const DRAFT_KEY = "sayhello:nhap-thiep";
const blankEvent = (): EventForm => ({ title: "", date: "", venue: "", address: "", lunar: "" });
const SIDES = ["Nhà trai", "Nhà gái"] as const;
const FAMILY_FIELDS: [keyof Family, string, number, string][] = [["father", "Tên ông", 40, "Đoàn Quang Hải"], ["mother", "Tên bà", 40, "Tôn Nữ Minh Tâm"], ["address", "Địa chỉ gia đình", 80, "Phường Vỹ Dạ, Thành phố Huế"]];
const blankFamilies = (): Family[] => SIDES.map(() => ({ father: "", mother: "", address: "" }));
const WHO = ["Chú rể", "Cô dâu"] as const;

// "Nhật Minh" + "Thanh Trúc" -> "nhat-minh-thanh-truc"
const slugOf = (a: string, b: string) =>
  `${a} ${b}`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");

function Select({ id, value, onChange, children }: { id: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} appearance-none pr-10 `}>
        {children}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted">
        <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

function Toggle({ title, note, checked, onChange, className }: { title: string; note: string; checked: boolean; onChange: (value: boolean) => void; className: string }) {
  return (
    <label className={`${subCard} ${className} flex cursor-pointer items-center justify-between gap-4 transition-colors hover:border-line-strong`}>
      <div>
        <span className="block text-[15px] font-medium text-ink">{title}</span>
        <span className="mt-0.5 block text-[13px] text-ink-muted">{note}</span>
      </div>
      <span className="relative inline-flex shrink-0 items-center">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-7 w-12 rounded-[6px] border border-line-strong bg-line-strong transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50" />
        <span className="pointer-events-none absolute left-1 h-5 w-5 rounded-[6px] bg-ink shadow transition-transform peer-checked:translate-x-5 peer-checked:bg-accent-ink" />
      </span>
    </label>
  );
}

function SectionHeader({ step, id, title, note }: { step: string; id: string; title: string; note?: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-7 items-center rounded-[6px] border border-accent/40 bg-accent-soft px-2.5 font-mono text-[13px] font-medium text-accent">
          {step}
        </span>
        <h2 id={id} className="font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-ink sm:text-[32px]">
          {title}
        </h2>
      </div>
      {note && <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{note}</p>}
    </div>
  );
}

export function InviteEditor({ themes: catalog, banks, tracks, fxPresets = [], revealStyles = [] }: { themes: ThemeChoice[]; banks: [string, string][]; tracks: [string, string][]; fxPresets?: [string, string][]; revealStyles?: [string, string][] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [originalTheme, setOriginalTheme] = useState("");
  const themes = useMemo(() => catalog.filter(t => !t.archived || t.id === originalTheme), [catalog, originalTheme]);
  const [photoRevision, setPhotoRevision] = useState(0);
  const [ready, setReady] = useState(false);
  const [themeCategory, setThemeCategory] = useState<"all" | ThemeCategory>("all");
  const [qualityTier, setQualityTier] = useState<"all" | "basic" | "premium" | "signature">("all");
  const filteredThemes = useMemo(
    () => themes.filter(t => (qualityTier === "all" || t.tier === qualityTier) && (themeCategory === "all" || (t.category || "doc-ban") === themeCategory)),
    [themes, themeCategory, qualityTier]
  );
  const [theme, setTheme] = useState(themes[0]?.id || "");
  const flushPhotos = useRef<null | (()=>Promise<void>)>(null);
  const [palette, setPalette] = useState("");
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [groomFull, setGroomFull] = useState("");
  const [brideFull, setBrideFull] = useState("");
  const [order, setOrder] = useState("groom-first");
  const [families, setFamilies] = useState(blankFamilies);
  const [hasFamilies, setHasFamilies] = useState(false); // thiệp đang sửa đã có gia đình thì mở sẵn ngăn
  const [voice, setVoice] = useState("");
  const [music, setMusic] = useState("");
  const [musicStart, setMusicStart] = useState(0);
  const [effects, setEffects] = useState(true);
  const [fxPreset, setFxPreset] = useState("auto");
  const [revealStyle, setRevealStyle] = useState("auto");
  const news = theme === "tin-hy";
  const [chapters, setChapters] = useState<Record<string, string>>({});
  const [letter, setLetter] = useState("");
  const [rsvpLead, setRsvpLead] = useState("");
  const [thanks, setThanks] = useState("");
  const [city, setCity] = useState("");
  const [events, setEvents] = useState<EventForm[]>([blankEvent()]);
  const [main, setMain] = useState(0);
  const [accounts, setAccounts] = useState(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [published, setPublished] = useState(true);
  const [accepting, setAccepting] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [clonedFrom, setClonedFrom] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [playingTrack, setPlayingTrack] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewDialogRef = useRef<HTMLDialogElement>(null);
  const current = themes.find((t) => t.id === theme);

  useEffect(() => {
    if (previewOpen) previewDialogRef.current?.showModal();
  }, [previewOpen]);

  // ?sua=<địa chỉ> là sửa thiệp; ?nhan-ban=<địa chỉ> là nhân bản; ?mau= hoặc sessionStorage là nối mạch từ trang chủ
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editTarget = params.get("sua");
    const cloneTarget = params.get("nhan-ban");
    const target = editTarget || cloneTarget;
    if (target) {
      fetch(`/api/cua-toi/thiep/${encodeURIComponent(target)}/`)
        .then(async (response) => {
          if (response.status === 401) return window.location.replace("/dang-nhap/");
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          const item = data.item as Stored;
          if (editTarget) {
            setEditing(item.slug);
            setSlug(item.slug);
            setSlugTouched(true);
          } else {
            setClonedFrom(item.slug);
            setSlug(`${item.slug}-2`.slice(0, 64));
            setSlugTouched(true);
          }
          setOriginalTheme(item.theme);
          setTheme(item.theme);
          setPalette(item.palette);
          setPublished(item.published);
          setAccepting(item.accepting !== false);
          setGroom(item.content.groom?.short || "");
          setBride(item.content.bride?.short || "");
          // họ tên trùng tên ngắn nghĩa là chưa điền riêng
          const fullOf = (p?: { short?: string; full?: string }) => (p?.full && p.full !== p.short ? p.full : "");
          setGroomFull(fullOf(item.content.groom));
          setBrideFull(fullOf(item.content.bride));
          setOrder(item.content.order || "groom-first");
          setFamilies(SIDES.map((side) => {
            const f = item.content.families?.find((x) => x.side === side);
            return { father: f?.father || "", mother: f?.mother || "", address: f?.address || "" };
          }));
          setHasFamilies(!!item.content.families?.length);
          setVoice(item.content.voice || "");
          setMusic(item.content.music || "");
          setMusicStart(Number(item.content.musicStart || 0));
          setEffects(item.content.effects !== false);
          setFxPreset(item.content.fxPreset || "auto");
          setRevealStyle(item.content.revealStyle || "auto");
          setChapters(item.content.chapters || {});
          setLetter(item.content.texts?.letter || "");
          setRsvpLead(item.content.texts?.rsvpLead || "");
          setThanks(item.content.texts?.thanks || "");
          setCity(item.content.city || "");
          const list = item.content.events || [];
          setEvents(list.length ? list.map((e) => ({ region: e.region, familyRole: e.familyRole, title: e.title, date: e.date.slice(0, 16), venue: e.venue, arrival: e.arrival || "", address: e.address || "", lunar: e.lunar || "" })) : [blankEvent()]);
          setMain(Math.max(0, list.findIndex((e) => e.main)));
          setAccounts(WHO.map((who) => {
            const a = item.content.accounts?.find((x) => x.who === who);
            return { bankCode: a?.bankCode || "", number: a?.number || "", name: a?.name || "" };
          }));
          setReady(true);
        })
        .catch((e) => {
          setError(e instanceof Error && e.message ? e.message : "Chưa đọc được thiệp");
          setReady(true);
        });
      return;
    }

    // Kiểm tra nối mạch từ trang chủ (?mau= hoặc sessionStorage)
    let handoff: { mau?: string; palette?: string; chu?: string; dau?: string; ngay?: string } | null = null;
    if (params.get("mau") || params.get("mau-sac") || params.get("chu") || params.get("dau") || params.get("ngay")) {
      handoff = {
        mau: params.get("mau") || "",
        palette: params.get("mau-sac") || "",
        chu: params.get("chu") || "",
        dau: params.get("dau") || "",
        ngay: params.get("ngay") || "",
      };
    } else {
      try {
        const saved = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY);
        if (saved) handoff = JSON.parse(saved);
      } catch { /* bỏ qua */ }
    }
    try { window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY); } catch { /* bỏ qua */ }

    if (handoff) {
      const matchedTheme = handoff.mau ? choiceForDraft(catalog, handoff.mau) : undefined;
      if (matchedTheme) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ đọc được đường dẫn và sessionStorage ở trình duyệt
        setTheme(matchedTheme.id);
        if (handoff.palette && matchedTheme.topics.some((v) => v.id === handoff.palette)) {
          setPalette(handoff.palette);
        }
      }
      if (handoff.chu) setGroom(handoff.chu.slice(0, 30));
      if (handoff.dau) setBride(handoff.dau.slice(0, 30));
      if (handoff.ngay && /^\d{4}-\d{2}-\d{2}$/.test(handoff.ngay)) {
        const dt = `${handoff.ngay}T11:00`;
        setEvents([{ title: "Lễ thành hôn", date: dt, venue: "", address: "", lunar: lunarText(dt) }]);
      }
      setReady(true);
      return;
    }

    // Khôi phục bản nháp tự lưu khi tạo mới
    try {
      const rawDraft = window.localStorage.getItem(DRAFT_KEY);
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && typeof d === "object") {
          const choice = choiceForDraft(catalog, d.theme);
          if (choice) {
            setTheme(choice.id);
            if (choice.topics.some(v => v.id === d.palette)) setPalette(d.palette);
          }
          if (typeof d.groom === "string") setGroom(d.groom);
          if (typeof d.bride === "string") setBride(d.bride);
          if (typeof d.groomFull === "string") setGroomFull(d.groomFull);
          if (typeof d.brideFull === "string") setBrideFull(d.brideFull);
          if (typeof d.order === "string") setOrder(d.order);
          if (Array.isArray(d.families) && d.families.length === 2) setFamilies(d.families);
          if (typeof d.voice === "string") setVoice(d.voice);
          if (typeof d.music === "string") setMusic(d.music);
          if (typeof d.musicStart === "number") setMusicStart(d.musicStart);
          if (typeof d.effects === "boolean") setEffects(d.effects);
          if (d.chapters && typeof d.chapters === "object") setChapters(d.chapters);
          if (typeof d.letter === "string") setLetter(d.letter);
          if (typeof d.rsvpLead === "string") setRsvpLead(d.rsvpLead);
          if (typeof d.thanks === "string") setThanks(d.thanks);
          if (typeof d.city === "string") setCity(d.city);
          if (Array.isArray(d.events) && d.events.length >= 1) setEvents(d.events);
          if (typeof d.main === "number") setMain(d.main);
          if (Array.isArray(d.accounts) && d.accounts.length === 2) setAccounts(d.accounts);
          setDraftRestored(true);
        }
      }
    } catch { /* bỏ qua lỗi storage */ }
    setReady(true);
  }, [catalog]);

  // Tự lưu bản nháp cục bộ khi đang tạo mới (không ghi đè khi sửa hoặc nhân bản)
  useEffect(() => {
    if (!ready || editing || clonedFrom) return;
    const hasInput = Boolean(groom.trim() || bride.trim() || city.trim() || events.some((e) => e.title || e.date || e.venue));
    if (!hasInput) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ theme, palette, groom, bride, groomFull, brideFull, order, families, voice, music, musicStart, effects, letter, chapters, rsvpLead, thanks, city, events, main, accounts })
        );
      } catch { /* bỏ qua */ }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [ready, editing, clonedFrom, theme, palette, groom, bride, groomFull, brideFull, order, families, voice, music, musicStart, effects, letter, chapters, rsvpLead, thanks, city, events, main, accounts]);

  function clearDraft() {
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* bỏ qua */ }
    setTheme(themes[0]?.id || "");
    setPalette("");
    setGroom("");
    setBride("");
    setGroomFull("");
    setBrideFull("");
    setOrder("groom-first");
    setFamilies(blankFamilies());
    setVoice("");
    setMusic("");
    setMusicStart(0);
    setEffects(true);
    setChapters({});
    setLetter("");
    setRsvpLead("");
    setThanks("");
    setCity("");
    setEvents([blankEvent()]);
    setMain(0);
    setAccounts(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
    setSlug("");
    setSlugTouched(false);
    setDraftRestored(false);
  }

  function toggleMusicPreview() {
    const audio = audioRef.current;
    if (!audio || !music || music === "off") return;
    if (playingTrack) {
      audio.pause();
      setPlayingTrack(false);
      return;
    }
    audio.currentTime = musicStart > 0 ? musicStart : 0;
    audio.play().then(() => setPlayingTrack(true)).catch(() => setPlayingTrack(false));
  }

  const previewPayload = useMemo<LivePreviewPayload>(
    () => ({
      photoSlug: editing || undefined, photoRevision,
      theme, palette, groom, bride, groomFull, brideFull, order, city, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters, rsvpLead, thanks, main, events,
      families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
      accounts: accounts.map((a, i) => ({ ...a, who: WHO[i] })),
    }),
    [editing, photoRevision, theme, palette, groom, bride, groomFull, brideFull, order, city, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters, rsvpLead, thanks, main, events, families, accounts]
  );

  const suggested = useMemo(() => slugOf(groom, bride), [groom, bride]);
  const address = slugTouched ? slug : suggested;

  const patchEvent = (i: number, patch: Partial<EventForm>) => setEvents((list) => list.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  // Ngày âm tự điền theo ngày dương; dòng người dùng tự gõ thì giữ nguyên
  const patchDate = (i: number, date: string) =>
    setEvents((list) => list.map((e, j) => (j === i ? { ...e, date, lunar: !e.lunar || e.lunar === lunarText(e.date) ? lunarText(date) : e.lunar } : e)));
  const patchFamily = (i: number, patch: Partial<Family>) => setFamilies((list) => list.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const patchAccount = (i: number, patch: Partial<(typeof accounts)[number]>) => setAccounts((list) => list.map((a, j) => (j === i ? { ...a, ...patch } : a)));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) await flushPhotos.current?.();
      const response = await fetch(editing ? `/api/cua-toi/thiep/${encodeURIComponent(editing)}/` : "/api/cua-toi/thiep/", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: address, theme, palette, published, accepting, groom, bride, city, events, main,
          groomFull, brideFull, order, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters, rsvpLead, thanks,
          families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
          accounts: accounts.map((a, i) => ({ ...a, who: WHO[i] })),
        }),
      });
      if (response.status === 401) return window.location.replace("/dang-nhap/");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Chưa lưu được, bạn thử lại");
      try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* bỏ qua */ }
      window.location.replace("/quan-ly/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa lưu được, bạn thử lại");
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div role="status" className={`${card} flex items-center gap-3 text-[16px] text-ink-muted`}>
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-accent/35 border-t-accent" />
        Đang tải trình chỉnh sửa...
      </div>
    );
  }

  const filledAccounts = accounts.filter((a) => a.bankCode && a.number.trim()).length;
  const hasCustomCopyOrAudio = Boolean(voice || music || letter.trim() || rsvpLead.trim() || thanks.trim());
  const checklist = [
    { label: "Tên hai bạn", done: Boolean(groom.trim() && bride.trim()), href: "#h-doi" },
    { label: news ? "Ngày báo hỷ (tuỳ chọn)" : "Giờ & địa điểm lễ", done: news || events.some((e) => Boolean(e.title.trim() && e.date && e.venue.trim())), href: "#h-le" },
    { label: "Đường dẫn thiệp", done: address.trim().length >= 3, href: "#h-dc" },
    ...news ? [] : [{ label: "Mừng cưới (tuỳ chọn)", done: filledAccounts > 0, href: "#h-mung" }],
  ];
  const readyRequired = checklist.slice(0, 3).filter((c) => c.done).length;

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-10 pb-20 xl:pb-0">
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
              <a
                key={item.label}
                href={item.href}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[6px] border px-3 text-[13px] transition-colors ${
                  item.done
                    ? "border-accent/40 bg-accent-soft font-medium text-accent"
                    : "border-line bg-subtle/60 text-ink-muted hover:border-accent hover:text-ink"
                }`}
              >
                <span aria-hidden="true">{item.done ? "✓" : "○"}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>
        {clonedFrom && (
          <div role="status" className="rounded-[6px] border border-accent/40 bg-accent-soft px-4 py-3 text-[14px] text-ink">
            Đang nhân bản từ <span className="font-mono text-accent">/t/{clonedFrom}/</span> — bạn có thể đổi thứ tự hai họ, buổi chính hoặc số tài khoản rồi lưu thành thiệp mới.
          </div>
        )}
        {draftRestored && !clonedFrom && !editing && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-line bg-subtle/60 px-4 py-3 text-[14px] text-ink-muted">
            <span>Đã khôi phục bản nháp tự lưu trên trình duyệt này.</span>
            <button type="button" onClick={clearDraft} className="cursor-pointer text-[13px] font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
              Xoá bản nháp
            </button>
          </div>
        )}
      <nav aria-label="Chuyển nhanh mục chỉnh sửa" className="no-scrollbar sticky top-[72px] z-20 -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto rounded-[6px] border border-line bg-elevated/95 p-1.5 shadow-[var(--shadow-card)] backdrop-blur-md">
        {(
          [
            ["#h-mau", "01 Mẫu"],
            ["#h-doi", "02 Hai bạn"],
            ["#h-le", "03 Lịch lễ"],
            ["#h-anh", "Ảnh cưới"],
            ["#h-mung", "04 Mừng cưới"],
            ["#h-loi", "05 Lời & Nhạc"],
            ["#h-dc", "06 Xuất bản"],
          ] as const
        ).filter(([href]) => !news || href !== "#h-mung").map(([href, text]) => (
          <a
            key={href}
            href={href}
            className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-[6px] px-3 text-[13px] font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            {text}
          </a>
        ))}
      </nav>
      <section aria-labelledby="h-mau" className="scroll-mt-32">
        <SectionHeader step="01" id="h-mau" title="Chọn mẫu thiệp" note="Mỗi mẫu có hiệu ứng mở thiệp và bố cục riêng." />
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Phân hạng chất lượng">
          {([['all','Tất cả hạng'],['signature','VIP'],['premium','Premium'],['basic','Standard']] as const).filter(([id]) => id === 'all' || themes.some(t => t.tier === id)).map(([id,title]) => (
            <button key={id} type="button" aria-pressed={qualityTier === id} onClick={() => setQualityTier(id)} className={`min-h-[44px] cursor-pointer rounded-[6px] border px-4 py-2 text-[14px] ${qualityTier === id ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong text-ink-muted'}`}>
              {title} ({id === 'all' ? themes.length : themes.filter(t => t.tier === id).length})
            </button>
          ))}
        </div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Danh mục mẫu">
          {([["all", "Tất cả"], ["doc-ban", "Độc bản & Sáng tạo"], ["hien-dai", "Hiện đại & Thanh lịch"]] as const).map(([cid, clabel]) => {
            const cCount = cid === "all" ? themes.length : themes.filter((t) => (t.category || "doc-ban") === cid).length;
            const cActive = themeCategory === cid;
            return (
              <button
                key={cid}
                type="button"
                aria-pressed={cActive}
                onClick={() => setThemeCategory(cid)}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${
                  cActive
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"
                }`}
              >
                <span>{clabel}</span>
                <span className="opacity-75">({cCount})</span>
              </button>
            );
          })}
        </div>
        <div role="radiogroup" aria-labelledby="h-mau" className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {filteredThemes.map((t) => {
            const active = t.id === theme;
            return (
              <label
                key={t.id}
                className={`group relative cursor-pointer overflow-hidden rounded-[6px] border p-2 transition-all duration-200 ${
                  active
                    ? "border-accent bg-accent-soft shadow-[0_12px_30px_rgba(217,168,108,0.18)]"
                    : "border-line bg-elevated/60 hover:-translate-y-0.5 hover:border-accent"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  checked={active}
                  onChange={() => { setTheme(t.id); setPalette(""); }}
                  className="peer sr-only"
                />
                <div className="overflow-hidden rounded-[6px] bg-subtle">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh chụp sẵn của mẫu */}
                  <img
                    src={t.poster}
                    alt=""
                    width={600}
                    height={1233}
                    loading="lazy"
                    className="aspect-[600/1233] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className={`mt-2.5 block px-1 pb-1 text-[14px] font-medium leading-tight ${active ? "text-accent" : "text-ink"}`}>
                  {t.name}
                </span>
                <span className="block px-1 pb-2 text-[13px] text-ink-muted">{t.tier === 'signature' ? 'VIP' : t.tier === 'premium' ? 'Premium' : 'Standard'}</span>
                <span
                  aria-hidden="true"
                  className={`absolute right-3.5 top-3.5 grid h-6 w-6 place-items-center rounded-[6px] bg-accent text-[13px] font-bold text-accent-ink shadow-md ${active ? "" : "hidden"}`}
                >
                  ✓
                </span>
                <span className="pointer-events-none absolute inset-0 hidden rounded-[6px] ring-2 ring-accent ring-offset-2 ring-offset-canvas peer-focus-visible:block" />
              </label>
            );
          })}
        </div>

        {current && current.topics.length > 1 && (
          <fieldset className={`${subCard} mt-5`}>
            <legend className="px-1 text-[13px] font-medium tracking-wide text-ink">Chủ đề của mẫu {current.name}</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[{ id: "", name: "Mặc định", swatch: [] as string[] }, ...current.topics].map((p) => {
                const active = p.id === palette;
                return (
                  <label
                    key={p.id}
                    className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[6px] border px-3.5 text-[14px] transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                      active
                        ? "border-accent bg-accent-soft font-medium text-ink"
                        : "border-line bg-elevated/60 text-ink-muted hover:border-accent hover:text-ink"
                    }`}
                  >
                    <input type="radio" name="palette" value={p.id} checked={active} onChange={() => setPalette(p.id)} className="sr-only" />
                    {p.swatch.length > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 rounded-[6px] border border-white/25"
                        style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1] || p.swatch[0]} 50%)` }}
                      />
                    )}
                    {p.name}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </section>

      <section className={card} aria-labelledby="h-doi">
        <SectionHeader step="02" id="h-doi" title="Cô dâu và chú rể" note="Tên ngắn gọn sẽ hiện nổi bật trên bìa thiệp." />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="groom" className={label}>Tên chú rể</label>
            <input
              id="groom"
              required
              maxLength={30}
              value={groom}
              onChange={(e) => setGroom(e.target.value)}
              placeholder="Nhật Minh"
              autoComplete="off"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="bride" className={label}>Tên cô dâu</label>
            <input
              id="bride"
              required
              maxLength={30}
              value={bride}
              onChange={(e) => setBride(e.target.value)}
              placeholder="Thanh Trúc"
              autoComplete="off"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="groom-full" className={label}>Họ tên đầy đủ chú rể (không bắt buộc)</label>
            <input id="groom-full" maxLength={60} value={groomFull} onChange={(e) => setGroomFull(e.target.value)} placeholder="Đoàn Nhật Minh" autoComplete="off" className={field} />
          </div>
          <div>
            <label htmlFor="bride-full" className={label}>Họ tên đầy đủ cô dâu (không bắt buộc)</label>
            <input id="bride-full" maxLength={60} value={brideFull} onChange={(e) => setBrideFull(e.target.value)} placeholder="Huỳnh Thanh Trúc" autoComplete="off" className={field} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="order" className={label}>Thứ tự trên thiệp</label>
            <Select id="order" value={order} onChange={setOrder}>
              <option value="groom-first">Chú rể đứng trước (thiệp nhà trai)</option>
              <option value="bride-first">Cô dâu đứng trước (thiệp nhà gái, lễ vu quy)</option>
            </Select>
          </div>
        </div>

        <details open={hasFamilies || undefined} className={`${subCard} mt-5`}>
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Hai gia đình (không bắt buộc)</summary>
          <p className="mt-2 text-[13px] text-ink-muted">Chỉ ghi tên, thiệp tự thêm “Ông”, “Bà”. Ô nào bỏ trống thì thiệp không hiện.</p>
          <div className="mt-4 flex flex-col gap-5">
            {SIDES.map((side, i) => (
              <fieldset key={side} className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-accent">{side}</legend>
                {FAMILY_FIELDS.map(([key, text, max, hint]) => (
                  <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
                    <label htmlFor={`f${i}-${key}`} className={label}>{text} ({side.toLowerCase()})</label>
                    <input id={`f${i}-${key}`} maxLength={max} value={families[i][key]} onChange={(e) => patchFamily(i, { [key]: e.target.value })} placeholder={i === 0 ? hint : ""} autoComplete="off" className={field} />
                  </div>
                ))}
              </fieldset>
            ))}
          </div>
        </details>
      </section>

      <section aria-labelledby="h-le" className="flex flex-col gap-4">
        {news ? <div className={card}>
          <SectionHeader step="03" id="h-le" title="Ngày thành hôn" note="Tin Hỷ chỉ báo tin vui và nhận lời chúc. Có thể bỏ trống ngày. Thiệp không hiện giờ, địa chỉ, xác nhận dự tiệc hay mừng cưới." />
          <label className={label} htmlFor="news-day">Ngày thành hôn (tuỳ chọn)</label>
          <input className={field} id="news-day" type="date" value={events[main]?.date.slice(0, 10) || ""}
            onChange={ev => patchDate(main, ev.target.value ? ev.target.value + "T12:00" : "")} />
        </div> : <>
        <SectionHeader step="03" id="h-le" title="Ngày giờ và địa điểm" note="Có thể thêm tối đa 4 buổi lễ (vu quy, thành hôn, tiệc cưới...)." />
        {events.map((e, i) => (
          <fieldset key={i} className={card}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
              <legend className="text-[14px] font-semibold uppercase tracking-[0.18em] text-accent">Buổi {i + 1}</legend>
              <div className="flex flex-wrap items-center gap-3">
                {events.length > 1 && (
                  <label className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-[6px] border px-3.5 text-[13px] transition-colors ${
                    main === i
                      ? "border-accent/60 bg-accent-soft font-medium text-accent"
                      : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent"
                  }`}>
                    <input type="radio" name="main" checked={main === i} onChange={() => setMain(i)} className="sr-only" />
                    <span aria-hidden="true" className={`h-2 w-2 rounded-[6px] ${main === i ? "bg-accent" : "bg-line-strong"}`} />
                    Buổi chính của thiệp
                  </label>
                )}
                {events.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setEvents((l) => l.filter((_, j) => j !== i));
                      setMain((m) => (m === i ? 0 : m > i ? m - 1 : m));
                    }}
                    className="inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border border-danger-border px-3.5 text-[13px] text-danger transition-colors hover:bg-danger-soft"
                  >
                    Bỏ buổi này
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={`t${i}`} className={label}>Tên buổi lễ</label>
                <input
                  id={`t${i}`}
                  list="ten-le"
                  required
                  maxLength={40}
                  value={e.title}
                  onChange={(ev) => patchEvent(i, { title: ev.target.value })}
                  placeholder="Lễ thành hôn"
                  className={field}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TITLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => patchEvent(i, { title: preset })}
                      className={`cursor-pointer rounded-[6px] border px-2.5 py-1 text-[13px] transition-colors ${
                        e.title === preset
                          ? "border-accent/60 bg-accent-soft text-accent"
                          : "border-line bg-elevated/60 text-ink-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor={`d${i}`} className={label}>Ngày và giờ</label>
                <WeddingDateTimePicker
                  id={`d${i}`}
                  required
                  value={e.date}
                  onChange={(next) => patchDate(i, next)}
                />
              </div>

              <div>
                {theme === "hai-mien" && <div className="mb-4 grid gap-3">
                  <label className={label}>Địa phương trên bìa
                    <input id={`region${i}`} maxLength={36} className={field} value={e.region || ""} placeholder="Ví dụ, Huế"
                      onChange={ev => patchEvent(i, {region: ev.target.value})} />
                  </label>
                  <label className={label}>Chân dung trong lịch
                    <select id={`family${i}`} className={field} value={e.familyRole || ""} onChange={ev => patchEvent(i, {familyRole: ev.target.value})}>
                      <option value="">Không gắn chân dung</option><option value="bride">Cô dâu</option><option value="groom">Chú rể</option>
                    </select>
                  </label>
                </div>}
                <label htmlFor={`v${i}`} className={label}>Địa điểm</label>
                <input
                  id={`v${i}`}
                  required
                  maxLength={80}
                  value={e.venue}
                  onChange={(ev) => patchEvent(i, { venue: ev.target.value })}
                  placeholder="Nhà hàng Bên Sông"
                  className={field}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`l${i}`} className={label}>Ngày âm lịch (không bắt buộc)</label>
                <input id={`l${i}`} maxLength={40} value={e.lunar} onChange={(ev) => patchEvent(i, { lunar: ev.target.value })} placeholder="Nhằm ngày 25 tháng 9 năm Đinh Mùi" className={field} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`a${i}`} className={label}>Địa chỉ chi tiết (không bắt buộc)</label>
                <input
                  id={`a${i}`}
                  maxLength={120}
                  value={e.address}
                  onChange={(ev) => patchEvent(i, { address: ev.target.value })}
                  placeholder="12 Lê Lợi, Thành phố Huế"
                  className={field}
                />
              </div>
              {theme === "bien-som" && (
                <div className="sm:col-span-2">
                  <label htmlFor={`arrival-${i}`} className={label}>Hướng dẫn đến nơi (không bắt buộc)</label>
                  <textarea id={`arrival-${i}`} rows={2} maxLength={240} value={e.arrival || ""}
                    onChange={ev => patchEvent(i, { arrival: ev.target.value })}
                    placeholder="Ví dụ, xe đón tại sảnh chính lúc 15:15. Lối xuống biển ở bên phải."
                    className={`${field} py-3`} />
                </div>
              )}
            </div>
          </fieldset>
        ))}

        <datalist id="ten-le">{TITLES.map((t) => <option key={t} value={t} />)}</datalist>

        <div className="flex flex-wrap items-end justify-between gap-4">
          {events.length < 4 ? (
            <button type="button" onClick={() => setEvents((l) => [...l, blankEvent()])} className={ghost}>
              + Thêm buổi lễ
            </button>
          ) : (
            <span />
          )}
          <div className="w-full sm:max-w-xs">
            <label htmlFor="city" className={label}>Tỉnh hoặc thành phố (không bắt buộc)</label>
            <input id="city" maxLength={40} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Huế" className={field} />
          </div>
        </div>
        </>}
      </section>

      <section className={card} aria-labelledby="h-anh">
        <SectionHeader step="Ảnh" id="h-anh" title="Ảnh cưới của hai bạn" />
        {theme === "phong-su-cuoi" && <p className="mb-4 text-sm text-ink-muted">Đặt tên chương ở ảnh đầu nhóm. Những ảnh tiếp theo ở cùng chương cho đến khi có tên mới. Bấm lưu thiệp sau khi sắp xếp ảnh.</p>}
        <PhotoEditor flush={flushPhotos} key={JSON.stringify([editing,theme])} theme={theme} palette={palette} restorePalette={setPalette} chapters={theme === "phong-su-cuoi" ? chapters : undefined} setChapters={setChapters} slug={editing} onChange={() => setPhotoRevision((v) => v + 1)} />
      </section>

      {!news && <section className={card} aria-labelledby="h-mung">
        <details open className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <SectionHeader
              step="04"
              id="h-mung"
              title="Mừng cưới"
              note="Không bắt buộc. Điền tài khoản nào thì thiệp hiện mã QR chuyển khoản của tài khoản đó."
            />
            <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
              {filledAccounts > 0 ? `Đã điền ${filledAccounts} TK` : "Tuỳ chọn"}
            </span>
          </summary>
        <div className="flex flex-col gap-4">
          {WHO.map((who, i) => (
            <div key={who} className={subCard}>
              <p className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-accent">
                Tài khoản {who.toLowerCase()}
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`b${i}`} className={label}>Ngân hàng của {who.toLowerCase()}</label>
                  <div className="relative">
                    <select
                      id={`b${i}`}
                      value={accounts[i].bankCode}
                      onChange={(e) => patchAccount(i, { bankCode: e.target.value })}
                      className={`${field} appearance-none pr-10 `}
                    >
                      <option value="">Không dùng</option>
                      {banks.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                    <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted">
                      <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
                        <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor={`n${i}`} className={label}>Số tài khoản</label>
                  <input
                    id={`n${i}`}
                    inputMode="numeric"
                    pattern="[0-9]{6,20}"
                    maxLength={20}
                    value={accounts[i].number}
                    onChange={(e) => patchAccount(i, { number: e.target.value.replace(/\D/g, "") })}
                    required={!!accounts[i].bankCode}
                    placeholder="0123456789"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor={`o${i}`} className={label}>Tên chủ tài khoản</label>
                  <input
                    id={`o${i}`}
                    maxLength={40}
                    value={accounts[i].name}
                    onChange={(e) => patchAccount(i, { name: e.target.value })}
                    required={!!accounts[i].bankCode}
                    placeholder="DOAN NHAT MINH"
                    className={field}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        </details>
      </section>}

      <section className={card} aria-labelledby="h-loi">
        <details open className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <SectionHeader step="05" id="h-loi" title="Lời văn và âm nhạc" note="Không bắt buộc. Bỏ trống thì thiệp dùng lời và nhạc của mẫu." />
            <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-line bg-subtle px-2.5 py-1 text-[13px] font-medium text-ink-muted">
              {hasCustomCopyOrAudio ? "Đã tuỳ chỉnh" : "Mặc định"}
            </span>
          </summary>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="voice" className={label}>Cách xưng hô</label>
            <Select id="voice" value={voice} onChange={setVoice}>
              <option value="">Theo mẫu</option>
              <option value="trang-trong">Trang trọng (quý khách, chúng tôi)</option>
              <option value="than-mat">Thân mật (bạn, chúng mình)</option>
            </Select>
            <p className="mt-2 text-[13px] text-ink-muted">Đổi lời ở biểu mẫu hồi âm, lời chúc và Thông tin nhanh; lời in sẵn của mẫu giữ nguyên.</p>
          </div>
          <div>
            <label htmlFor="music" className={label}>Nhạc nền</label>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <Select
                  id="music"
                  value={music}
                  onChange={(next) => {
                    audioRef.current?.pause();
                    setPlayingTrack(false);
                    setMusic(next);
                  }}
                >
                  <option value="">Theo mẫu</option>
                  {tracks.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  <option value="off">Không dùng nhạc</option>
                </Select>
              </div>
              {music && music !== "off" && (
                <>
                  <audio
                    ref={audioRef}
                    src={`/assets/music/${encodeURIComponent(music)}.mp3`}
                    preload="none"
                    onEnded={() => setPlayingTrack(false)}
                  />
                  <button
                    type="button"
                    onClick={toggleMusicPreview}
                    className={`${ghost} !min-h-[48px] shrink-0 !px-4 text-[13px]`}
                  >
                    {playingTrack ? "❚❚ Dừng" : "▶ Nghe thử"}
                  </button>
                </>
              )}
            </div>
            {music && music !== "off" && (
              <div className="mt-2.5 flex items-center gap-3 text-[13px] text-ink-muted">
                <label htmlFor="music-start" className="shrink-0">Bắt đầu điệp khúc (giây):</label>
                <input
                  id="music-start"
                  type="range"
                  min={0}
                  max={120}
                  step={5}
                  value={musicStart}
                  onChange={(e) => setMusicStart(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
                <span className="w-10 text-right font-mono text-accent">{musicStart}s</span>
              </div>
            )}
          </div>
          <div className="sm:col-span-2">
            {(theme === "thu-tay" || news) && (
              <div className="mb-5">
                <label htmlFor="letter" className={label}>{news ? "Lời báo tin trước tên hai bạn" : "Nội dung Thư Tay"}</label>
                <textarea id="letter" rows={5} maxLength={800} value={letter} onChange={e => setLetter(e.target.value)}
                  placeholder="Viết điều hai bạn muốn nhắn gửi…" className={`${field} py-3`} />
                <p className="text-sm">Lời chào và chữ ký sẽ tự điền. Mọi khách nhận thiệp đều đọc được nội dung này.</p>
              </div>
            )}
            {!news && <>
            <label htmlFor="rsvp-lead" className={label}>Lời mời xác nhận tham dự</label>
            <textarea id="rsvp-lead" rows={2} maxLength={200} value={rsvpLead} onChange={(e) => setRsvpLead(e.target.value)} placeholder="Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi." className={`${field} py-3`} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {RSVP_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRsvpLead(preset)}
                  className="cursor-pointer rounded-[6px] border border-line bg-elevated/60 px-2.5 py-1 text-left text-[13px] text-ink-muted transition-colors hover:border-accent/50 hover:text-ink"
                >
                  Gợi ý {idx + 1}
                </button>
              ))}
            </div>
            </>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="thanks" className={label}>Lời cảm ơn cuối thiệp (viết trọn câu)</label>
            <textarea id="thanks" rows={2} maxLength={200} value={thanks} onChange={(e) => setThanks(e.target.value)} placeholder="Cảm ơn quý khách đã dành thời gian chung vui cùng gia đình chúng tôi." className={`${field} py-3`} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {THANKS_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setThanks(preset)}
                  className="cursor-pointer rounded-[6px] border border-line bg-elevated/60 px-2.5 py-1 text-left text-[13px] text-ink-muted transition-colors hover:border-accent/50 hover:text-ink"
                >
                  Gợi ý {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
        </details>
      </section>

      <section className={card} aria-labelledby="h-dc">
        <SectionHeader step="06" id="h-dc" title="Địa chỉ thiệp và hiển thị" />
        <label htmlFor="slug" className={label}>Khách mở thiệp bằng đường dẫn này</label>
        <div className={`${fieldGroup} overflow-hidden`}>
          <span className="flex min-h-[48px] items-center border-r border-line bg-subtle/60 px-3.5 font-mono text-[14px] text-ink-muted">
            /t/
          </span>
          <input
            id="slug"
            required
            minLength={3}
            maxLength={64}
            pattern="[a-z0-9]([a-z0-9\-]*[a-z0-9])?"
            value={address}
            readOnly={!!editing}
            onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }}
            placeholder="nhat-minh-thanh-truc"
            className={`min-h-[46px] min-w-0 flex-1 bg-transparent px-3 font-mono text-[15px] text-ink placeholder:text-ink-soft focus:outline-none ${editing ? "opacity-65" : ""}`}
          />
          <span className="flex min-h-[48px] items-center border-l border-line bg-subtle/60 px-3.5 font-mono text-[14px] text-ink-muted">
            /
          </span>
        </div>
        <p className="mt-2 text-[13px] text-ink-muted">
          {editing ? "Địa chỉ không đổi được sau khi tạo, vì khách đã nhận liên kết." : "Chữ không dấu, số và dấu gạch ngang, từ 3 ký tự."}
        </p>

        <Toggle className="mt-6" title="Công khai thiệp để khách mở được" note="Bỏ chọn thì chỉ bạn xem được và thiệp chưa nhận hồi âm." checked={published} onChange={setPublished} />
        <Toggle className="mt-3" title="Hoa rơi và hiệu ứng chạm" note="Cánh hoa, tia sáng rơi và bay theo tay khách. Khi bật, khách vẫn tự tắt được bằng nút ✦ trên thiệp." checked={effects} onChange={setEffects} />
        {effects && fxPresets.length > 0 && (
          <div className="mt-3 rounded-[6px] border border-line bg-elevated/60 p-3.5">
            <p className="text-[14px] font-medium text-ink">Kiểu hiệu ứng Animation</p>
            <p className="mt-0.5 text-[13px] text-ink-muted">Chọn không khí rơi, hiệu ứng chạm và nhịp xuất hiện khi khách lướt thiệp.</p>
            <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Kiểu hiệu ứng Animation">
              {fxPresets.map(([fid, flabel]) => {
                const fActive = fxPreset === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    aria-pressed={fActive}
                    onClick={() => setFxPreset(fid)}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${
                      fActive
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"
                    }`}
                  >
                    {flabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {effects && revealStyles.length > 0 && (
          <div className="mt-3 rounded-[6px] border border-line bg-elevated/60 p-3.5">
            <p className="text-[14px] font-medium text-ink">Kiểu xuất hiện của từng khối</p>
            <p className="mt-0.5 text-[13px] text-ink-muted">Cách lời mời, ảnh và biểu mẫu hiện ra khi khách lướt tới. Bản đứng yên vẫn hiện ngay.</p>
            <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Kiểu xuất hiện">
              {revealStyles.map(([rid, rlabel]) => {
                const rActive = revealStyle === rid;
                return (
                  <button
                    key={rid}
                    type="button"
                    aria-pressed={rActive}
                    onClick={() => setRevealStyle(rid)}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border px-3.5 text-[13px] font-medium transition-colors ${
                      rActive
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-line-strong bg-elevated/60 text-ink-muted hover:border-accent/50 hover:text-ink"
                    }`}
                  >
                    {rlabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <Toggle className="mt-3" title={news ? "Nhận lời chúc từ khách" : "Nhận hồi âm và lời chúc từ khách"} note={news ? "Tắt khi muốn đóng sổ lời chúc." : "Tắt khi đã chốt số bàn tiệc: khách vẫn xem được thiệp, đường đi và mã mừng cưới."} checked={accepting} onChange={setAccepting} />
      </section>

      {error && (
        <p role="alert" className="rounded-[6px] border border-danger-border bg-danger-soft px-4 py-3 text-[15px] text-danger">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 z-30 -mx-5 flex flex-wrap items-center gap-2.5 border-t border-line bg-elevated/95 px-5 py-3 shadow-lg backdrop-blur-md sm:-mx-8 sm:px-8 xl:static xl:mx-0 xl:border-t-0 xl:bg-transparent xl:px-0 xl:py-0 xl:pt-2 xl:shadow-none xl:backdrop-blur-none">
        <button type="submit" disabled={saving} className={`${primary} flex-1 xl:flex-none`}>
          {saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo thiệp"}
        </button>
        <button type="button" onClick={() => setPreviewOpen(true)} className={`${ghost} flex-1 xl:hidden`}>
          Xem trước thiệp
        </button>
        <Link href="/quan-ly/" className={`${ghost} hidden sm:inline-flex`}>Quay lại</Link>
      </div>
      </form>

      {current && (
        <aside className="hidden xl:sticky xl:top-24 xl:block" aria-label="Xem trước thiệp">
          <LivePreview
            payload={previewPayload}
            themeName={current.name}
            poster={current.poster}
            hasAnnounce={Boolean(current.hasAnnounce)}
          />
        </aside>
      )}

      {previewOpen && current && (
        <dialog
          ref={previewDialogRef}
          onClose={() => setPreviewOpen(false)}
          aria-label="Xem trước thiệp"
          className="m-auto max-h-[94vh] w-[min(96vw,420px)] overflow-y-auto rounded-[6px] border border-line-strong bg-elevated p-4 text-ink backdrop:bg-black/75"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[14px] font-medium text-accent">Xem trước thiệp</span>
            <button
              type="button"
              onClick={() => previewDialogRef.current?.close()}
              className="inline-flex min-h-[36px] cursor-pointer items-center rounded-[6px] border border-line-strong px-3.5 text-[13px] text-ink"
            >
              Đóng
            </button>
          </div>
          <LivePreview
            payload={previewPayload}
            themeName={current.name}
            poster={current.poster}
            hasAnnounce={Boolean(current.hasAnnounce)}
            autoStart
          />
        </dialog>
      )}
    </div>
  );
}
