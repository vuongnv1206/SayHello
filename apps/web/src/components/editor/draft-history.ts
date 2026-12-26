import type { VowsCopy } from "./sections/vows-fields";
import type { AccountForm, EventForm, Family } from "./types";
import type { DraftPhotoMeta } from "./photos/draft-photos";

export type Framing = { zoom: number; x: number; y: number };

function readFraming(frame?: Framing) {
  if (!frame || ![frame.zoom, frame.x, frame.y].every(Number.isFinite)) return {};
  const zoom = Math.min(300, Math.round(frame.zoom));
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  return zoom > 100 ? { frame: { zoom, x: clamp(frame.x), y: clamp(frame.y) } } : {};
}

export type PhotoPlacement = Pick<DraftPhotoMeta, "id" | "role" | "focus"> & { frame?: Framing; note?: string; pinned?: boolean; hidden?: boolean };
export type DraftDesign = {
  palette: string;
  effects: boolean;
  fxPreset: string;
  revealStyle: string;
  sectionLayout?: string[];
  placements: PhotoPlacement[];
};
export type SavedDesigns = Record<string, DraftDesign>;

export function originalDesign(): DraftDesign {
  return { palette: "", effects: true, fxPreset: "auto", revealStyle: "auto", sectionLayout: undefined, placements: [] };
}

export const designPartNames = {
  palette: "Màu sắc",
  layout: "Bố cục các phần",
  motion: "Hiệu ứng",
  cover: "Cách mở thiệp",
  framing: "Căn và cắt ảnh",
};
export type DesignPart = keyof typeof designPartNames;

export function resetDesignPart(current: InviteDraftSnapshot, part?: DesignPart): InviteDraftSnapshot {
  const defaults = originalDesign();
  switch (part) {
    case "palette": return { ...current, palette: defaults.palette };
    case "layout": return { ...current, sectionLayout: defaults.sectionLayout };
    case "motion": return { ...current, effects: defaults.effects, fxPreset: defaults.fxPreset };
    case "cover": return { ...current, revealStyle: defaults.revealStyle };
  }
  // A full reset also centers crops, but never changes which photos guests see.
  const placements = current.placements?.map(photo => {
    const next: PhotoPlacement = { ...photo, focus: 50 };
    delete next.frame;
    return next;
  });
  return part === "framing" ? { ...current, placements } : { ...current, ...defaults, placements };
}

// The active design stays at the top level for compatibility with existing drafts.
export function switchDesign(current: InviteDraftSnapshot, theme: string): InviteDraftSnapshot {
  if (theme === current.theme) return current;
  const { palette, effects, fxPreset, revealStyle, sectionLayout, placements } = current;
  const saved = { ...current.savedDesigns };
  // JSON omits an undefined layout. Always clear the outgoing theme's overrides.
  const target = { ...originalDesign(), ...saved[theme] };
  delete saved[theme];
  saved[current.theme] = { palette, effects, fxPreset, revealStyle, sectionLayout, placements: placements ?? [] };
  return { ...current, ...target, theme, savedDesigns: saved };
}

export function readPlacements(raw: unknown): PhotoPlacement[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set<string>();
  const roles = new Set<string>();
  const result: PhotoPlacement[] = [];
  for (const item of raw) {
    if (!item || typeof item.id !== "string" || !item.id || ids.has(item.id)) continue;
    ids.add(item.id);
    const role = ["hero", "bride", "groom", "thanks"].includes(item.role) && !roles.has(item.role) ? item.role : "";
    roles.add(role);
    result.push({ ...readFraming(item.frame), id: item.id, role, ...(typeof item.note === "string" && item.note ? { note: item.note.slice(0, 160) } : {}), focus: [20, 80].includes(item.focus) ? item.focus : 50, pinned: item.pinned === true, hidden: item.hidden === true });
  }
  return result;
}

type Sample = Pick<DraftPhotoMeta, "digest" | "sample">;

