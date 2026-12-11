import { apiOrigin } from '@/lib/site';

const firstSaveKey = 'dayssince.first-save';
const returnKey = 'dayssince.week-one-return';
const day = 86_400_000;

type Interaction = 'guest_counter_created' | 'guest_result_copied' | 'guest_save_clicked' |
  'google_sign_in_completed' | 'google_sign_in_failed' | 'counter_saved' | 'guest_counter_saved' |
  'first_counter_saved_in_browser' |
  'week_one_return_in_browser' | 'shared_counter_create_clicked' | 'shared_counter_link_copied';

export function analyticsAllowed() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return browser.doNotTrack !== '1' && browser.globalPrivacyControl !== true;
}

export function trackInteraction(event: Interaction) {
  if (!analyticsAllowed()) return;
  void fetch(`${apiOrigin}/api/interactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => undefined);
}

export function recordCounterSave(fromGuest: boolean) {
  trackInteraction('counter_saved');
  if (fromGuest) trackInteraction('guest_counter_saved');
  if (!analyticsAllowed()) return;
  try {
    if (localStorage.getItem(firstSaveKey)) return;
    localStorage.setItem(firstSaveKey, String(Date.now()));
    trackInteraction('first_counter_saved_in_browser');
  } catch { /* A saved counter does not depend on analytics storage. */ }
}

export function recordWeekOneReturn() {
  if (!analyticsAllowed()) return;
  try {
    const firstSave = Number(localStorage.getItem(firstSaveKey));
    const daysElapsed = (Date.now() - firstSave) / day;
    if (!firstSave || daysElapsed < 7 || daysElapsed >= 14 || localStorage.getItem(returnKey)) return;
    localStorage.setItem(returnKey, '1');
    trackInteraction('week_one_return_in_browser');
  } catch { /* Analytics storage can be unavailable. */ }
}
