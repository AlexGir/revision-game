import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SessionEntry } from '@/core/quiz/session';
import { mcQuestion, ref, tfQuestion } from '@/core/test-support';
import { AnswerFeedback } from './answer-feedback';

function entry(overrides: Partial<SessionEntry> = {}): SessionEntry {
  return {
    ref: ref(
      mcQuestion('js.basics.001', {
        correctChoiceId: 'b',
        choices: [
          { id: 'a', text: 'Première' },
          { id: 'b', text: 'Deuxième' },
          { id: 'c', text: 'Troisième' },
          { id: 'd', text: 'Quatrième' },
        ],
        explanation: [
          { type: 'paragraph', text: 'Parce que `Promise.all` rejette au premier échec.' },
          { type: 'callout', variant: 'mistake', text: 'Confondre avec `allSettled`.' },
        ],
      }),
    ),
    answer: { format: 'multiple-choice', choiceId: 'b' },
    correct: true,
    ...overrides,
  };
}

describe('AnswerFeedback', () => {
  it('félicite une bonne réponse sans rappeler la solution', () => {
    render(<AnswerFeedback entry={entry()} isLast={false} onNext={vi.fn()} />);

    expect(screen.getByText('Bonne réponse')).toBeInTheDocument();
    expect(screen.queryByText(/Réponse attendue/)).not.toBeInTheDocument();
  });

  it('rappelle la réponse attendue après une erreur', () => {
    render(
      <AnswerFeedback
        entry={entry({ answer: { format: 'multiple-choice', choiceId: 'a' }, correct: false })}
        isLast={false}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByText('Pas tout à fait')).toBeInTheDocument();
    expect(screen.getByText(/Réponse attendue/)).toHaveTextContent('Deuxième');
  });

  it('rend « Vrai » ou « Faux » pour une affirmation', () => {
    render(
      <AnswerFeedback
        entry={{
          ref: ref(tfQuestion('js.basics.002', { answer: false })),
          answer: { format: 'true-false', value: true },
          correct: false,
        }}
        isLast={false}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByText(/Réponse attendue/)).toHaveTextContent('Faux');
  });

  it("déroule l'explication, blocs compris", () => {
    render(<AnswerFeedback entry={entry()} isLast={false} onNext={vi.fn()} />);

    expect(screen.getByText(/rejette au premier échec/)).toBeInTheDocument();
    expect(screen.getByText('Erreur fréquente')).toBeInTheDocument();
  });

  it('annonce la dernière question autrement et passe à la suite', async () => {
    const onNext = vi.fn();
    render(<AnswerFeedback entry={entry()} isLast onNext={onNext} />);

    const button = screen.getByRole('button', { name: /Voir le résultat/ });
    await userEvent.click(button);
    expect(onNext).toHaveBeenCalledOnce();
  });

  it('déplace le focus sur le verdict', () => {
    render(<AnswerFeedback entry={entry()} isLast={false} onNext={vi.fn()} />);
    expect(screen.getByText('Bonne réponse')).toHaveFocus();
  });
});