export function photoMatch(a: Sample, b: Sample) {
  if (a.digest && a.digest === b.digest) return "exact";
  if (a.sample?.length !== 256 || b.sample?.length !== 256) return null;
  // Compare small RGBA previews. Count transparency so cut-outs are not mistaken for black photos.
  const limit = 256 * 11 * 11;
  let distance = 0;
  for (let i = 0; i < 256; i++) {
    distance += (a.sample[i] - b.sample[i]) ** 2;
    if (distance > limit) return null;
  }
  return "similar";
}

function separateSimilar<T extends PhotoPlacement & Sample>(items: T[], start: number): T[] {
  let previous: T | undefined;
  for (let i = 0; i < items.length; i++) {
    const current = items[i];
    if (current.hidden) continue;
    if (i >= start && previous && !current.pinned && photoMatch(previous, current)) {
      // Bound lookahead so long bursts of similar photos stay cheap on phones.
      for (let j = i + 1; j < Math.min(i + 13, items.length); j++) {
        const candidate = items[j];
        if (candidate.hidden || candidate.pinned || photoMatch(previous, candidate)) continue;
        [items[i], items[j]] = [candidate, current];
        break;
      }
    }
    previous = items[i];
  }
  return items;
}

export function rotateUnpinned<T extends PhotoPlacement & Sample>(items: T[]): T[] {
  const movable = items.filter(item => !item.pinned && !item.hidden);
  let index = 0;
  const rotated = items.map(item => item.pinned || item.hidden ? item : movable[++index % movable.length]);
  return separateSimilar(rotated, 0);
}

export function swapDraftPhotos(items: PhotoPlacement[], from: string, to: string) {
  const a = items.findIndex(item => item.id === from);
  const b = items.findIndex(item => item.id === to);
  if (a < 0 || b < 0 || a === b || items[a].hidden || items[b].hidden) return items;
  // Roles belong to slots. Framing and captions belong to the image.
  const result = items.slice();
  result[a] = { ...items[b], role: items[a].role, pinned: true };
  result[b] = { ...items[a], role: items[b].role, pinned: true };
  return result;
}

export function arrangeDraftPhotos<T extends PhotoPlacement & Sample>(photos: T[], placements: PhotoPlacement[] = []): (T & PhotoPlacement)[] {
  const remaining = new Map(photos.map(photo => [photo.id, photo]));
  const result: T[] = [];
  const roles = new Set<string>();
  for (const placement of placements) {
    const photo = remaining.get(placement.id);
    if (!photo) continue;
    result.push({ ...photo, ...placement });
    roles.add(placement.role);
    remaining.delete(photo.id);
  }
  const fixed = result.length;
  for (const photo of remaining.values()) {
    result.push(photo.role && roles.has(photo.role) ? { ...photo, role: "" } : photo);
  }
  return separateSimilar(result, fixed);
}

export type InviteDraftSnapshot = {
  savedDesigns?: SavedDesigns;
  sectionLayout?: string[];
  placements?: PhotoPlacement[];
  theme: string;
  palette: string;
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  groomInitial?: string;
  brideInitial?: string;
  order: string;
  families: Family[];
  wording?: import("./types").Wording;
  voice: string;
  music: string;
  video?: string;
  videoPoster?: string;
  musicStart: number;
  musicOptions?: import("./types").MusicOptions;
  shareTextOnly?: boolean;
  effects: boolean;
  fxPreset: string;
  revealStyle: string;
  vows: VowsCopy;
  chapters: Record<string, string>;
  letter: string;
  rsvpLead: string;
  thanks: string;
  city: string;
  events: EventForm[];
  main: number;
  accounts: AccountForm[];
  slug?: string;
  slugTouched?: boolean;
};

export const MAX_DRAFT_EVENTS = 4;

function cloneEvent(event: EventForm): EventForm {
  return event.milestones ? { ...event, milestones: event.milestones.map(row => ({ ...row })) } : { ...event };
}

