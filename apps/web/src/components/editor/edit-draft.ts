import { cloneSnapshot, type InviteDraftSnapshot } from "./draft-history";

type Settings = { published:boolean; accepting:boolean; guestbook:boolean; wishChoices:Record<string,string> };
type State = { snapshot: InviteDraftSnapshot; settings: Settings };
const prefix = "sayhello:studio-edit:v1:";
const lifetime = 30*24*60*60*1000;

// Save only fields changed since the server read. A revision belongs to one invitation
// and is returned only after the owner check. Never mix it with the new-card draft.
function difference(base:object, next:object) {
  const before = new Map(Object.entries(base));
  const after = new Map(Object.entries(next));
  return Object.fromEntries([...new Set([...before.keys(),...after.keys()])]
    .filter(key=>key!=="slug" && key!=="slugTouched" &&
      JSON.stringify(before.get(key))!==JSON.stringify(after.get(key)))
    .map(key=>[key,after.get(key) ?? null]));
}

function apply<T extends object>(base:T, patch:Record<string,unknown>):T {
  const result = {...base};
  for (const [key,value] of Object.entries(patch)) {
    if (["__proto__","constructor","prototype","slug","slugTouched"].includes(key)) continue;
    if (value===null) Reflect.deleteProperty(result,key);
    else Reflect.set(result,key,value);
  }
  return result;
}

const historyKey = "sayhello:studio-history:v1";

export function clearLocalHistory() {
  try { sessionStorage.removeItem(historyKey); } catch { /* Optional tab storage. */ }
}

// Keep one step in each direction. Never block the primary draft write on tab storage.
export function saveLocalHistory(id: string, current: InviteDraftSnapshot,
  undo?: InviteDraftSnapshot, redo?: InviteDraftSnapshot) {
  const patch = (step?: InviteDraftSnapshot) => {
    if (!step || step.slug !== current.slug || step.slugTouched !== current.slugTouched) return;
    const fields = difference(current, step);
    if (Object.keys(fields).length) return fields;
  };
  try {
    const back = patch(undo), forward = patch(redo);
    if (!back && !forward) return clearLocalHistory();
    sessionStorage.setItem(historyKey, JSON.stringify({id, back, forward}));
  } catch { clearLocalHistory(); }
}

export function readLocalHistory(id: unknown, current: InviteDraftSnapshot, allowed: (theme:string) => boolean) {
  const empty = {back: [], forward: []};
  if (!id || typeof id !== "string") return empty;
  try {
    const stored = JSON.parse(sessionStorage.getItem(historyKey) || "null");
    if (stored?.id !== id) return empty;
    const read = (patch?: Record<string, unknown>) => {
      if (!patch) return [];
      const step = cloneSnapshot(apply(current, patch));
      return allowed(step.theme) && step.events[step.main] ? [step] : [];
    };
    return {back: read(stored.back), forward: read(stored.forward)};
  } catch { return empty; }
}

export function openEditDraft(revision:string, base:State, allowed:(id:string)=>boolean) {
  const key = prefix+revision;
  let last:string|null = null;
  let tabOnly = false;
  let current = base;
  let failed = false;
  try {
    const stored = localStorage.getItem(key);
    const local = sessionStorage.getItem(key);
    tabOnly = local !== null;
    last = local ?? stored;
    if (last) {
      const record = JSON.parse(last);
      const snapshot = cloneSnapshot(apply(base.snapshot,record.fields));
      const settings = apply(base.settings,record.settings);
      if (record.expires>Date.now() && allowed(snapshot.theme) && snapshot.events.length &&
          snapshot.events[snapshot.main] && [settings.accepting,settings.published,settings.guestbook].every(v=>typeof v==="boolean")) {
        current = {snapshot,settings};
      }
    }
    // Remove only expired entries in this namespace, never a different active draft.
    for (let i=localStorage.length-1;i>=0;i--) {
      const other=localStorage.key(i);
      if (!other?.startsWith(prefix)) continue;
      try {
        if (JSON.parse(localStorage.getItem(other) || "null")?.expires <= Date.now()) localStorage.removeItem(other);
      } catch { /* Ignore unrelated corrupt records. */ }
    }
  } catch { failed = true; }

  function clear() {
    if (tabOnly) sessionStorage.removeItem(key);
    else if (localStorage.getItem(key)===last) localStorage.removeItem(key);
    last = null;
  }
  function save(next:State) {
    const fields = difference(base.snapshot,next.snapshot);
    const settings = difference(base.settings,next.settings);
    if (!Object.keys(fields).length && !Object.keys(settings).length) {
      clear();
      return "idle" as const;
    }
    // A second tab changed the shared draft. Keep this tab's edits across reloads separately.
    if (!tabOnly && localStorage.getItem(key)!==last) tabOnly = true;
    const value = JSON.stringify({fields,settings,expires:Date.now()+lifetime});
    (tabOnly ? sessionStorage : localStorage).setItem(key,value);
    last = value;
    return tabOnly ? "tab" as const : "saved" as const;
  }
  return {base,current,failed,save,clear};
}
