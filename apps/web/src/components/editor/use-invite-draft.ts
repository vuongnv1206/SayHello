"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { lunarText } from "@sayhello/engine/lunar";
import { HANDOFF_STORAGE_KEY } from "@/components/showcase/gallery";
import type { LivePreviewPayload } from "./live-preview";
import { blankVows, type VowsCopy } from "./sections/vows-fields";
import {
  blankEvent, blankFamilies, choiceForDraft, DRAFT_KEY, SIDES, slugOf, WHO,
  type AccountForm, type EventForm, type Family, type Stored, type ThemeChoice,
} from "./types";

export function useInviteDraft(catalog: ThemeChoice[]) {
  const [editing, setEditing] = useState<string | null>(null);
  const [originalTheme, setOriginalTheme] = useState("");
  const themes = useMemo(() => catalog.filter((t) => !t.archived || t.id === originalTheme), [catalog, originalTheme]);
  const [photoRevision, setPhotoRevision] = useState(0);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState(themes[0]?.id || "");
  const flushPhotos = useRef<null | (() => Promise<void>)>(null);
  const [palette, setPalette] = useState("");
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [groomFull, setGroomFull] = useState("");
  const [brideFull, setBrideFull] = useState("");
  const [order, setOrder] = useState("groom-first");
  const [families, setFamilies] = useState(blankFamilies);
  const [hasFamilies, setHasFamilies] = useState(false);
  const [voice, setVoice] = useState("");
  const [music, setMusic] = useState("");
  const [musicStart, setMusicStart] = useState(0);
  const [effects, setEffects] = useState(true);
  const [fxPreset, setFxPreset] = useState("auto");
  const [revealStyle, setRevealStyle] = useState("auto");
  const [vows, setVows] = useState<VowsCopy>(blankVows);
  const [chapters, setChapters] = useState<Record<string, string>>({});
  const [letter, setLetter] = useState("");
  const [rsvpLead, setRsvpLead] = useState("");
  const [thanks, setThanks] = useState("");
  const [city, setCity] = useState("");
  const [events, setEvents] = useState<EventForm[]>([blankEvent()]);
  const [main, setMain] = useState(0);
  const [accounts, setAccounts] = useState<AccountForm[]>(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [published, setPublished] = useState(true);
  const [accepting, setAccepting] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [clonedFrom, setClonedFrom] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);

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
          if (editTarget) { setEditing(item.slug); setSlug(item.slug); setSlugTouched(true); }
          else { setClonedFrom(item.slug); setSlug(`${item.slug}-2`.slice(0, 64)); setSlugTouched(true); }
          setOriginalTheme(item.theme);
          setTheme(item.theme);
          setPalette(item.palette);
          setPublished(item.published);
          setAccepting(item.accepting !== false);
          setGroom(item.content.groom?.short || "");
          setBride(item.content.bride?.short || "");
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
          setVows(item.content.vows || blankVows);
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
        .catch((e) => { setError(e instanceof Error && e.message ? e.message : "Chưa đọc được thiệp"); setReady(true); });
      return;
    }

    let handoff: { mau?: string; palette?: string; chu?: string; dau?: string; ngay?: string } | null = null;
    if (params.get("mau") || params.get("mau-sac") || params.get("chu") || params.get("dau") || params.get("ngay")) {
      handoff = { mau: params.get("mau") || "", palette: params.get("mau-sac") || "", chu: params.get("chu") || "", dau: params.get("dau") || "", ngay: params.get("ngay") || "" };
    } else {
      try { const saved = window.sessionStorage.getItem(HANDOFF_STORAGE_KEY); if (saved) handoff = JSON.parse(saved); } catch { /* ignore */ }
    }
    try { window.sessionStorage.removeItem(HANDOFF_STORAGE_KEY); } catch { /* ignore */ }

    if (handoff) {
      const matched = handoff.mau ? choiceForDraft(catalog, handoff.mau) : undefined;
      if (matched) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ đọc query/sessionStorage ở trình duyệt
        setTheme(matched.id);
        if (handoff.palette && matched.topics.some((v) => v.id === handoff.palette)) setPalette(handoff.palette);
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

    try {
      const rawDraft = window.localStorage.getItem(DRAFT_KEY);
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d && typeof d === "object") {
          const choice = choiceForDraft(catalog, d.theme);
          if (choice) { setTheme(choice.id); if (choice.topics.some((v) => v.id === d.palette)) setPalette(d.palette); }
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
          if (Array.isArray(d.vows?.story) && Array.isArray(d.vows?.dressColors)) setVows(d.vows);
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
    } catch { /* ignore */ }
    setReady(true);
  }, [catalog]);

  useEffect(() => {
    if (!ready || editing || clonedFrom) return;
    const hasInput = Boolean((["vows", "hiyori-b", "exhibit", "botanical-pressed-wildflower"].includes(theme) && (vows.paperInvite || vows.contacts || vows.stays || vows.travel || vows.tips || vows.program || vows.deadline || vows.story.length || vows.privateNote || vows.dressCode || vows.dressColors.length)) || groom.trim() || bride.trim() || city.trim() || events.some((e) => e.title || e.date || e.venue));
    if (!hasInput) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ theme, palette, groom, bride, groomFull, brideFull, order, families, voice, music, musicStart, effects, letter, chapters, vows, rsvpLead, thanks, city, events, main, accounts }));
      } catch { /* ignore */ }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [ready, editing, clonedFrom, theme, palette, groom, bride, groomFull, brideFull, order, families, voice, music, musicStart, effects, letter, chapters, vows, rsvpLead, thanks, city, events, main, accounts]);

  function clearDraft() {
    try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setTheme(themes[0]?.id || ""); setPalette(""); setGroom(""); setBride(""); setGroomFull(""); setBrideFull("");
    setOrder("groom-first"); setFamilies(blankFamilies()); setVoice(""); setMusic(""); setMusicStart(0); setEffects(true);
    setChapters({}); setVows(blankVows); setLetter(""); setRsvpLead(""); setThanks(""); setCity("");
    setEvents([blankEvent()]); setMain(0); setAccounts(WHO.map(() => ({ bankCode: "", number: "", name: "" })));
    setSlug(""); setSlugTouched(false); setDraftRestored(false);
  }

  const previewPayload = useMemo<LivePreviewPayload>(() => ({
    photoSlug: editing || undefined, photoRevision,
    theme, palette, groom, bride, groomFull, brideFull, order, city, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters, vows, rsvpLead, thanks, main, events,
    families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
    accounts: accounts.map((a, i) => ({ ...a, who: WHO[i] })),
  }), [editing, photoRevision, theme, palette, groom, bride, groomFull, brideFull, order, city, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters, vows, rsvpLead, thanks, main, events, families, accounts]);

  const address = slugTouched ? slug : slugOf(groom, bride);
  const patchEvent = (i: number, patch: Partial<EventForm>) => setEvents((list) => list.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const patchDate = (i: number, date: string) => setEvents((list) => list.map((e, j) => (j === i ? { ...e, date, lunar: !e.lunar || e.lunar === lunarText(e.date) ? lunarText(date) : e.lunar } : e)));
  const patchFamily = (i: number, patch: Partial<Family>) => setFamilies((list) => list.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const patchAccount = (i: number, patch: Partial<AccountForm>) => setAccounts((list) => list.map((a, j) => (j === i ? { ...a, ...patch } : a)));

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
          groomFull, brideFull, order, voice, music, musicStart, effects, fxPreset, revealStyle, letter, chapters,
          vows: ["vows", "hiyori-b", "exhibit", "botanical-pressed-wildflower"].includes(theme) ? vows : undefined, rsvpLead, thanks,
          families: families.map((f, i) => ({ ...f, side: SIDES[i] })),
          accounts: accounts.map((a, i) => ({ ...a, who: WHO[i] })),
        }),
      });
      if (response.status === 401) return window.location.replace("/dang-nhap/");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Chưa lưu được, bạn thử lại");
      try { window.localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      window.location.replace("/quan-ly/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa lưu được, bạn thử lại");
      setSaving(false);
    }
  }

  return {
    editing, themes, ready, theme, setTheme, palette, setPalette, flushPhotos, bumpPhotos: () => setPhotoRevision((v) => v + 1),
    groom, setGroom, bride, setBride, groomFull, setGroomFull, brideFull, setBrideFull, order, setOrder,
    families, hasFamilies, patchFamily, voice, setVoice, music, setMusic, musicStart, setMusicStart,
    effects, setEffects, fxPreset, setFxPreset, revealStyle, setRevealStyle, vows, setVows, chapters, setChapters,
    letter, setLetter, rsvpLead, setRsvpLead, thanks, setThanks, city, setCity, events, setEvents, main, setMain,
    patchEvent, patchDate, accounts, patchAccount, address, setSlug: (v: string) => { setSlugTouched(true); setSlug(v); },
    published, setPublished, accepting, setAccepting, error, saving, clonedFrom, draftRestored, clearDraft, previewPayload, submit,
  };
}
