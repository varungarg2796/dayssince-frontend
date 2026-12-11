'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconArrowRight, IconCopy } from '@tabler/icons-react';
import { useAuthStore } from '@/stores/authStore';
import { daysBetween, localDateInput, parseCounterDate, readGuestDate, rememberGuestDate, setPendingCounter } from '@/lib/guestCounter';
import { googleSignIn, siteOrigin } from '@/lib/site';
import { trackInteraction } from '@/lib/interactionAnalytics';
import styles from '@/app/landing.module.css';

export function GuestCounter() {
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const interacted = useRef(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const router = useRouter();

  useEffect(() => {
    const updateToday = () => setToday(localDateInput(new Date()));
    updateToday();
    if (new URLSearchParams(window.location.search).has('error')) {
      setMessage('Google sign-in did not finish. Your date is still here. Try signing in again to save.');
    }
    const saved = readGuestDate();
    if (parseCounterDate(saved)) setDate(saved);
    window.addEventListener('focus', updateToday);
    const timer = window.setInterval(updateToday, 60_000);
    return () => {
      window.removeEventListener('focus', updateToday);
      window.clearInterval(timer);
    };
  }, []);

  const days = date && today && date <= today && parseCounterDate(date) ? daysBetween(date, today) : null;
  const countLabel = days === 1 ? '1 day' : `${days ?? 30} days`;

  function updateDate(value: string) {
    setDate(value);
    setMessage('');
    const valid = parseCounterDate(value);
    if (valid || !value) rememberGuestDate(value);
    if (valid && !interacted.current) {
      interacted.current = true;
      trackInteraction('guest_counter_created');
    }
  }

  function choosePreset(offset: number) {
    const start = new Date();
    start.setDate(start.getDate() - offset);
    updateDate(localDateInput(start));
  }

  function saveCounter() {
    if (days === null) return;
    if (!setPendingCounter(date)) {
      setMessage('Allow browser storage to carry your date into My Counters.');
      return;
    }
    trackInteraction('guest_save_clicked');
    if (isAuthenticated) router.push('/home');
    else window.location.assign(googleSignIn);
  }

  async function copyCounter() {
    const start = parseCounterDate(date);
    if (days === null || !start) return;
    const formatted = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(start);
    try {
      await navigator.clipboard.writeText(`${countLabel} since ${formatted}\n${siteOrigin}/#calculator`);
      setMessage('Result copied.');
      trackInteraction('guest_result_copied');
    } catch {
      setMessage('Your browser could not copy the result.');
    }
  }

  return (
    <section id="calculator" className={styles.calculator} aria-labelledby="calculator-heading">
      <div className={styles.counterHeading}>
        <h2 id="calculator-heading">Days since calculator</h2>
        <output aria-live="polite" className={styles.result}>
          <span>{days === null ? 'Example' : 'Time elapsed'}</span>
          <strong>{countLabel}</strong>
        </output>
      </div>
      <label className={styles.label} htmlFor="counter-date">When did it start?</label>
      <input id="counter-date" className={styles.dateInput} type="date" min="0001-01-01" max={today || undefined} value={date} onChange={(event) => updateDate(event.target.value)} />
      <div className={styles.presets} aria-label="Quick dates">
        <button type="button" onClick={() => choosePreset(7)}>7 days ago</button>
        <button type="button" onClick={() => choosePreset(30)}>30 days ago</button>
        <button type="button" onClick={() => choosePreset(365)}>365 days ago</button>
      </div>
      {date && days === null && <p className={styles.feedback} role="status">Choose today or an earlier date.</p>}
      {days !== null && (
        <div className={styles.actions}>
          <button type="button" className={styles.saveButton} onClick={saveCounter}>
            {isAuthenticated ? 'Save to My Counters' : 'Sign in to save'} <IconArrowRight size={17} aria-hidden />
          </button>
          <button type="button" className={styles.copyButton} onClick={copyCounter}><IconCopy size={17} aria-hidden /> Copy result</button>
        </div>
      )}
      {message && <p className={styles.feedback} role="status">{message}</p>}
    </section>
  );
}
