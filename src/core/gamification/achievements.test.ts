import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, evaluate, type AchievementContext } from './achievements';

function context(overrides: Partial<AchievementContext> = {}): AchievementContext {
  return {
    sessionCount: 1,
    totalCorrect: 0,
    streakCurrent: 1,
    lastSessionPerfect: false,
    subjectMastery: {},
    ...overrides,
  };
}

describe('catalogue de succès', () => {
  it('a des identifiants uniques', () => {
    const ids = ACHIEVEMENTS.map((achievement) => achievement.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('décrit chaque succès', () => {
    for (const achievement of ACHIEVEMENTS) {
      expect(achievement.name.length, achievement.id).toBeGreaterThan(0);
      expect(achievement.description.length, achievement.id).toBeGreaterThan(10);
    }
  });
});

describe('evaluate', () => {
  it('débloque la première session', () => {
    expect(evaluate(context(), [])).toContain('first-session');
  });

  it('ne redonne jamais un succès déjà débloqué', () => {
    expect(evaluate(context(), ['first-session'])).not.toContain('first-session');
  });

  it('débloque aux seuils de bonnes réponses', () => {
    expect(evaluate(context({ totalCorrect: 9 }), [])).not.toContain('correct-10');
    expect(evaluate(context({ totalCorrect: 10 }), [])).toContain('correct-10');
    expect(evaluate(context({ totalCorrect: 100 }), [])).toContain('correct-100');
  });

  it('débloque les paliers de série', () => {
    expect(evaluate(context({ streakCurrent: 6 }), [])).not.toContain('streak-7');
    expect(evaluate(context({ streakCurrent: 7 }), [])).toContain('streak-7');
    expect(evaluate(context({ streakCurrent: 30 }), [])).toContain('streak-30');
  });

  it('débloque le sans-faute sur la session qui vient de finir', () => {
    expect(evaluate(context({ lastSessionPerfect: true }), [])).toContain('perfect-session');
  });

  it("débloque la maîtrise à 80 % des questions d'un sujet", () => {
    expect(evaluate(context({ subjectMastery: { javascript: 0.79 } }), [])).not.toContain(
      'subject-mastery',
    );
    expect(evaluate(context({ subjectMastery: { javascript: 0.8 } }), [])).toContain(
      'subject-mastery',
    );
  });

  it('peut en débloquer plusieurs à la fois', () => {
    const unlocked = evaluate(
      context({ totalCorrect: 10, lastSessionPerfect: true, streakCurrent: 7 }),
      [],
    );
    expect(unlocked).toEqual(
      expect.arrayContaining(['first-session', 'correct-10', 'perfect-session', 'streak-7']),
    );
  });
});
