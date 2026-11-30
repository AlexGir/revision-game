import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WeakConcept } from '@/features/use-weak-concepts';
import { WeakConcepts } from './weak-concepts';

const state: { concepts: WeakConcept[] } = { concepts: [] };

vi.mock('@/features/use-weak-concepts', () => ({
  useWeakConcepts: () => ({ status: 'ready', concepts: state.concepts }),
}));

function concept(overrides: Partial<WeakConcept> = {}): WeakConcept {
  return {
    conceptId: 'node.phases',
    name: 'Phases de la boucle',
    subjectId: 'nodejs',
    subjectName: 'Node.js',
    answered: 4,
    correct: 1,
    accuracy: 25,
    questionsSeen: 2,
    lastAnsweredAt: '2026-11-30T10:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => {
  state.concepts = [];
});

describe('WeakConcepts', () => {
  it("dit qu'il n'y a rien à revoir, et à quelle condition une notion le devient", () => {
    render(<WeakConcepts />);
    expect(screen.getByText(/Aucune notion en dessous du seuil/)).toBeInTheDocument();
    expect(screen.getByText(/deux réponses/)).toBeInTheDocument();
  });

  it('nomme la notion, son sujet et son taux de réussite', () => {
    state.concepts = [concept()];
    render(<WeakConcepts />);

    expect(screen.getByText('Phases de la boucle')).toBeInTheDocument();
    expect(screen.getByText('Node.js')).toBeInTheDocument();
    expect(screen.getByText(/1 \/ 4 réussies · 25 %/)).toBeInTheDocument();
  });

  it('mène à la session ciblée du sujet concerné', () => {
    state.concepts = [concept(), concept({ conceptId: 'es.ser-estar', subjectId: 'spanish' })];
    render(<WeakConcepts />);

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/sujets/nodejs/lacunes');
    expect(links[1]).toHaveAttribute('href', '/sujets/spanish/lacunes');
  });

  it("expose la progression de chaque notion aux lecteurs d'écran", () => {
    state.concepts = [concept()];
    render(<WeakConcepts />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '1');
    expect(bar).toHaveAttribute('aria-valuemax', '4');
  });
});
