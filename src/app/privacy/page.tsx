import type { Metadata } from 'next';
import { MainLayout } from '@/components/Layout/MainLayout';

export const metadata: Metadata = {
  title: 'Privacy',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <MainLayout>
      <article style={{ maxWidth: '44rem', margin: '2rem auto', lineHeight: 1.6 }}>
        <h1>Privacy</h1>
        <h2>Guest calculator</h2>
        <p>The calculator works without an account. The date you choose is stored in your browser so you can find it when you return. It is sent to DaysSince when you save a counter to your account.</p>
        <h2>Accounts and counters</h2>
        <p>Google sign-in provides the profile information DaysSince uses to create your account. New counters are private by default. Public counters and their details can be viewed in Explore and by anyone with the link. You can change a counter’s visibility or delete it in My Counters.</p>
        <h2>Usage analytics</h2>
        <p>DaysSince uses Vercel Web Analytics to understand page visits. It also keeps daily totals for actions such as using the calculator or saving a counter. The interaction totals contain no counter names, counter dates, or account identifiers. Browser storage helps estimate return visits from the same browser. Analytics respects Do Not Track and Global Privacy Control.</p>
      </article>
    </MainLayout>
  );
}
