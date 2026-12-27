"use client";

import { openLocalDraft, withDraftLock } from "./local-draft";
import { openEditDraft, clearLocalHistory, readLocalHistory, saveLocalHistory } from "./edit-draft";
import { importantChanges, type ReleaseFields } from "./release-confirm";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { initialLetter } from "@sayhello/engine/monogram";
import { readMilestones } from "@sayhello/engine/milestones";
import { eventLunarText, lunarText } from "@sayhello/engine/lunar";
import { HANDOFF_STORAGE_KEY } from "@/components/showcase/gallery";
import {
  cloneSnapshot,
  didStructuralChange,
  popHistory,
  pushHistory,
  snapshotsEqual,
  switchDesign, resetDesignPart, type DesignPart, readPlacements,
  type PhotoPlacement, type SavedDesigns,
  type InviteDraftSnapshot,
  duplicateDraftEvent, MAX_DRAFT_EVENTS,
} from "./draft-history";
import type { LivePreviewPayload } from "./live-preview";
import { wishStyle } from "@sayhello/engine/wish-motion";
import { draftMusic, removeMusic } from "./draft-music";
import { uploadId, musicOptions as readMusicOptions } from "@sayhello/engine/music";
import type { MusicOptions } from "./types";
import { videoSource } from "@sayhello/engine/video";
import { cancelImport, finishImport } from "./photos/draft-import";
import { clearDraftPhotos, flushDraftPhotosToServer, prepareDraftPhotos, deleteDraftPhoto } from "./photos/draft-photos";
import { blankVows, hasEditorialFields, type VowsCopy } from "./sections/vows-fields";
import { inlineLimits, type InlineFieldKey } from "./studio-types";
import {
  blankEvent, blankFamilies, choiceForDraft, SIDES, slugOf, WHO,
  type AccountForm, type EventForm, type Family, type Stored, type ThemeChoice,
} from "./types";

const MAX_UNDO_HISTORY = 40;
const BURST_COALESCE_MS = 700;

type HistoryMode =
  | { kind: "none" }
  | { kind: "discrete" }
  | { kind: "burst"; key: string };

const defaultThemeId = (themes: ThemeChoice[]) =>
  themes.find((t) => !t.archived && t.id !== "tin-hy" && t.tier === "basic" && !hasEditorialFields(t.id))?.id ||
  themes.find((t) => t.tier === "basic" && !hasEditorialFields(t.id))?.id ||
  themes.find((t) => !hasEditorialFields(t.id))?.id ||
  themes[0]?.id ||
  "";

function buildInitialSnapshot(themeId: string): InviteDraftSnapshot {
  return {
    theme: themeId,
    palette: "",
    groom: "",
    bride: "",
    groomFull: "",
    brideFull: "",
    order: "groom-first",
    families: blankFamilies(),
    voice: "",
    video: "", videoPoster: "hero",
    music: "",
    musicStart: 0,
    effects: true,
    fxPreset: "auto",
    revealStyle: "auto",
    vows: blankVows,
    chapters: {},
    letter: "",
    rsvpLead: "",
    thanks: "",
    city: "",
    events: [blankEvent()],
    main: 0,
    accounts: WHO.map(() => ({ bankCode: "", number: "", name: "" })),
    slug: "",
    slugTouched: false,
  };
}

function storedSnapshot(item:Pick<Stored, 'theme'|'palette'|'content'>, clone=false) {
  const next = buildInitialSnapshot(item.theme);
  next.palette = item.palette;
  next.sectionLayout = item.content.sectionLayout;
  next.groom = item.content.groom?.short || "";
  next.bride = item.content.bride?.short || "";
  const fullOf = (p?: { short?: string; full?: string }) => (p?.full && p.full !== p.short ? p.full : "");
  next.groomFull = fullOf(item.content.groom);
  next.brideFull = fullOf(item.content.bride);
  next.groomInitial = initialLetter(item.content.groomInitial);
  next.brideInitial = initialLetter(item.content.brideInitial);
  next.order = item.content.order || "groom-first";
  next.families = SIDES.map((side) => {
    const f = item.content.families?.find((x) => x.side === side);
    return { representative: f?.representative || "", rank: f?.rank || "", father: f?.father || "", mother: f?.mother || "", address: f?.address || "" };
  });
  next.wording = item.content.wording;
  next.voice = item.content.voice || "";
  next.video = item.content.video || "";
  next.videoPoster = item.content.videoPoster || "hero";
  next.music = clone && uploadId(item.content.music) ? "off" : item.content.music || "";
  next.musicStart = Number(item.content.musicStart || 0);
  if (item.content.musicOptions) next.musicOptions = readMusicOptions(item.content.musicOptions, next.musicStart);
  next.shareTextOnly = item.content.shareTextOnly === true;
  next.effects = item.content.effects !== false;
  next.fxPreset = item.content.fxPreset || "auto";
  next.revealStyle = item.content.revealStyle || "auto";
  next.vows = item.content.vows || blankVows;
  next.chapters = item.content.chapters || {};
  next.letter = item.content.texts?.letter || "";
  next.rsvpLead = item.content.texts?.rsvpLead || "";
  next.thanks = item.content.texts?.thanks || "";
  next.city = item.content.city || "";
  const list = item.content.events || [];
  next.events = list.length
    ? list.map((e) => ({
        milestones: readMilestones("milestones" in e ? e.milestones : []),
        mapLink: "mapLink" in e && typeof e.mapLink === "string" ? e.mapLink : "",
        mapFor: [e.venue, e.address].join("\n"),
        countdown: "countdown" in e && e.countdown === true,
        region: e.region,
        familyRole: e.familyRole,
        title: e.title,
        date: e.date.slice(0, 16),
        venue: e.venue,
        arrival: e.arrival || "",
        address: e.address || "",
        lunar: e.lunar || "",
      }))
    : [blankEvent()];
  next.main = Math.max(0, list.findIndex((e) => e.main));
  next.accounts = WHO.map((who, index) => {
    const a = item.content.accounts?.find((x) => x.who === who || (index === 0 && x.who === "Tài khoản chung"));
    return { shared: a?.who === "Tài khoản chung", bankCode: a?.bankCode || "", number: a?.number || "", name: a?.name || "" };
  });

  return next;
}

