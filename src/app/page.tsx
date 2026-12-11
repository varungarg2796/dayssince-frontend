import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight, IconCalendarEvent, IconFlag, IconTargetArrow } from '@tabler/icons-react';
import { MainLayout } from '@/components/Layout/MainLayout';
import { GuestCounter } from '@/components/Counters/GuestCounter';
import styles from './landing.module.css';

export const metadata: Metadata = {
  title: { absolute: 'Days Since Calculator | DaysSince' },
  description: 'Find out how many days have passed since any date. Track milestones, habits, and challenges with a free counter you can try before signing in.',
  alternates: { canonical: '/' },
  openGraph: { title: 'Days Since Calculator', description: 'Find out how many days have passed since any date.', url: '/', siteName: 'DaysSince', type: 'website' },
};

const examples = [
  { title: 'Track a milestone', description: 'Count the days since your first day at work, a big move, or the day you met.', icon: IconCalendarEvent },
  { title: 'Keep a habit going', description: 'See how far you’ve come since you quit smoking or started a new habit.', icon: IconFlag },
  { title: 'Set a challenge', description: 'Save a counter and set a goal for the next 7, 30, or 90 days.', icon: IconTargetArrow },
];

export default function HomePage() {
  return (
    <MainLayout>
      <div className={styles.landing}>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={styles.intro}>
            <h1 id="landing-title">Count the days <span>since anything.</span></h1>
            <p>Pick a date to see how much time has passed. Track a habit, celebrate a milestone, or start a challenge.</p>
          </div>
          <GuestCounter />
        </section>
        <section className={styles.examples} aria-labelledby="examples-title">
          <div className={styles.examplesHeader}>
            <h2 id="examples-title">What are you counting?</h2>
            <Link href="/explore">Explore public counters <IconArrowRight size={17} aria-hidden /></Link>
          </div>
          <div className={styles.exampleGrid}>
            {examples.map(({ title, description, icon: Icon }) => (
              <article key={title}>
                <Icon size={24} stroke={1.65} aria-hidden />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <footer className={styles.footer}><Link href="/privacy">Privacy</Link><Link href="/about">About DaysSince</Link></footer>
      </div>
    </MainLayout>
  );
}
