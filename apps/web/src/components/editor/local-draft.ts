import { DRAFT_KEY } from "./types";

const tabKey = DRAFT_KEY + ":tab";

// Lock only the synchronous comparison and write, never the network or photo processing.
export async function withDraftLock<T>(action: () => T): Promise<T> {
  let started = false;
  try {
    if (navigator.locks) {
      return await navigator.locks.request(DRAFT_KEY, () => {
        started = true;
        return action();
      });
    }
  } catch (error) {
    // Storage errors must reach the caller. Never replay a write that already ran.
    if (started) throw error;
  }
  return action();
}

// A reload can rotate the history ID without changing the actual invitation.
function sameDraft(a: string | null, b: string | null) {
  if (a === b) return true;
  if (!a || !b) return false;
  const content = (value: string) => {
    const draft = JSON.parse(value);
    delete draft.historyId;
    return JSON.stringify(draft);
  };
  return content(a) === content(b);
}

export function openLocalDraft() {
  let last = localStorage.getItem(DRAFT_KEY);
  let tab: string | null = null;
  try { tab = sessionStorage.getItem(tabKey); } catch { /* Private storage is optional. */ }
  const current = () => tab === null && sameDraft(last, localStorage.getItem(DRAFT_KEY));
  function write(value: string, replace = false) {
    if (!replace && !current()) {
      sessionStorage.setItem(tabKey, value);
      tab = value;
      return "tab" as const;
    }
    localStorage.setItem(DRAFT_KEY, value);
    last = value;
    if (tab !== null) {
      sessionStorage.removeItem(tabKey);
      tab = null;
    }
    return "saved" as const;
  }
  function clear() {
    if (!current()) return false;
    localStorage.removeItem(DRAFT_KEY);
    last = null;
    return true;
  }
  function discardTab() {
    sessionStorage.removeItem(tabKey);
    tab = null;
  }
  return { initial: tab ?? last, write, clear, current, discardTab };
}
