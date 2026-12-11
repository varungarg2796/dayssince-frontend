'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconArrowRight, IconCopy } from '@tabler/icons-react';
import { useAuthStore } from '@/stores/authStore';
import {
  clearGuestCounter, localDateInput, localTimeInput, parseCounterDate, readGuestCounter, rememberGuestCounter, setPendingCounter,
} from '@/lib/guestCounter';
import { calculateTimeDifference } from '@/lib/timeUtils';
import { googleSignIn, siteOrigin } from '@/lib/site';
import styles from '@/app/landing.module.css';

export function GuestCounter() {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [dateError, setDateError] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const router = useRouter();

  useEffect(() => {
    setNow(Date.now());
    const draft = readGuestCounter();
    if (draft) {
      const start = new Date(draft.startedAt);
      setName(draft.name);
      setDate(localDateInput(start));
      setTime(localTimeInput(start));
      setStartedAt(draft.startedAt);
    }
    if (new URLSearchParams(window.location.search).has('error')) {
      setMessage('Google sign-in did not finish. You can still use this counter and try signing in again.');
    }
  }, []);

  useEffect(() => {
    if (!startedAt) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, [startedAt]);

  function updateStart(start: Date) {
    const value = start.toISOString();
    setStartedAt(value);
    setNow(Date.now());
    rememberGuestCounter({ name, startedAt: value });
    setDateError(false);
    setMessage('');
  }

  function changeDate(nextDate: string, nextTime: string) {
    setDate(nextDate);
    setTime(nextTime);
    const start = parseCounterDate(nextDate, nextTime || '00:00');
    if (start) updateStart(start);
    else if (nextDate) setDateError(true);
    else {
      setStartedAt(null);
      setDateError(false);
      clearGuestCounter();
    }
  }

  function startNow() {
    const start = new Date();
    setDate(localDateInput(start));
    setTime(localTimeInput(start));
    updateStart(start);
  }

  function updateName(value: string) {
    setName(value);
    if (startedAt) rememberGuestCounter({ name: value, startedAt });
  }

  function saveCounter() {
    if (!startedAt || dateError) return;
    if (!setPendingCounter({ name: name.trim(), startedAt })) {
      setMessage('Your browser blocked storage. Allow it to carry this counter into My Counters.');
      return;
    }
    if (isAuthenticated) router.push('/home');
    else window.location.assign(googleSignIn);
  }

  const active = startedAt && date && now !== null && !dateError;
  const elapsed = active ? calculateTimeDifference(new Date(startedAt), new Date(now)) : { days: 0, hours: 0, minutes: 0, seconds: 0 };

  async function copyCounter() {
    const { days, hours, minutes, seconds } = elapsed;
    const title = name.trim() || 'Time elapsed';
    try {
      await navigator.clipboard.writeText(`${title}: ${days}d ${hours}h ${minutes}m ${seconds}s\n${siteOrigin}/#calculator`);
      setMessage('Result copied.');
    } catch { setMessage('Your browser could not copy the result.'); }
  }

  return (
    <section id="calculator" className={styles.calculator} aria-labelledby="calculator-heading">
      <h2 id="calculator-heading" className={styles.counterTitle}>Make a counter</h2>
      <label className={styles.label} htmlFor="counter-event">What happened?</label>
      <input id="counter-event" className={styles.dateInput} type="text" placeholder="e.g. I started running" maxLength={100} value={name} onChange={(event) => updateName(event.target.value)} />
      <fieldset className={styles.when}>
        <legend className={styles.label}>When did it happen?</legend>
        <div className={styles.dateFields}>
          <input aria-label="Event date" className={styles.dateInput} type="date" min="0001-01-01" max={now === null ? undefined : localDateInput(new Date(now))} value={date} onChange={(event) => changeDate(event.target.value, time)} />
          <input aria-label="Event time (optional)" title="Optional. Defaults to midnight." className={styles.dateInput} type="time" value={time} onChange={(event) => changeDate(date, event.target.value)} />
          <button type="button" className={styles.nowButton} onClick={startNow}>Start now</button>
        </div>
      </fieldset>
      {dateError && <p className={styles.feedback} role="status">Choose a valid date and time in the past.</p>}
      <p className={styles.timerTitle}>{active ? (name.trim() || 'Time elapsed') : 'Your timer starts here'}</p>
      <div role="timer" aria-label="Elapsed time" className={styles.timer}>
        {Object.entries(elapsed).map(([unit, value]) => <div key={unit}><strong>{String(value).padStart(2, '0')}</strong><span>{unit}</span></div>)}
      </div>
      {active ? (
        <div className={styles.actions}>
          <button type="button" className={styles.saveButton} onClick={saveCounter}>
            {isAuthenticated ? 'Save to My Counters' : 'Sign in to save'} <IconArrowRight size={17} aria-hidden />
          </button>
          <button type="button" className={styles.copyButton} onClick={copyCounter}><IconCopy size={17} aria-hidden /> Copy result</button>
        </div>
      ) : <p className={styles.feedback}>Choose a date or start now. No account needed.</p>}
      {message && <p className={styles.feedback} role="status">{message}</p>}
    </section>
  );
}
