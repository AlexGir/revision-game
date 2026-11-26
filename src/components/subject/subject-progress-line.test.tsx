import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { progressSnapshot } from '@/core/test-support';
import type { ProgressSnapshot } from '@/core/progress-snapshot';
import { SubjectProgressLine } from './subject-progress-line';

/**
 * Le contexte de progression lit IndexedDB : il est remplacé ici, pour tester
 * l'affichage et non le stockage, qui a ses propres tests.
 */
const state: { status: 'loading' | 'ready' | 'unavailable'; snapshot: ProgressSnapshot | null } = {
  status: 'ready',
  snapshot: null,
};

vi.mock('@/features/progress-context', () => ({
  useProgress: () => ({ ...state, reload: vi.fn() }),
}));

beforeEach(() => {
  state.status = 'ready';
  state.snapshot = null;
});

describe('SubjectProgressLine', () => {
  it('ne rend rien tant que la progression est en cours de lecture', () => {
    state.status = 'loading';
    const { container } = render(<SubjectProgressLine subjectId="javascript" total={16} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('ne rend rien si le stockage est indisponible', () => {
    state.status = 'unavailable';
    const { container } = render(<SubjectProgressLine subjectId="javascript" total={16} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('annonce un sujet jamais révisé', () => {
    state.snapshot = progressSnapshot();
    render(<SubjectProgressLine subjectId="javascript" total={16} />);
    expect(screen.getByText('Jamais révisé')).toBeInTheDocument();
  });

  it('compte les questions réussies, pas les bonnes réponses', () => {
    state.snapshot = progressSnapshot({
      stats: {
        answered: 9,
        correct: 6,
        accuracy: 67,
        sessionCount: 2,
        bySubject: [
          {
            subjectId: 'javascript',
            answered: 9,
            correct: 6,
            accuracy: 67,
            questionsSeen: 5,
            questionsCorrect: 4,
          },
        ],
      },
    });

    render(<SubjectProgressLine subjectId="javascript" total={16} />);

    expect(screen.getByText(/4 \/ 16 réussies/)).toHaveTextContent('67 % de bonnes réponses');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4');
  });
});
