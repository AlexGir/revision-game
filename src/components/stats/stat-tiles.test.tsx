import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { progressSnapshot } from '@/core/test-support';
import { StatTiles } from './stat-tiles';

describe('StatTiles', () => {
  it('affiche les six chiffres clés', () => {
    render(
      <StatTiles
        snapshot={progressSnapshot({
          profile: {
            id: 'local',
            xpTotal: 340,
            streak: { current: 3, best: 9, lastActiveDay: '2026-11-26' },
          },
          level: { level: 3, xpInLevel: 90, xpForNextLevel: 200, percent: 45 },
          streak: 3,
          bestStreak: 9,
          stats: { answered: 48, correct: 40, accuracy: 83, sessionCount: 6, bySubject: [] },
        })}
      />,
    );

    expect(screen.getByText('Niveau').previousSibling).toHaveTextContent('3');
    expect(screen.getByText('340 XP')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('83 %')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('3 j')).toBeInTheDocument();
    expect(screen.getByText('record 9 j')).toBeInTheDocument();
  });
});
