const draftKey = 'dayssince.guest-counter';
const oldDraftKey = 'dayssince.guest-date';
const pendingKey = 'dayssince.pending-save';
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^\d{2}:\d{2}$/;

export interface GuestCounterDraft {
  name: string;
  startedAt: string;
}

export function localDateInput(date: Date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function localTimeInput(date: Date) {
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
}

export function parseCounterDate(value: string, time = '00:00'): Date | null {
  if (!datePattern.test(value) || !timePattern.test(time)) return null;
  const date = new Date(`${value}T${time}:00`);
  return Number.isNaN(date.getTime()) || date > new Date() ||
    localDateInput(date) !== value || localTimeInput(date) !== time ? null : date;
}

function decode(value: string | null): GuestCounterDraft | null {
  if (!value) return null;
  try {
    const draft = JSON.parse(value);
    if (typeof draft?.name === 'string' && typeof draft.startedAt === 'string') {
      const start = new Date(draft.startedAt);
      if (Number.isFinite(start.getTime()) && start <= new Date()) {
        return { name: draft.name.slice(0, 100), startedAt: start.toISOString() };
      }
    }
  } catch {
    const legacyDate = parseCounterDate(value);
    if (legacyDate) return { name: '', startedAt: legacyDate.toISOString() };
  }
  return null;
}

export function readGuestCounter() {
  try {
    return decode(localStorage.getItem(draftKey)) ?? decode(localStorage.getItem(oldDraftKey));
  } catch { return null; }
}

export function rememberGuestCounter(draft: GuestCounterDraft) {
  try { localStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* The timer still works in memory. */ }
}

export function clearGuestCounter() {
  try {
    localStorage.removeItem(draftKey);
    localStorage.removeItem(oldDraftKey);
  } catch { /* Storage may be blocked. */ }
}

export function setPendingCounter(draft: GuestCounterDraft) {
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify(draft));
    return true;
  } catch { return false; }
}

export function pendingCounter() {
  try { return decode(sessionStorage.getItem(pendingKey)); } catch { return null; }
}

export function clearPendingCounter() {
  try { sessionStorage.removeItem(pendingKey); } catch { /* Storage may be blocked. */ }
}
