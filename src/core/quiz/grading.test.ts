import { describe, expect, it } from 'vitest';
import { mcQuestion, tfQuestion } from '../test-support';
import { AnswerFormatMismatchError, formatsForMode, grade } from './grading';

describe('grade', () => {
  it("valide la bonne proposition d'un QCM", () => {
    const question = mcQuestion('q1', { correctChoiceId: 'c' });
    expect(grade(question, { format: 'multiple-choice', choiceId: 'c' })).toEqual({
      correct: true,
      expected: 'c',
    });
  });

  it('refuse une mauvaise proposition et dit laquelle était attendue', () => {
    const question = mcQuestion('q1', { correctChoiceId: 'c' });
    expect(grade(question, { format: 'multiple-choice', choiceId: 'a' })).toEqual({
      correct: false,
      expected: 'c',
    });
  });

  it('corrige une affirmation vraie', () => {
    const question = tfQuestion('q2', { answer: true });
    expect(grade(question, { format: 'true-false', value: true }).correct).toBe(true);
    expect(grade(question, { format: 'true-false', value: false })).toEqual({
      correct: false,
      expected: 'Vrai',
    });
  });

  it('corrige une affirmation fausse', () => {
    const question = tfQuestion('q3', { answer: false });
    expect(grade(question, { format: 'true-false', value: false }).correct).toBe(true);
    expect(grade(question, { format: 'true-false', value: true }).expected).toBe('Faux');
  });

  it('rejette une réponse du mauvais format', () => {
    expect(() => grade(mcQuestion('q1'), { format: 'true-false', value: true })).toThrowError(
      AnswerFormatMismatchError,
    );
  });
});

describe('formatsForMode', () => {
  it('fait correspondre un mode de révision aux formats de questions posées', () => {
    expect(formatsForMode('quiz')).toEqual(['multiple-choice']);
    expect(formatsForMode('true-false')).toEqual(['true-false']);
  });
});
