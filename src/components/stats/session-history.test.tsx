import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SessionRecord } from '@/core/types';
import { SessionHistory } from './session-history';

const session: SessionRecord = {
  id: 's1',
  profileId: 'local',
  subjectId: 'javascript',
  mode: 'true-false',
  startedAt: '2026-11-26T10:00:00.000Z',
  endedAt: '2026-11-26T10:06:00.000Z',
  questionIds: ['js.basics.003'],
  correctCount: 5,
  totalCount: 7,
  xpEarned: 70,
};

describe('SessionHistory', () => {
  it("le dit quand il n'y a rien à montrer", () => {
    render(<SessionHistory sessions={[]} />);
    expect(screen.getByText(/Aucune session terminée/)).toBeInTheDocument();
  });

  it('traduit le sujet et le mode en libellés lisibles', () => {
    render(<SessionHistory sessions={[session]} />);

    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('Vrai ou faux')).toBeInTheDocument();
    expect(screen.getByText('5 / 7')).toBeInTheDocument();
    expect(screen.getByText('+70')).toBeInTheDocument();
  });

  it('étiquette chaque cellule pour la vue repliée', () => {
    render(<SessionHistory sessions={[session]} />);
    expect(screen.getByText('5 / 7')).toHaveAttribute('data-label', 'Score');
  });

  it('retombe sur les identifiants pour un sujet supprimé du catalogue', () => {
    render(<SessionHistory sessions={[{ ...session, subjectId: 'cobol' }]} />);
    expect(screen.getByText('cobol')).toBeInTheDocument();
  });
});
