const draftKey = 'dayssince.guest-date';
const pendingKey = 'dayssince.pending-save';
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function localDateInput(date: Date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function parseCounterDate(value: string): Date | null {
  if (!datePattern.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) || localDateInput(date) !== value || date > new Date() ? null : date;
}

export function daysBetween(start: string, end: string) {
  return (Date.parse(end) - Date.parse(start)) / 86_400_000;
}

export function readGuestDate() {
  try { return localStorage.getItem(draftKey) ?? ''; } catch { return ''; }
}

export function rememberGuestDate(date: string) {
  try { localStorage.setItem(draftKey, date); } catch { /* The calculator still works in memory. */ }
}

export function setPendingCounter(date: string) {
  try {
    sessionStorage.setItem(pendingKey, date);
    return true;
  } catch {
    return false;
  }
}

export function pendingCounter(): Date | null {
  try { return parseCounterDate(sessionStorage.getItem(pendingKey) ?? ''); } catch { return null; }
}

export function clearPendingCounter() {
  try { sessionStorage.removeItem(pendingKey); } catch { /* Storage may be blocked. */ }
}