export function useInviteDraft(catalog: ThemeChoice[]) {
  const editDraft = useRef<ReturnType<typeof openEditDraft> | null>(null);
  const [baseline,setBaseline] = useState<(ReleaseFields & {revision?:string}) | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [unavailableTheme, setUnavailableTheme] = useState("");
  const initialThemeId = useMemo(() => defaultThemeId(catalog.filter((t) => !t.archived)), [catalog]);
  const [pendingPhotos,setPendingPhotos] = useState(false);
  const [photoRevision, setPhotoRevision] = useState(0);
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState(initialThemeId);
  // Chỉ giữ mẫu đã ẩn khi đang xem thiết kế gốc, kể cả lúc hoàn tác.
  const themes = useMemo(() => catalog.filter(t => !t.archived || t.id === theme), [catalog, theme]);
  const [hasPresetTheme, setHasPresetTheme] = useState(false);
  const [guest, setGuest] = useState("");
  const flushPhotos = useRef<null | (() => Promise<void>)>(null);
  const [palette, setPaletteState] = useState("");
  const [sectionLayout, applyLayout] = useState<string[]>();
  const [placements, setPlacementsState] = useState<PhotoPlacement[]>();
  const [savedDesigns, setSavedDesigns] = useState<SavedDesigns>();
  const [groom, setGroomState] = useState("");
  const [bride, setBrideState] = useState("");
  const [groomFull, setGroomFullState] = useState("");
  const [brideFull, setBrideFullState] = useState("");
  const [groomInitial, setGroomInitial] = useState("");
  const [brideInitial, setBrideInitial] = useState("");
  const [order, setOrderState] = useState("groom-first");
  const [families, setFamiliesState] = useState(blankFamilies);
  const [hasFamilies, setHasFamilies] = useState(false);
  const [wording, applyWording] = useState<InviteDraftSnapshot["wording"]>();
  const [voice, setVoiceState] = useState("");
  const [video, setVideoState] = useState("");
  const [videoPoster, setPosterState] = useState("hero");
  const [music, setMusicState] = useState("");
  const [musicOptions, setOptionsState] = useState<MusicOptions>();
  const [musicStart, setMusicStartState] = useState(0);
  const [shareTextOnly, setShareTextOnlyState] = useState(false);
  const [effects, setEffectsState] = useState(true);
  const [fxPreset, setFxPresetState] = useState("auto");
  const [revealStyle, setRevealStyleState] = useState("auto");
  const [vows, setVowsState] = useState<VowsCopy>(blankVows);
  const [chapters, setChaptersState] = useState<Record<string, string>>({});
  const [letter, setLetterState] = useState("");
  const [rsvpLead, setRsvpLeadState] = useState("");
  const [thanks, setThanksState] = useState("");
  const [city, setCityState] = useState("");
  const [removedEvent, setRemovedEvent] = useState<{ index: number; title: string } | null>(null);
  const [events, setEventsState] = useState<EventForm[]>([blankEvent()]);
  const [main, setMainState] = useState(0);
  const [accounts, setAccountsState] = useState<AccountForm[]>(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
  const [slug, setSlugState] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [pendingSlug, setPendingSlug] = useState("");
  const [saveProgress, setSaveProgress] = useState("");
  const [published, setPublished] = useState(true);
  const [guestbook, setGuestbook] = useState(false);
  const [wishChoices, setWishChoices] = useState<Record<string,string>>({});
  const wishKey = theme + "/" + palette;
  const wishMotion = wishStyle(theme,palette,wishChoices[wishKey]);
  const setWishMotion = (value:string) => setWishChoices(prev=>({...prev,[wishKey]:value}));
  const [accepting, setAccepting] = useState(true);
  const [error, setError] = useState("");
  const [needsAuthToSave, setNeedsAuthToSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clonedFrom, setClonedFrom] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [localSave, setLocalSave] = useState<"idle" | "saving" | "saved" | "failed" | "tab">("idle");
  const flushPending = useRef<() => void>(() => {});
  const deviceDraft = useRef<ReturnType<typeof openLocalDraft> | null>(null);
  const resolveDraft = useRef<(replace: boolean) => void>(() => {});
  const hasWrittenDraft = useRef(false);
  useEffect(() => () => flushPending.current(), []);
  const stopLocalSave = useRef<() => void>(() => {});
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const snapshotRef = useRef<InviteDraftSnapshot>(buildInitialSnapshot(initialThemeId));
  const historyRef = useRef<InviteDraftSnapshot[]>([]);
  const futureRef = useRef<InviteDraftSnapshot[]>([]);
  const burstTimerRef = useRef<number | null>(null);
  const burstKeyRef = useRef<string | null>(null);

  const clearBurst = useCallback(() => {
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    burstKeyRef.current = null;
  }, []);

  useEffect(() => () => clearBurst(), [clearBurst]);

  const applySnapshotToState = useCallback((next: InviteDraftSnapshot) => {
    setThemeState(next.theme);
    setPaletteState(next.palette);
    applyLayout(next.sectionLayout);
    setPlacementsState(next.placements);
    setSavedDesigns(next.savedDesigns);
    setGroomState(next.groom);
    setBrideState(next.bride);
    setGroomFullState(next.groomFull);
    setBrideFullState(next.brideFull);
    setGroomInitial(next.groomInitial || "");
    setBrideInitial(next.brideInitial || "");
    setOrderState(next.order);
    setFamiliesState(next.families);
    applyWording(next.wording);
    setVoiceState(next.voice);
    setVideoState(next.video ?? "");
    setPosterState(next.videoPoster ?? "hero");
    setMusicState(next.music);
    setMusicStartState(next.musicStart);
    setOptionsState(next.musicOptions);
    setShareTextOnlyState(next.shareTextOnly === true);
    setEffectsState(next.effects);
    setFxPresetState(next.fxPreset);
    setRevealStyleState(next.revealStyle);
    setVowsState(next.vows);
    setChaptersState(next.chapters);
    setLetterState(next.letter);
    setRsvpLeadState(next.rsvpLead);
    setThanksState(next.thanks);
    setCityState(next.city);
    setRemovedEvent(null);
    setEventsState(next.events);
    setMainState(next.main);
    setAccountsState(next.accounts);
    setSlugState(next.slug ?? "");
    setSlugTouched(Boolean(next.slugTouched));
  }, []);

  const commitSnapshot = useCallback(
    (
      updater: (cur: InviteDraftSnapshot) => InviteDraftSnapshot,
      mode: HistoryMode
    ) => {
      const prev = snapshotRef.current;
      const next = cloneSnapshot(updater(prev));
      if (snapshotsEqual(prev, next)) return;

      if (mode.kind === "discrete") {
        clearBurst();
        historyRef.current = pushHistory(historyRef.current, prev, MAX_UNDO_HISTORY);
        futureRef.current = [];
        setCanUndo(historyRef.current.length > 0);
        setCanRedo(false);
      } else if (mode.kind === "burst") {
        if (burstKeyRef.current !== mode.key) {
          if (burstTimerRef.current !== null) {
            window.clearTimeout(burstTimerRef.current);
            burstTimerRef.current = null;
          }
          historyRef.current = pushHistory(historyRef.current, prev, MAX_UNDO_HISTORY);
          futureRef.current = [];
          setCanUndo(historyRef.current.length > 0);
          setCanRedo(false);
          burstKeyRef.current = mode.key;
        } else if (burstTimerRef.current !== null) {
          window.clearTimeout(burstTimerRef.current);
        }
        burstTimerRef.current = window.setTimeout(() => {
          burstKeyRef.current = null;
          burstTimerRef.current = null;
        }, BURST_COALESCE_MS);
      }

      snapshotRef.current = next;
      applySnapshotToState(next);
    },
    [applySnapshotToState, clearBurst]
  );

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
          const next = storedSnapshot(item,!editTarget);
          if (editTarget) {
            setEditing(item.slug);
            setPendingPhotos(!!item.photoDraft);
            next.slug = item.slug;
            next.slugTouched = true;
          } else {
            setClonedFrom(item.slug);
            next.slug = `${item.slug}-2`.slice(0, 64);
            next.slugTouched = true;
          }
          setHasPresetTheme(true);
          const settings = {published:item.published, accepting:item.accepting!==false,
            guestbook:item.content.guestbook===true,
            wishChoices:{[item.theme+"/"+(item.palette || "")]:wishStyle(item.theme,item.palette,item.content.wishMotion)}};
          const base = {snapshot:cloneSnapshot(next),settings};
          if (editTarget) setBaseline({...base.snapshot,...settings,revision:item.studioRevision});
          const draft = editTarget && item.studioRevision ? openEditDraft(item.studioRevision,base,
            id=>catalog.some(t=>t.id===id && (!t.archived || id===item.theme))) : null;
          editDraft.current = draft;
          const current = draft?.current ?? base;
          setPublished(current.settings.published);
          setGuestbook(current.settings.guestbook);
          setWishChoices(current.settings.wishChoices);
          setAccepting(current.settings.accepting);
          setHasFamilies(current.snapshot.families.some(f=>Object.values(f).some(Boolean)));
          setDraftRestored(current!==base);
          if (draft?.failed) setLocalSave("failed");
          clearBurst();
          historyRef.current = current!==base ? [base.snapshot] : [];
          setCanUndo(current!==base);
          snapshotRef.current = cloneSnapshot(current.snapshot);
          applySnapshotToState(snapshotRef.current);
          setReady(true);
        })
        .catch((e) => { setError(e instanceof Error && e.message ? e.message : "Chưa đọc được thiệp"); setReady(true); });
      return;
    }

    let handoff: { mau?: string; palette?: string; chu?: string; dau?: string; ngay?: string; guest?: string } | null = null;
    const queryGuest = params.get("guest") || params.get("k") || "";
    const fromQuery = Boolean(params.get("mau") || params.get("mau-sac") || params.get("chu") || params.get("dau") || params.get("ngay") || queryGuest);
    if (fromQuery) {
      handoff = {
        mau: params.get("mau") || "",
        palette: params.get("mau-sac") || "",
        chu: params.get("chu") || "",
        dau: params.get("dau") || "",
        ngay: params.get("ngay") || "",
        guest: queryGuest,
      };
    } else {
      try { const saved = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY); if (saved) handoff = JSON.parse(saved); } catch { /* ignore */ }
    }

    const next = buildInitialSnapshot(initialThemeId);
    let restored = false;
    let historyId: unknown;

    try {
      deviceDraft.current = openLocalDraft();
      const rawDraft = deviceDraft.current.initial;
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && typeof d === "object") {
          const choice = choiceForDraft(catalog, d.theme);
          if (choice) {
            next.theme = choice.id;
            // eslint-disable-next-line react-hooks/set-state-in-effect -- restore browser draft after hydration
            setHasPresetTheme(true);
            if (choice.topics.some((v) => v.id === d.palette)) next.palette = d.palette;
            next.sectionLayout = Array.isArray(d.sectionLayout) ? d.sectionLayout : undefined;
            next.placements = readPlacements(d.placements);
            next.savedDesigns = {};
            for (const other of catalog) {
              const design = d.savedDesigns?.[other.id];
              if (other.id === choice.id || !design || typeof design !== "object") continue;
              next.savedDesigns[other.id] = {
                palette: other.topics.some(t => t.id === design.palette) ? design.palette : "",
                effects: design.effects !== false,
                fxPreset: typeof design.fxPreset === "string" ? design.fxPreset : "auto",
                revealStyle: typeof design.revealStyle === "string" ? design.revealStyle : "auto",
                sectionLayout: Array.isArray(design.sectionLayout) ? design.sectionLayout : undefined,
                placements: readPlacements(design.placements),
              };
            }
          }
          if (typeof d.groom === "string") next.groom = d.groom;
          if (typeof d.bride === "string") next.bride = d.bride;
          if (typeof d.groomFull === "string") next.groomFull = d.groomFull;
          if (typeof d.brideFull === "string") next.brideFull = d.brideFull;
          next.groomInitial = initialLetter(d.groomInitial);
          next.brideInitial = initialLetter(d.brideInitial);
          if (typeof d.order === "string") next.order = d.order;
          if (Array.isArray(d.families) && d.families.length === 2) next.families = d.families;
          if (typeof d.wording?.host === "string" && typeof d.wording.region === "string") next.wording = d.wording;
          if (typeof d.voice === "string") next.voice = d.voice;
          if (typeof d.video === "string") next.video = d.video.slice(0,600);
          if (d.videoPoster === "thanks" || d.videoPoster === "none") next.videoPoster = d.videoPoster;
          if (typeof d.music === "string") next.music = d.music;
          if (typeof d.musicStart === "number") next.musicStart = Math.max(0, Math.min(300, Math.floor(d.musicStart)));
          if (d.musicOptions) next.musicOptions = readMusicOptions(d.musicOptions, next.musicStart);
          next.shareTextOnly = d.shareTextOnly === true;
          if (typeof d.effects === "boolean") next.effects = d.effects;
          if (typeof d.fxPreset === "string") next.fxPreset = d.fxPreset;
          if (typeof d.revealStyle === "string") next.revealStyle = d.revealStyle;
          if (Array.isArray(d.vows?.story) && Array.isArray(d.vows?.dressColors)) next.vows = d.vows;
          if (d.chapters && typeof d.chapters === "object") next.chapters = d.chapters;
          if (typeof d.letter === "string") next.letter = d.letter;
          if (typeof d.rsvpLead === "string") next.rsvpLead = d.rsvpLead;
          if (typeof d.thanks === "string") next.thanks = d.thanks;
          if (typeof d.city === "string") next.city = d.city;
          if (Array.isArray(d.events) && d.events.length >= 1) next.events = d.events;
          if (typeof d.main === "number") next.main = d.main;
          if (Array.isArray(d.accounts) && d.accounts.length === 2) next.accounts = d.accounts;
          if (typeof d.guest === "string") setGuest(d.guest);
          if (typeof d.pendingSlug === "string" && /^[a-z0-9-]{3,64}$/.test(d.pendingSlug)) setPendingSlug(d.pendingSlug);
          if (typeof d.published === "boolean") setPublished(d.published);
          setGuestbook(d.guestbook === true);
          if (d.wishChoices && typeof d.wishChoices === "object") setWishChoices(d.wishChoices);
          if (typeof d.accepting === "boolean") setAccepting(d.accepting);
          if (typeof d.slug === "string" && d.slugTouched) {
            next.slug = d.slug;
            next.slugTouched = true;
          }
          restored = true;
          historyId = d.historyId;
          setDraftRestored(true);
        }
      }
    } catch { /* ignore */ }

    // A gallery selection changes the design, not the couple's existing events.
    if (!Number.isInteger(next.main) || !next.events[next.main]) next.main = 0;
    // Treat applying a gallery selection to an existing draft as one undoable edit.
    const beforeSelection = restored && handoff ? cloneSnapshot(next) : null;
    const matched = typeof handoff?.mau === "string" && handoff.mau ? choiceForDraft(catalog, handoff.mau) : undefined;
    if (matched?.archived) {
      setUnavailableTheme(matched.name);
    } else if (handoff) {
      if (matched) {
        Object.assign(next, switchDesign(next, matched.id));
        setHasPresetTheme(true);
        if (params.has("mau-sac") && handoff.palette === "") next.palette = "";
        if (handoff.palette && matched.topics.some((v) => v.id === handoff.palette)) next.palette = handoff.palette;
      }
      if (typeof handoff.chu === "string" && handoff.chu.trim()) next.groom = handoff.chu.trim().slice(0, 30);
      if (typeof handoff.dau === "string" && handoff.dau.trim()) next.bride = handoff.dau.trim().slice(0, 30);
      if (typeof handoff.guest === "string" && handoff.guest.trim()) setGuest(handoff.guest.trim().slice(0, 40));
      const day = handoff.ngay;
      if (typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)
        && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day)) {
        const event = next.events[next.main];
        if (event.date?.slice(0, 10) !== day) {
          const date = day + (event.date?.slice(10) || "T11:00");
          next.events[next.main] = { ...event, title: event.title || "Lễ thành hôn", date, lunar: lunarText(date) };
        }
      }
    }

    clearBurst();
    snapshotRef.current = cloneSnapshot(next);
    const steps = readLocalHistory(handoff ? undefined : historyId, snapshotRef.current,
      id => catalog.some(theme => theme.id === id));
    historyRef.current = beforeSelection && !snapshotsEqual(beforeSelection, snapshotRef.current)
      ? [beforeSelection] : steps.back;
    futureRef.current = steps.forward;
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
    applySnapshotToState(snapshotRef.current);
    setReady(true);
  }, [catalog, initialThemeId, applySnapshotToState, clearBurst]);

  const localDraft = useMemo(() => ({ pendingSlug, published, guestbook, wishChoices, accepting, shareTextOnly, slug, slugTouched, savedDesigns, placements, theme, palette, groom, bride, groomFull, brideFull, groomInitial, brideInitial, order, families, voice, wording, video, videoPoster, music, musicStart, musicOptions, effects, fxPreset, revealStyle, sectionLayout, letter, chapters, vows, rsvpLead, thanks, city, events, main, accounts, guest }), [pendingSlug, published, guestbook, wishChoices, accepting, shareTextOnly, slug, slugTouched, savedDesigns, placements, theme, palette, groom, bride, groomFull, brideFull, groomInitial, brideInitial, order, families, voice, wording, video, videoPoster, music, musicStart, musicOptions, effects, fxPreset, revealStyle, sectionLayout, letter, chapters, vows, rsvpLead, thanks, city, events, main, accounts, guest]);

  useEffect(() => {
    if (!ready || clonedFrom || (editing && !editDraft.current)) return;
    const hasInput = Boolean((hasEditorialFields(theme) && (vows.paperInvite || vows.contacts || vows.stays || vows.travel || vows.tips || vows.program || vows.deadline || vows.story.length || vows.privateNote || vows.dressCode || vows.dressColors.length)) || groom.trim() || bride.trim() || city.trim() || events.some((e) => e.title || e.date || e.venue));
    if (!editing && !hasInput && !draftRestored && !hasPresetTheme && !palette && !placements?.length && !savedDesigns &&
      !hasWrittenDraft.current && !canUndo && !photoRevision) return;
    let pending = true;
    const indicator = window.setTimeout(() => setLocalSave("saving"), 0);
    function save() { persist(false); }
    function beforeLeave(event: BeforeUnloadEvent) {
      save();
      if (!pending) return;
      event.preventDefault();
      event.returnValue = true;
    }
    function saved(result: "idle" | "saved" | "tab") {
      pending = false;
      window.removeEventListener("beforeunload", beforeLeave);
      setLocalSave(result);
    }
    function persist(replace: boolean) {
      if (!pending && !replace) return;
      clearTimeout(indicator);
      try {
        if (editing && editDraft.current) {
          const {published,accepting,guestbook,wishChoices} = localDraft;
          const result = editDraft.current.save({snapshot:snapshotRef.current,
            settings:{published,accepting,guestbook,wishChoices}});
          saved(result);
          return;
        }
        const historyId = crypto.getRandomValues(new Uint32Array(4)).join("-");
        if (!deviceDraft.current) {
          const recovered = openLocalDraft();
          if (recovered.initial) throw new Error("Chưa đọc được nháp cũ");
          deviceDraft.current = recovered;
        }
        const result = deviceDraft.current.write(JSON.stringify({ ...localDraft, historyId }), replace);
        saveLocalHistory(historyId, snapshotRef.current, historyRef.current.at(-1), futureRef.current.at(-1));
        hasWrittenDraft.current = true;
        saved(result);
      } catch {
        setLocalSave("failed");
        return;
      }
      // Consume once, only after the local draft is durable. Reload must keep later edits.
      try { window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY); } catch { /* storage disabled */ }
      if (!window.location.pathname.startsWith("/tao-thiep")) return;
      const url = new URL(window.location.href);
      for (const key of ["mau", "mau-sac", "chu", "dau", "ngay", "guest", "k", "mo", "moc"]) url.searchParams.delete(key);
      if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
    }
    function onHide() {
      if (document.hidden) save();
    }
    // A queued save may outlive this edit. On pagehide the browser can freeze
    // before granting a lock, so keep the synchronous last-chance flush above.
    let active = true;
    function schedule(replace: boolean) {
      if (editing) return save();
      void withDraftLock(() => {
        if (active && pending) persist(replace);
      });
    }
    const timer = window.setTimeout(() => schedule(false), 600);
    window.addEventListener("beforeunload", beforeLeave);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    const stop = () => {
      active = false;
      window.clearTimeout(timer);
      window.clearTimeout(indicator);
      window.removeEventListener("beforeunload", beforeLeave);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
    };
    flushPending.current = save;
    resolveDraft.current = replace => {
      pending = true;
      window.addEventListener("beforeunload", beforeLeave);
      schedule(replace);
    };
    stopLocalSave.current = () => { pending = false; stop(); };
    return stop;
  }, [ready, editing, clonedFrom, localDraft, draftRestored, hasPresetTheme, theme, vows, groom, bride, city, events, palette, placements, savedDesigns, canUndo, photoRevision]);

  const selectTheme = useCallback(
    (id: string, variant?: string) => {
      setUnavailableTheme("");
      return commitSnapshot((cur) => {
        const design = switchDesign(cur, id);
        return variant === undefined ? design : { ...design, palette: variant };
      }, { kind: "discrete" });
    },
    [commitSnapshot]
  );

  const resetDesign = useCallback(
    (part?: DesignPart) => commitSnapshot((cur) => resetDesignPart(cur, part), { kind: "discrete" }),
    [commitSnapshot]
  );
  const setPlacements = useCallback(
    (items: PhotoPlacement[]) => commitSnapshot((cur) => ({ ...cur, placements: readPlacements(items) }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const replaceCanvasPhoto = useCallback((items: PhotoPlacement[], addedId: string, replacing: boolean) => {
    // The new file stays in the shared library, but must not become an extra
    // album entry in a previously saved design or an earlier undo snapshot.
    const theme = snapshotRef.current.theme;
    const hide = (list: PhotoPlacement[] = []): PhotoPlacement[] => [
      ...list, { id: addedId, role: "", focus: 50, hidden: true },
    ];
    const preserveDesigns = (saved?: SavedDesigns) => {
      if (!saved) return saved;
      const next = { ...saved };
      for (const [id, design] of Object.entries(saved)) {
        if (replacing || id === theme) next[id] = { ...design, placements: hide(design.placements) };
      }
      return next;
    };
    commitSnapshot(cur => ({
      ...cur, placements: readPlacements(items), savedDesigns: preserveDesigns(cur.savedDesigns),
    }), { kind: "discrete" });
    historyRef.current = historyRef.current.map(snapshot => ({
      ...snapshot,
      placements: replacing || snapshot.theme === theme ? hide(snapshot.placements) : snapshot.placements,
      savedDesigns: preserveDesigns(snapshot.savedDesigns),
    }));
  }, [commitSnapshot]);

  const setPalette = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, palette: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const restorePalette = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, palette: v }), { kind: "none" }),
    [commitSnapshot]
  );

  const addEvent = useCallback(
    () =>
      commitSnapshot(
        (cur) => (cur.events.length >= MAX_DRAFT_EVENTS ? cur : { ...cur, events: [...cur.events, blankEvent()] }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const duplicateEvent = useCallback(
    (index: number) => commitSnapshot((cur) => duplicateDraftEvent(cur, index), { kind: "discrete" }),
    [commitSnapshot]
  );

  const removeEvent = useCallback(
    (index: number) => {
      const { events } = snapshotRef.current;
      if (events.length <= 1 || !Number.isInteger(index) || !events[index]) return;
      commitSnapshot((cur) => {
        const nextEvents = cur.events.filter((_, j) => j !== index);
        const nextMain = cur.main === index ? 0 : cur.main > index ? cur.main - 1 : cur.main;
        return { ...cur, events: nextEvents, main: nextMain };
      }, { kind: "discrete" });
      setRemovedEvent({ index, title: events[index].title.trim() || "Buổi lễ " + (index + 1) });
    },
    [commitSnapshot]
  );

  const setCountdownEvent = useCallback(
    (index: number) => commitSnapshot((cur) => ({
      ...cur,
      events: cur.events.map((event, i) => ({ ...event, countdown: i === index })),
    }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setMainEvent = useCallback(
    (index: number) =>
      commitSnapshot(
        (cur) => (index < 0 || index >= cur.events.length ? cur : { ...cur, main: index }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const setEvents = useCallback(
    (updater: EventForm[] | ((list: EventForm[]) => EventForm[])) =>
      commitSnapshot(
        (cur) => ({ ...cur, events: typeof updater === "function" ? updater(cur.events) : updater }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const setMain = useCallback(
    (updater: number | ((m: number) => number)) =>
      commitSnapshot(
        (cur) => ({ ...cur, main: typeof updater === "function" ? updater(cur.main) : updater }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const commitInlineField = useCallback(
    (field: InlineFieldKey, value: string, mainIndex: number) => {
      commitSnapshot((cur) => {
        const idx = cur.events[mainIndex] ? mainIndex : 0;
        if (field === "groom") return { ...cur, groom: value.slice(0, inlineLimits[field]) };
        if (field === "bride") return { ...cur, bride: value.slice(0, inlineLimits[field]) };
        if (field === "eventTitle") {
          return {
            ...cur,
            events: cur.events.map((e, j) => (j === idx ? { ...e, title: value.slice(0, inlineLimits[field]) } : e)),
          };
        }
        if (field === "venue") {
          return {
            ...cur,
            events: cur.events.map((e, j) => (j === idx ? { ...e, venue: value.slice(0, inlineLimits[field]) } : e)),
          };
        }
        if (field === "address") {
          return {
            ...cur,
            events: cur.events.map((e, j) => (j === idx ? { ...e, address: value.slice(0, inlineLimits[field]) } : e)),
          };
        }
        if (field === "rsvpLead") return { ...cur, rsvpLead: value.slice(0, inlineLimits[field]) };
        if (field === "thanks") return { ...cur, thanks: value.slice(0, inlineLimits[field]) };
        if (field === "letter") return { ...cur, letter: value.slice(0, inlineLimits[field]) };
        return cur;
      }, { kind: "discrete" });
    },
    [commitSnapshot]
  );

  const setVoice = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, voice: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const themeChoice = themes.find(t => t.id === theme);
  const defaultMusic = themeChoice?.topics.find(t => t.id === palette)?.music ?? themeChoice?.defaultMusic ?? "";
  const setVideo = useCallback((url: string, poster: string) => {
    commitSnapshot(cur => ({ ...cur, video: url, videoPoster: poster }), { kind: "burst", key: "video" });
  }, [commitSnapshot]);
  // Keep previous files for undo until this editing session is saved or cleared.
  const localAudioIds = useRef(new Set<string>());
  useEffect(() => {
    const id = uploadId(music);
    if (id) localAudioIds.current.add(id);
  }, [music]);
  const releaseAudio = useCallback(() => {
    localAudioIds.current.forEach(removeMusic);
    localAudioIds.current.clear();
  }, []);
  const setMusic = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, music: v, musicStart: 0, musicOptions: undefined }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setMusicOptions = useCallback(
    (value: MusicOptions) => commitSnapshot(cur => ({ ...cur, music: cur.music || defaultMusic, musicOptions: readMusicOptions(value, cur.musicStart) }), { kind: "burst", key: "musicOptions" }),
    [commitSnapshot, defaultMusic]
  );

  const setMusicStart = useCallback(
    (v: number) => commitSnapshot((cur) => ({ ...cur, music: cur.music || defaultMusic, musicStart: v, musicOptions: readMusicOptions(cur.musicOptions, v) }), { kind: "burst", key: "musicStart" }),
    [commitSnapshot, defaultMusic]
  );

  const setShareTextOnly = useCallback(
    (value:boolean) => commitSnapshot(cur=>({...cur,shareTextOnly:value}),{kind:"discrete"}),
    [commitSnapshot]
  );

  const setEffects = useCallback(
    (v: boolean) => commitSnapshot((cur) => ({ ...cur, effects: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setFxPreset = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, fxPreset: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setRevealStyle = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, revealStyle: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setOrder = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, order: v }), { kind: "discrete" }),
    [commitSnapshot]
  );

  const setGroom = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, groom: v }), { kind: "burst", key: "groom" }),
    [commitSnapshot]
  );

  const setBride = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, bride: v }), { kind: "burst", key: "bride" }),
    [commitSnapshot]
  );

  const setGroomFull = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, groomFull: v }), { kind: "burst", key: "groomFull" }),
    [commitSnapshot]
  );

  const setBrideFull = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, brideFull: v }), { kind: "burst", key: "brideFull" }),
    [commitSnapshot]
  );

  const setCity = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, city: v }), { kind: "burst", key: "city" }),
    [commitSnapshot]
  );

  const setLetter = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, letter: v }), { kind: "burst", key: "letter" }),
    [commitSnapshot]
  );

  const setRsvpLead = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, rsvpLead: v }), { kind: "burst", key: "rsvpLead" }),
    [commitSnapshot]
  );

  const setThanks = useCallback(
    (v: string) => commitSnapshot((cur) => ({ ...cur, thanks: v }), { kind: "burst", key: "thanks" }),
    [commitSnapshot]
  );

  const setVows = useCallback(
    (v: VowsCopy) => commitSnapshot((cur) => ({ ...cur, vows: v }), { kind: "burst", key: "vows" }),
    [commitSnapshot]
  );

  const setChapters = useCallback(
    (updater: Record<string, string> | ((c: Record<string, string>) => Record<string, string>)) =>
      commitSnapshot(
        (cur) => ({ ...cur, chapters: typeof updater === "function" ? updater(cur.chapters) : updater }),
        { kind: "burst", key: "chapters" }
      ),
    [commitSnapshot]
  );

  const patchEvent = useCallback(
    (i: number, patch: Partial<EventForm>) => {
      const key = `event:${i}:${Object.keys(patch).sort().join(",")}`;
      commitSnapshot(
        (cur) => ({ ...cur, events: cur.events.map((e, j) => (j === i ? { ...e, ...patch } : e)) }),
        { kind: "burst", key }
      );
    },
    [commitSnapshot]
  );

  const patchDate = useCallback(
    (i: number, date: string) =>
      commitSnapshot(
        (cur) => ({
          ...cur,
          events: cur.events.map((e, j) =>
            j === i
              ? { ...e, date, lunar: eventLunarText(e, date) }
              : e
          ),
        }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const patchFamily = useCallback(
    (i: number, patch: Partial<Family>) => {
      const key = `family:${i}:${Object.keys(patch).sort().join(",")}`;
      commitSnapshot(
        (cur) => ({ ...cur, families: cur.families.map((f, j) => (j === i ? { ...f, ...patch } : f)) }),
        { kind: "burst", key }
      );
    },
    [commitSnapshot]
  );

  const patchAccount = useCallback(
    (i: number, patch: Partial<AccountForm>) => {
      const keys = Object.keys(patch).sort();
      const isBankOnly = keys.includes("bankCode") || keys.includes("shared");
      const mode: HistoryMode = isBankOnly
        ? { kind: "discrete" }
        : { kind: "burst", key: `account:${i}:${keys.join(",")}` };
      commitSnapshot(
        (cur) => ({ ...cur, accounts: cur.accounts.map((a, j) => (j === i ? { ...a, ...patch } : a)) }),
        mode
      );
    },
    [commitSnapshot]
  );

  const setSlug = useCallback(
    (v: string) =>
      commitSnapshot(
        (cur) => ({ ...cur, slug: v, slugTouched: true }),
        { kind: "burst", key: "slug" }
      ),
    [commitSnapshot]
  );

  const clearDraft = useCallback(async () => {
    if (!await withDraftLock(() => deviceDraft.current?.clear())) return;
    stopLocalSave.current();
    setLocalSave("idle");
    releaseAudio();
    void cancelImport().then(clearDraftPhotos);
    try {
      clearLocalHistory();
      window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY);
    } catch { /* ignore */ }
    const blank = buildInitialSnapshot(initialThemeId);
    commitSnapshot(() => blank, { kind: "discrete" });
    setGuestbook(false);
    setWishChoices({});
    setPendingSlug("");
    setUnavailableTheme("");
    setHasPresetTheme(false);
    setGuest("");
    setDraftRestored(false);
    setNeedsAuthToSave(false);
    setError("");
  }, [commitSnapshot, initialThemeId, releaseAudio]);

  const undo = useCallback((): { applied: boolean; structuralChanged: boolean } => {
    clearBurst();
    const { prev, rest } = popHistory(historyRef.current);
    if (!prev) return { applied: false, structuralChanged: false };
    const current = snapshotRef.current;
    historyRef.current = rest;
    futureRef.current = pushHistory(futureRef.current, current, MAX_UNDO_HISTORY);
    setCanUndo(rest.length > 0);
    setCanRedo(futureRef.current.length > 0);
    snapshotRef.current = prev;
    applySnapshotToState(prev);
    return {
      applied: true,
      structuralChanged: didStructuralChange(current, prev),
    };
  }, [applySnapshotToState, clearBurst]);

  const redo = useCallback((): { applied: boolean; structuralChanged: boolean } => {
    clearBurst();
    const { prev: next, rest } = popHistory(futureRef.current);
    if (!next) return { applied: false, structuralChanged: false };
    const current = snapshotRef.current;
    futureRef.current = rest;
    historyRef.current = pushHistory(historyRef.current, current, MAX_UNDO_HISTORY);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(rest.length > 0);
    snapshotRef.current = next;
    applySnapshotToState(next);
    return {
      applied: true,
      structuralChanged: didStructuralChange(current, next),
    };
  }, [applySnapshotToState, clearBurst]);

  const commitCouple = useCallback(
    (nextGroom: string, nextBride: string) =>
      commitSnapshot(
        (cur) => ({ ...cur, groom: nextGroom.slice(0, 30), bride: nextBride.slice(0, 30) }),
        { kind: "discrete" }
      ),
    [commitSnapshot]
  );

  const giftAccounts = useMemo(() => {
    const shared = accounts[0]?.shared === true;
    return accounts.slice(0,shared ? 1 : 2).map(({bankCode,number,name},i) => ({
      bankCode,number,name,who:shared ? "Tài khoản chung" : WHO[i],
    }));
  },[accounts]);

  const previewPayload = useMemo<LivePreviewPayload>(() => ({
    photoSlug: editing || undefined, photoRevision, defaultMusic, guest: guest || undefined, guestbook, wishMotion, accepting,
    theme, palette, groom, bride, groomFull, brideFull, groomInitial, brideInitial, order, city, voice, wording, video: videoSource(video) ? video : "", videoPoster, music, musicStart, musicOptions, effects, fxPreset, revealStyle, sectionLayout, letter, chapters, vows, rsvpLead, thanks, main, events,
    families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
    accounts: giftAccounts,
  }), [editing, defaultMusic, photoRevision, guest, guestbook, wishMotion, accepting, theme, palette, groom, bride, groomFull, brideFull, groomInitial, brideInitial, order, city, voice, wording, video, videoPoster, music, musicStart, musicOptions, effects, fxPreset, revealStyle, sectionLayout, letter, chapters, vows, rsvpLead, thanks, main, events, families, giftAccounts]);

  const address = pendingSlug || (slugTouched ? slug : slugOf(groom, bride));

  function restoreRelease(item:Pick<Stored,"theme"|"palette"|"content">) {
    if (!editing || saving) return;
    const previous = storedSnapshot(item);
    commitSnapshot(current => {
      const design = switchDesign(current, previous.theme);
      return {
        ...previous, slug: current.slug, slugTouched: current.slugTouched,
        shareTextOnly: current.shareTextOnly, accounts: current.accounts,
        music: current.music, musicStart: current.musicStart, musicOptions: current.musicOptions,
        savedDesigns: design.savedDesigns, placements: design.placements,
      };
    }, { kind: "discrete" });
    setHasFamilies(!!item.content.families?.length);
  }

  const changes = importantChanges(baseline,{shareTextOnly,groom,bride,groomFull,brideFull,theme,main,events,accounts,published,accepting,guestbook});

  async function submit() {
    if (saving) return;
    if (editing) flushPending.current();
    setSaving(true);
    setError("");
    setNeedsAuthToSave(false);
    setSaveProgress("Đang kiểm tra thiệp…");
    try {
      const conflict = "Tab khác đã sửa nháp. Đóng bảng này và chọn bản muốn giữ trước khi gửi.";
      if (!editing && !clonedFrom && !deviceDraft.current?.current()) {
        resolveDraft.current(false);
        throw new Error(conflict);
      }
      if (themeChoice?.archived && !editing && !pendingSlug) {
        throw new Error("Mẫu này đã ngừng nhận thiệp mới. Hãy chọn mẫu khác để lưu thiệp.");
      }
      if (video.trim() && !videoSource(video)) throw new Error("Kiểm tra lại liên kết trong Thêm → Video cưới.");
      if (!navigator.onLine) throw new Error("Đang mất kết nối. Kết nối lại rồi thử lưu tiếp.");
      if (editing) await flushPhotos.current?.();
      if (!editing && !clonedFrom) await finishImport(setSaveProgress);
      const records = editing || clonedFrom ? [] : await prepareDraftPhotos(placements);
      const payload = {
        slug: address, theme, palette, published, shareTextOnly, guestbook, wishMotion, accepting, groom, bride, city, events, main,
        groomFull, brideFull, groomInitial, brideInitial, order, voice, wording, video, videoPoster, music, musicStart, musicOptions, effects, fxPreset, revealStyle, sectionLayout, letter, chapters,
        vows: hasEditorialFields(theme) ? vows : undefined, rsvpLead, thanks,
        families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
        accounts: giftAccounts,
      };
      const base = "/api/cua-toi/thiep/";
      const endpoint = base + encodeURIComponent(editing || address) + "/";
      const audioId = uploadId(music);
      const audio = await draftMusic(audioId);
      if (audioId && !audio && !editing) throw new Error("Hãy chọn lại tệp trong Thêm → Nhạc & cách xưng hô.");
      const save = async (update: boolean, visible: boolean) => {
        if (audio && update) {
          setSaveProgress("Đang tải nhạc…");
          const uploaded = await fetch(endpoint+"nhac/"+audioId+"/", {
            method:"POST", headers:{"Content-Type":"audio/mpeg"}, body:audio,
          });
          if (uploaded.status === 401) setNeedsAuthToSave(true);
          if (!uploaded.ok || !(await uploaded.json()).ok) throw new Error("Chưa tải được nhạc. Tệp vẫn còn trên thiết bị, hãy thử lưu tiếp.");
          setSaveProgress("Đang hoàn tất thiệp…");
        }
        const response = await fetch(update ? endpoint : base, {
          method: update ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, studioRevision:baseline?.revision, music: !update && audio ? "off" : music, published: visible }),
        });
        if (response.status === 401) {
          flushPending.current();
          setNeedsAuthToSave(true);
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok || data.slug !== (editing || address)) {
          throw new Error(data.error || "Chưa xác nhận được thiệp. Hãy thử lại.");
        }
      };
      if (pendingSlug || (!editing && audio) || records.some(record => !record.hidden)) {
        if (!pendingSlug) {
          // Check durable storage before creating a private invitation.
          if (!clonedFrom && !editing && await withDraftLock(() => deviceDraft.current?.write(JSON.stringify(localDraft))) !== "saved") {
            setLocalSave("tab");
            throw new Error(conflict);
          }
          await save(false, false);
          stopLocalSave.current();
          setPendingSlug(address);
          if (!clonedFrom && !editing && await withDraftLock(() => deviceDraft.current?.write(JSON.stringify({ ...localDraft, pendingSlug: address }))) !== "saved") {
            setLocalSave("tab");
            throw new Error(conflict);
          }
        } else {
          const check = await fetch(endpoint, { cache: "no-store" });
          if (check.status === 401) setNeedsAuthToSave(true);
          const { item } = await check.json().catch(() => ({}));
          if (!check.ok || item?.slug !== pendingSlug || item.published !== false) {
            throw new Error("Chưa xác nhận được bản riêng tư. Hãy kiểm tra thiệp trong Quản lý.");
          }
        }
        if (records.length) await flushDraftPhotosToServer(address, theme, palette, records, setSaveProgress);
        setSaveProgress("Đang hoàn tất thiệp…");
        await save(true, published);
      } else {
        await save(Boolean(editing), published);
      }
      if (editing) {
        stopLocalSave.current();
        try { editDraft.current?.clear(); } catch { /* Successful update has a new revision. */ }
      }
      if (!editing && !clonedFrom) {
        stopLocalSave.current();
        if (await withDraftLock(() => deviceDraft.current?.clear())) {
          for (const record of records) await deleteDraftPhoto(record.id);
        }
        clearLocalHistory();
        try { window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY); } catch { /* optional */ }
      }
      releaseAudio();
      window.location.replace("/quan-ly/");
    } catch (e) {
      setError(e instanceof TypeError ? "Kết nối bị gián đoạn. Hãy thử lưu tiếp khi có mạng."
        : e instanceof Error ? e.message : "Chưa lưu được, bạn thử lại");
      setSaving(false);
    }
  }

  return {
    discardTabDraft: () => {
      try {
        deviceDraft.current?.discardTab();
        stopLocalSave.current();
        clearLocalHistory();
        window.location.reload();
      } catch { setLocalSave("failed"); }
    },
    resetEditDraft: () => {
      const base = editDraft.current?.base;
      if (!base) return;
      commitSnapshot(()=>base.snapshot,{kind:"discrete"});
      setPublished(base.settings.published);
      setAccepting(base.settings.accepting);
      setGuestbook(base.settings.guestbook);
      setWishChoices(base.settings.wishChoices);
      setDraftRestored(false);
    },
    pendingPhotos:!!editing && !!baseline?.revision && (pendingPhotos || photoRevision>0),
    studioRevision:baseline?.revision, changes, restoreRelease, editing, themes, unavailableTheme, ready, theme, setTheme: selectTheme, selectTheme, hasPresetTheme, guest, setGuest, palette, setPalette, restorePalette,
    placements, savedDesigns, setPlacements, replaceCanvasPhoto, resetDesign, sectionLayout,
    toggleSection: (token: string | string[]) => commitSnapshot(cur => {
      const items = cur.sectionLayout ?? [];
      if (Array.isArray(token)) return { ...cur, sectionLayout: [...new Set([...items, ...token])] };
      return { ...cur, sectionLayout: items.includes(token) ? items.filter(t => t !== token) : [...items, token] };
    }, { kind: "discrete" }),
    flushPhotos, bumpPhotos: () => setPhotoRevision((v) => v + 1),
    groomInitial, brideInitial,
    setInitials: (g: string, b: string) => commitSnapshot(cur => ({
      ...cur, groomInitial: initialLetter(g) || undefined, brideInitial: initialLetter(b) || undefined,
    }), { kind: "discrete" }),
    groom, setGroom, bride, setBride, commitCouple, groomFull, setGroomFull, brideFull, setBrideFull, order, setOrder,
    wording, setWording: (value: InviteDraftSnapshot["wording"]) => commitSnapshot(cur => ({ ...cur, wording: value }), { kind: "discrete" }),
    families, hasFamilies, patchFamily, voice, setVoice, video, videoPoster, setVideo, music, defaultMusic, setMusic, musicStart, setMusicStart, musicOptions, setMusicOptions,
    shareTextOnly, setShareTextOnly, effects, setEffects, fxPreset, setFxPreset, revealStyle, setRevealStyle, vows, setVows, chapters, setChapters,
    letter, setLetter, rsvpLead, setRsvpLead, thanks, setThanks, city, setCity,
    events, setEvents, addEvent, duplicateEvent, removeEvent, removedEvent, main, setMain, setMainEvent, setCountdownEvent,
    patchEvent, patchDate, accounts, patchAccount, commitInlineField,
    pendingSlug, saveProgress, address, setSlug, published, setPublished, guestbook, setGuestbook, wishChoices, wishMotion, setWishMotion, accepting, setAccepting,
    error, needsAuthToSave, saving, clonedFrom, draftRestored, clearDraft, localSave, replaceLocalDraft: () => resolveDraft.current(true), retryLocalSave: () => resolveDraft.current(false),
    canUndo, undo, canRedo, redo, previewPayload, submit,
  };
}
