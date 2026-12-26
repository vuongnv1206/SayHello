import type { VowsCopy } from "./sections/vows-fields";
import type { AccountForm, EventForm, Family } from "./types";

export type InviteDraftSnapshot = {
  theme: string;
  palette: string;
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  order: string;
  families: Family[];
  voice: string;
  music: string;
  musicStart: number;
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

export function cloneSnapshot(s: InviteDraftSnapshot): InviteDraftSnapshot {
  return {
    theme: s.theme,
    palette: s.palette,
    groom: s.groom,
    bride: s.bride,
    groomFull: s.groomFull,
    brideFull: s.brideFull,
    order: s.order,
    families: s.families.map((f) => ({ ...f })),
    voice: s.voice,
    music: s.music,
    musicStart: s.musicStart,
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
    events: s.events.map((e) => ({ ...e })),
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
    a.theme === b.theme &&
    a.palette === b.palette &&
    a.groom === b.groom &&
    a.bride === b.bride &&
    a.groomFull === b.groomFull &&
    a.brideFull === b.brideFull &&
    a.order === b.order &&
    a.voice === b.voice &&
    a.music === b.music &&
    a.musicStart === b.musicStart &&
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
