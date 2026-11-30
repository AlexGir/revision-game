import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WeakConcept } from '@/features/use-weak-concepts';
import { ReviewCallout } from './review-callout';

const state: { concepts: WeakConcept[] } = { concepts: [] };

vi.mock('@/features/use-weak-concepts', () => ({
  useWeakConcepts: () => ({ status: 'ready', concepts: state.concepts }),
}));

function concept(name: string, conceptId: string): WeakConcept {
  return {
    conceptId,
    name,
    subjectId: 'nodejs',
    subjectName: 'Node.js',
    answered: 3,
    correct: 1,
    accuracy: 33,
    questionsSeen: 2,
    lastAnsweredAt: '2026-11-30T10:00:00.000Z',
  };
}

beforeEach(() => {
  state.concepts = [];
});

describe('ReviewCallout', () => {
  it("ne rend rien quand il n'y a pas de lacune", () => {
    const { container } = render(<ReviewCallout subjectId="nodejs" />);
    // Un bouton « révise tes lacunes » vide une fois sur deux cesse d'être lu.
    expect(container).toBeEmptyDOMElement();
  });

  it('annonce le nombre de notions et mène à la session ciblée', () => {
    state.concepts = [concept('Phases de la boucle', 'node.phases')];
    render(<ReviewCallout subjectId="nodejs" />);

    expect(screen.getByText('1 notion à revoir')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/sujets/nodejs/lacunes');
  });

  it('nomme les trois premières notions et compte le reste', () => {
    state.concepts = [
      concept('Phases de la boucle', 'node.phases'),
      concept('Contre-pression', 'node.backpressure'),
      concept('Buffers et encodages', 'node.buffers'),
      concept('Signaux', 'node.signals'),
      concept('Semver', 'node.semver'),
    ];
    render(<ReviewCallout subjectId="nodejs" />);

    expect(screen.getByText('5 notions à revoir')).toBeInTheDocument();
    expect(
      screen.getByText(/Phases de la boucle, Contre-pression, Buffers et encodages/),
    ).toHaveTextContent('et 2 autres');
  });
});