export function duplicateDraftEvent(current: InviteDraftSnapshot, index: number) {
  const source = current.events[index];
  if (!Number.isInteger(index) || !source || current.events.length >= MAX_DRAFT_EVENTS) return current;
  const events = current.events.slice();
  const copy = cloneEvent(source);
  delete copy.countdown;
  events.splice(index + 1, 0, copy);
  return { ...current, events, main: current.main > index ? current.main + 1 : current.main };
}

export function cloneSnapshot(s: InviteDraftSnapshot): InviteDraftSnapshot {
  return {
    // Immutable arrays are replaced as a unit, never edited in place.
    ...(s.savedDesigns && { savedDesigns: s.savedDesigns }),
    ...(s.sectionLayout && { sectionLayout: s.sectionLayout }),
    ...(s.placements && { placements: s.placements }),
    theme: s.theme,
    palette: s.palette,
    groom: s.groom,
    bride: s.bride,
    groomFull: s.groomFull,
    brideFull: s.brideFull,
    ...(s.groomInitial && { groomInitial: s.groomInitial }),
    ...(s.brideInitial && { brideInitial: s.brideInitial }),
    order: s.order,
    families: s.families.map((f) => ({ ...f })),
    ...(s.wording && { wording: { ...s.wording } }),
    voice: s.voice,
    ...(s.video !== undefined && {video: s.video, videoPoster: s.videoPoster}),
    music: s.music,
    musicStart: s.musicStart,
    ...(s.musicOptions && { musicOptions: { ...s.musicOptions } }),
    ...(s.shareTextOnly === true && {shareTextOnly:true}),
    effects: s.effects,
    fxPreset: s.fxPreset,
    revealStyle: s.revealStyle,
    vows: {
      ...s.vows,
      story: s.vows.story.map((m) => ({ ...m })),
      dressColors: [...s.vows.dressColors],
    },
    chapters: { ...s.chapters },
    letter: s.letter,
    rsvpLead: s.rsvpLead,
    thanks: s.thanks,
    city: s.city,
    events: s.events.map(cloneEvent),
    main: s.main,
    accounts: s.accounts.map((a) => ({ ...a })),
    ...(s.slug !== undefined ? { slug: s.slug } : {}),
    ...(s.slugTouched !== undefined ? { slugTouched: s.slugTouched } : {}),
  };
}

function stringRecordsEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (let i = 0; i < aKeys.length; i++) {
    const k = aKeys[i];
    if (!Object.prototype.hasOwnProperty.call(b, k) || a[k] !== b[k]) return false;
  }
  return true;
}

function vowsEqual(a: VowsCopy, b: VowsCopy): boolean {
  if (
    a.dressCode !== b.dressCode ||
    a.privateNote !== b.privateNote ||
    (a.program ?? "") !== (b.program ?? "") ||
    (a.tips ?? "") !== (b.tips ?? "") ||
    (a.deadline ?? "") !== (b.deadline ?? "") ||
    (a.contacts ?? "") !== (b.contacts ?? "") ||
    Boolean(a.paperInvite) !== Boolean(b.paperInvite) ||
    (a.stays ?? "") !== (b.stays ?? "") ||
    (a.travel ?? "") !== (b.travel ?? "")
  ) {
    return false;
  }
  if (a.dressColors.length !== b.dressColors.length) return false;
  for (let i = 0; i < a.dressColors.length; i++) {
    if (a.dressColors[i] !== b.dressColors[i]) return false;
  }
  if (a.story.length !== b.story.length) return false;
  for (let i = 0; i < a.story.length; i++) {
    const ma = a.story[i];
    const mb = b.story[i];
    if (ma.photo !== mb.photo || ma.date !== mb.date || ma.title !== mb.title || ma.text !== mb.text) {
      return false;
    }
  }
  return true;
}

