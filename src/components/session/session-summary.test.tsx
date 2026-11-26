import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SessionOutcome } from '@/core/progress-service';
import { SessionSummary } from './session-summary';

const summary = {
  totalCount: 10,
  answeredCount: 10,
  correctCount: 8,
  accuracy: 80,
  perfect: false,
};

const outcome: SessionOutcome = {
  summary,
  xp: {
    lines: [
      { label: '8 bonnes réponses', amount: 80 },
      { label: 'Session terminée', amount: 20 },
    ],
    total: 100,
  },
  profile: {
    id: 'local',
    xpTotal: 100,
    streak: { current: 3, best: 9, lastActiveDay: '2026-11-26' },
  },
  levelBefore: { level: 1, xpInLevel: 0, xpForNextLevel: 100, percent: 0 },
  levelAfter: { level: 2, xpInLevel: 0, xpForNextLevel: 150, percent: 0 },
  streak: { current: 3, best: 9, lastActiveDay: '2026-11-26' },
  streakAdvanced: true,
  unlockedAchievements: [
    {
      id: 'first-session',
      name: 'Premier pas',
      description: 'Terminer une première session de révision.',
      isUnlocked: () => true,
    },
  ],
};

describe('SessionSummary', () => {
  it('ouvre sur le score', () => {
    render(
      <SessionSummary
        summary={summary}
        outcome={outcome}
        saveError={null}
        subjectId="javascript"
        onRestart={vi.fn()}
      />,
    );

    expect(screen.getByText('80 %')).toBeInTheDocument();
    expect(screen.getByText(/8 bonnes réponses sur 10/)).toBeInTheDocument();
    expect(screen.getByText(/2 à revoir/)).toBeInTheDocument();
  });

  it('détaille les XP ligne par ligne', () => {
    render(
      <SessionSummary
        summary={summary}
        outcome={outcome}
        saveError={null}
        subjectId="javascript"
        onRestart={vi.fn()}
      />,
    );

    expect(screen.getByText('+80')).toBeInTheDocument();
    expect(screen.getByText('+100')).toBeInTheDocument();
  });

  it('signale le passage de niveau, la série et les succès', () => {
    render(
      <SessionSummary
        summary={summary}
        outcome={outcome}
        saveError={null}
        subjectId="javascript"
        onRestart={vi.fn()}
      />,
    );

    expect(screen.getByText(/Niveau 2/)).toHaveTextContent('nouveau palier');
    expect(screen.getByText(/série de 3 jours/)).toHaveTextContent('record 9');
    expect(screen.getByText('Premier pas')).toBeInTheDocument();
  });

  it("affiche le résumé même quand la progression n'a pas pu être enregistrée", () => {
    render(
      <SessionSummary
        summary={summary}
        outcome={null}
        saveError="QuotaExceededError"
        subjectId="javascript"
        onRestart={vi.fn()}
      />,
    );

    expect(screen.getByText('80 %')).toBeInTheDocument();
    expect(screen.getByText(/pas pu être enregistrée/)).toBeInTheDocument();
    expect(screen.queryByText(/Expérience gagnée/)).not.toBeInTheDocument();
  });

  it('propose de recommencer, de changer de mode ou de sortir', async () => {
    const onRestart = vi.fn();
    render(
      <SessionSummary
        summary={summary}
        outcome={outcome}
        saveError={null}
        subjectId="javascript"
        onRestart={onRestart}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Recommencer' }));
    expect(onRestart).toHaveBeenCalledOnce();

    expect(screen.getByRole('link', { name: 'Changer de mode' })).toHaveAttribute(
      'href',
      '/sujets/javascript',
    );
    expect(screen.getByRole('link', { name: 'Tous les sujets' })).toHaveAttribute('href', '/');
  });
});
