'use client';

import { StatCard, type StatCardItem } from '@/src/components/StatCard';

type StatsGridProps = {
  cards: StatCardItem[];
};

export function StatsGrid({ cards }: StatsGridProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-3">
      {cards.map((card, index) => (
        <StatCard key={card.label} index={index} card={card} />
      ))}
    </section>
  );
}
