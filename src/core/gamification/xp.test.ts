import { describe, expect, it } from 'vitest';
import { XP_RULES, xpForSession } from './xp';

describe('xpForSession', () => {
  it('compte dix XP par bonne réponse plus le bonus de session', () => {
    const result = xpForSession({ correctCount: 6, totalCount: 10, advancesStreak: false });
    expect(result.total).toBe(6 * XP_RULES.correctAnswer + XP_RULES.sessionCompleted);
    expect(result.lines).toHaveLength(2);
  });

  it('ajoute le bonus de sans-faute', () => {
    const result = xpForSession({ correctCount: 10, totalCount: 10, advancesStreak: false });
    expect(result.lines.map((line) => line.label)).toContain('Sans faute');
    expect(result.total).toBe(
      10 * XP_RULES.correctAnswer + XP_RULES.sessionCompleted + XP_RULES.perfectSession,
    );
  });

  it('ajoute le bonus de série seulement quand la série avance', () => {
    const withStreak = xpForSession({ correctCount: 1, totalCount: 4, advancesStreak: true });
    const withoutStreak = xpForSession({ correctCount: 1, totalCount: 4, advancesStreak: false });
    expect(withStreak.total - withoutStreak.total).toBe(XP_RULES.streakDay);
  });

  it('récompense quand même une session sans aucune bonne réponse', () => {
    const result = xpForSession({ correctCount: 0, totalCount: 5, advancesStreak: false });
    // Terminer une session de révision ratée reste un effort : la décourager
    // irait contre le but du produit.
    expect(result.total).toBe(XP_RULES.sessionCompleted);
    expect(result.lines).toHaveLength(1);
  });

  it('ne donne pas le sans-faute sur une session vide', () => {
    const result = xpForSession({ correctCount: 0, totalCount: 0, advancesStreak: false });
    expect(result.lines.map((line) => line.label)).not.toContain('Sans faute');
  });

  it('accorde le singulier du libellé', () => {
    expect(
      xpForSession({ correctCount: 1, totalCount: 2, advancesStreak: false }).lines[0]?.label,
    ).toBe('1 bonne réponse');
    expect(
      xpForSession({ correctCount: 2, totalCount: 2, advancesStreak: false }).lines[0]?.label,
    ).toBe('2 bonnes réponses');
  });
});
