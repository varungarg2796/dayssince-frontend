'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Center, Loader, Text } from '@mantine/core';
import { useAuthStore } from '@/stores/authStore';
import { trackInteraction } from '@/lib/interactionAnalytics';

export default function AuthCallbackPage() {
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    const { setUser, setTokens, clearAuth } = useAuthStore.getState();
    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get('accessToken');
    const refreshToken = params.get('refreshToken');
    window.history.replaceState(window.history.state, '', window.location.pathname);

    function showFailure() {
      trackInteraction('google_sign_in_failed');
      router.replace('/?error=sign_in#calculator');
    }

    if (!accessToken || !refreshToken) {
      showFailure();
      return;
    }

    async function finishSignIn(accessToken: string, refreshToken: string) {
      try {
        const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
        const response = await fetch(`${baseUrl}/api/users/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!response.ok) throw new Error('The API could not verify the sign-in.');
        const user = await response.json();
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setTokens(accessToken, refreshToken);
        setUser(user);
        trackInteraction('google_sign_in_completed');
        router.replace('/home');
      } catch {
        try {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        } catch { /* The browser may have blocked storage. */ }
        clearAuth();
        showFailure();
      }
    }

    void finishSignIn(accessToken, refreshToken);
  }, [router]);

  return <Center style={{ height: '100vh' }}><Loader /><Text ml="md">Signing in…</Text></Center>;
}
