import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mcQuestion } from '@/core/test-support';
import { ChoiceList } from './choice-list';

const question = mcQuestion('js.basics.001', {
  correctChoiceId: 'b',
  choices: [
    { id: 'a', text: 'Première' },
    { id: 'b', text: 'Deuxième' },
    { id: 'c', text: 'Troisième' },
    { id: 'd', text: 'Quatrième' },
  ],
});

describe('ChoiceList', () => {
  it('affiche les quatre propositions, actives', () => {
    render(<ChoiceList question={question} answer={undefined} onAnswer={vi.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4);
    expect(buttons.every((button) => !button.hasAttribute('disabled'))).toBe(true);
  });

  it('remonte la proposition choisie', async () => {
    const onAnswer = vi.fn();
    render(<ChoiceList question={question} answer={undefined} onAnswer={onAnswer} />);

    await userEvent.click(screen.getByRole('button', { name: /Troisième/ }));

    expect(onAnswer).toHaveBeenCalledWith({ format: 'multiple-choice', choiceId: 'c' });
  });

  it('verrouille les propositions une fois la réponse donnée', () => {
    render(
      <ChoiceList
        question={question}
        answer={{ format: 'multiple-choice', choiceId: 'c' }}
        onAnswer={vi.fn()}
      />,
    );

    // Un double clic ou un retour en arrière ne doit pas pouvoir changer la
    // réponse : le verrou est dans le composant et dans le réducteur.
    expect(screen.getAllByRole('button').every((button) => button.hasAttribute('disabled'))).toBe(
      true,
    );
  });

  it("annonce la bonne réponse et l'erreur autrement que par la couleur", () => {
    render(
      <ChoiceList
        question={question}
        answer={{ format: 'multiple-choice', choiceId: 'c' }}
        onAnswer={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /Deuxième/ })).toHaveTextContent('Bonne réponse');
    expect(screen.getByRole('button', { name: /Troisième/ })).toHaveTextContent(
      'Votre réponse, incorrecte',
    );
    expect(screen.getByRole('button', { name: /Première/ })).not.toHaveTextContent('réponse');
  });
});