function eventsEqual(a: EventForm[], b: EventForm[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const ea = a[i];
    const eb = b[i];
    if (
      (ea.region ?? "") !== (eb.region ?? "") ||
      (ea.familyRole ?? "") !== (eb.familyRole ?? "") ||
      (ea.milestones?.length ?? 0) !== (eb.milestones?.length ?? 0) ||
      ea.milestones?.some((row, k) => row.time !== eb.milestones?.[k]?.time || row.label !== eb.milestones?.[k]?.label) ||
      (ea.mapLink || "") !== (eb.mapLink || "") ||
      (ea.mapFor || "") !== (eb.mapFor || "") ||
      Boolean(ea.countdown) !== Boolean(eb.countdown) ||
      (ea.arrival ?? "") !== (eb.arrival ?? "") ||
      ea.title !== eb.title ||
      ea.date !== eb.date ||
      ea.venue !== eb.venue ||
      ea.address !== eb.address ||
      ea.lunar !== eb.lunar
    ) {
      return false;
    }
  }
  return true;
}

function familiesEqual(a: Family[], b: Family[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      (a[i].representative || "") !== (b[i].representative || "") ||
      (a[i].rank || "") !== (b[i].rank || "") ||
      a[i].father !== b[i].father ||
      a[i].mother !== b[i].mother ||
      a[i].address !== b[i].address
    ) {
      return false;
    }
  }
  return true;
}

function accountsEqual(a: AccountForm[], b: AccountForm[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      !!a[i].shared !== !!b[i].shared ||
      a[i].bankCode !== b[i].bankCode ||
      a[i].number !== b[i].number ||
      a[i].name !== b[i].name
    ) {
      return false;
    }
  }
  return true;
}

export function snapshotsEqual(a: InviteDraftSnapshot, b: InviteDraftSnapshot): boolean {
  return (
    a.savedDesigns === b.savedDesigns &&
    a.sectionLayout === b.sectionLayout &&
    a.placements === b.placements &&
    a.theme === b.theme &&
    a.palette === b.palette &&
    a.groom === b.groom &&
    a.bride === b.bride &&
    a.groomFull === b.groomFull &&
    a.brideFull === b.brideFull &&
    a.groomInitial === b.groomInitial && a.brideInitial === b.brideInitial &&
    a.order === b.order &&
    a.wording?.host === b.wording?.host && a.wording?.region === b.wording?.region &&
    a.voice === b.voice &&
    a.video === b.video && a.videoPoster === b.videoPoster &&
    a.music === b.music &&
    a.musicStart === b.musicStart &&
    JSON.stringify(a.musicOptions) === JSON.stringify(b.musicOptions) &&
    !!a.shareTextOnly === !!b.shareTextOnly &&
    a.effects === b.effects &&
    a.fxPreset === b.fxPreset &&
    a.revealStyle === b.revealStyle &&
    a.letter === b.letter &&
    a.rsvpLead === b.rsvpLead &&
    a.thanks === b.thanks &&
    a.city === b.city &&
    a.main === b.main &&
    (a.slug ?? "") === (b.slug ?? "") &&
    Boolean(a.slugTouched) === Boolean(b.slugTouched) &&
    familiesEqual(a.families, b.families) &&
    vowsEqual(a.vows, b.vows) &&
    stringRecordsEqual(a.chapters, b.chapters) &&
    eventsEqual(a.events, b.events) &&
    accountsEqual(a.accounts, b.accounts)
  );
}

export function pushHistory(
  stack: InviteDraftSnapshot[],
  prev: InviteDraftSnapshot,
  max = 40
): InviteDraftSnapshot[] {
  const cloned = cloneSnapshot(prev);
  if (stack.length > 0 && snapshotsEqual(stack[stack.length - 1], cloned)) {
    return stack;
  }
  const next = [...stack, cloned];
  return next.length > max ? next.slice(next.length - max) : next;
}

export function popHistory(stack: InviteDraftSnapshot[]): {
  prev: InviteDraftSnapshot | null;
  rest: InviteDraftSnapshot[];
} {
  if (stack.length === 0) {
    return { prev: null, rest: [] };
  }
  return {
    prev: cloneSnapshot(stack[stack.length - 1]),
    rest: stack.slice(0, -1),
  };
}

export function didStructuralChange(a: InviteDraftSnapshot, b: InviteDraftSnapshot): boolean {
  return !snapshotsEqual({ ...a, palette: "" }, { ...b, palette: "" });
}
