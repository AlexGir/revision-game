import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { mcQuestion, tfQuestion } from '@/core/test-support';
import { useAnswerShortcuts } from './use-answer-shortcuts';

function press(key: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
}

function setup(
  question: Parameters<typeof useAnswerShortcuts>[0]['question'],
  phase: 'answering' | 'feedback',
) {
  const onAnswer = vi.fn();
  const onNext = vi.fn();
  const view = renderHook(() => useAnswerShortcuts({ question, phase, onAnswer, onNext }));
  return { onAnswer, onNext, view };
}

const quiz = mcQuestion('js.basics.001', {
  choices: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
    { id: 'c', text: 'C' },
    { id: 'd', text: 'D' },
  ],
});

describe('useAnswerShortcuts', () => {
  it('répond à un QCM avec les chiffres', () => {
    const { onAnswer } = setup(quiz, 'answering');
    press('3');
    expect(onAnswer).toHaveBeenCalledWith({ format: 'multiple-choice', choiceId: 'c' });
  });

  it('accepte aussi les lettres affichées sur les propositions', () => {
    const { onAnswer } = setup(quiz, 'answering');
    press('B');
    expect(onAnswer).toHaveBeenCalledWith({ format: 'multiple-choice', choiceId: 'b' });
  });

  it('ignore une touche qui ne désigne aucune proposition', () => {
    const { onAnswer } = setup(quiz, 'answering');
    press('7');
    press('z');
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it('répond vrai ou faux avec V et F', () => {
    const { onAnswer } = setup(tfQuestion('js.basics.003'), 'answering');
    press('v');
    press('f');
    expect(onAnswer).toHaveBeenNthCalledWith(1, { format: 'true-false', value: true });
    expect(onAnswer).toHaveBeenNthCalledWith(2, { format: 'true-false', value: false });
  });

  it('ne répond plus une fois la correction affichée', () => {
    const { onAnswer, onNext } = setup(quiz, 'feedback');
    press('1');
    expect(onAnswer).not.toHaveBeenCalled();

    press('Enter');
    expect(onNext).toHaveBeenCalledOnce();
  });

  it("n'avance pas tant que la question est ouverte", () => {
    const { onNext } = setup(quiz, 'answering');
    press('Enter');
    expect(onNext).not.toHaveBeenCalled();
  });

  it('laisse les raccourcis du navigateur tranquilles', () => {
    const { onAnswer } = setup(quiz, 'answering');
    press('1', { ctrlKey: true });
    press('1', { metaKey: true });
    press('1', { altKey: true });
    expect(onAnswer).not.toHaveBeenCalled();
  });

  it('ignore les frappes dans un champ de saisie', () => {
    const input = document.createElement('input');
    document.body.append(input);
    input.focus();

    const { onAnswer } = setup(quiz, 'answering');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));

    expect(onAnswer).not.toHaveBeenCalled();
    input.remove();
  });

  it("ne fait rien s'il n'y a pas de question", () => {
    const { onAnswer, onNext } = setup(null, 'answering');
    press('1');
    press('Enter');
    expect(onAnswer).not.toHaveBeenCalled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('retire son écouteur au démontage', () => {
    const { onAnswer, view } = setup(quiz, 'answering');
    view.unmount();
    press('1');
    expect(onAnswer).not.toHaveBeenCalled();
  });
});
