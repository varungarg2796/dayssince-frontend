'use client';

import { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { analyticsAllowed, recordWeekOneReturn } from '@/lib/interactionAnalytics';

export function SiteAnalytics() {
  useEffect(() => {
    recordWeekOneReturn();
    window.addEventListener('focus', recordWeekOneReturn);
    return () => window.removeEventListener('focus', recordWeekOneReturn);
  }, []);

  return <Analytics beforeSend={(event) => {
    if (!analyticsAllowed()) return null;
    const url = new URL(event.url, window.location.origin);
    if (url.pathname === '/auth/callback') return null;
    url.search = '';
    url.hash = '';
    if (url.pathname.startsWith('/counter/')) url.pathname = '/counter';
    if (url.pathname.startsWith('/c/')) url.pathname = '/c';
    return { ...event, url: url.href };
  }} />;
}
