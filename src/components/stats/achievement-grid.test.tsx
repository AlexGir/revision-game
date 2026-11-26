import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, findAchievement } from '@/core/gamification/achievements';
import { progressSnapshot } from '@/core/test-support';
import { AchievementGrid } from './achievement-grid';

describe('AchievementGrid', () => {
  it('montre tous les succès, verrouillés compris', () => {
    render(<AchievementGrid snapshot={progressSnapshot()} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(ACHIEVEMENTS.length);
    expect(screen.getAllByText('À débloquer')).toHaveLength(ACHIEVEMENTS.length);
  });

  it('date les succès débloqués', () => {
    const definition = findAchievement('first-session');
    expect(definition).toBeDefined();

    render(
      <AchievementGrid
        snapshot={progressSnapshot({
          unlocked: [{ definition: definition!, unlockedAt: '2026-11-26T10:00:00.000Z' }],
        })}
      />,
    );

    const item = screen.getByText('Premier pas').closest('li');
    expect(item).not.toBeNull();
    expect(within(item!).getByText(/Débloqué le/)).toHaveTextContent('2026');
  });
});
