/**
 * Règles d'attribution des XP, centralisées ici et nulle part ailleurs.
 *
 * Elles renvoient un détail ligne par ligne plutôt qu'un total : l'écran de
 * fin de session peut alors montrer *pourquoi* le gain est ce qu'il est, ce
 * qui est la moitié de l'intérêt d'un système de points.
 */

export const XP_RULES = {
  /** Par bonne réponse. */
  correctAnswer: 10,
  /** Pour avoir terminé la session, quel que soit le score. */
  sessionCompleted: 20,
  /** Bonus de sans-faute, en plus du reste. */
  perfectSession: 25,
  /** Première session du jour, qui fait avancer la série. */
  streakDay: 15,
} as const;

export interface XpLine {
  label: string;
  amount: number;
}

export interface XpBreakdown {
  lines: XpLine[];
  total: number;
}

export interface XpInput {
  correctCount: number;
  totalCount: number;
  /** Vrai si cette session fait avancer la série du jour. */
  advancesStreak: boolean;
}

export function xpForSession(input: XpInput): XpBreakdown {
  const lines: XpLine[] = [];

  if (input.correctCount > 0) {
    lines.push({
      label: `${input.correctCount} bonne${input.correctCount > 1 ? 's' : ''} réponse${
        input.correctCount > 1 ? 's' : ''
      }`,
      amount: input.correctCount * XP_RULES.correctAnswer,
    });
  }

  // Pas « session terminée » : c'est déjà le titre de l'écran de fin, et deux
  // fois la même phrase sur un écran le rend illisible.
  lines.push({ label: 'Aller au bout', amount: XP_RULES.sessionCompleted });

  if (input.totalCount > 0 && input.correctCount === input.totalCount) {
    lines.push({ label: 'Sans faute', amount: XP_RULES.perfectSession });
  }

  if (input.advancesStreak) {
    lines.push({ label: 'Série du jour', amount: XP_RULES.streakDay });
  }

  return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}
