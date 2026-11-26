import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ContentBlock } from '@/content/types';
import { ContentBlocks } from './content-blocks';

describe('ContentBlocks', () => {
  it('rend chaque type de bloc', () => {
    const blocks: ContentBlock[] = [
      { type: 'heading', level: 3, text: 'Pourquoi' },
      { type: 'paragraph', text: 'Le type de `null` est un bug historique.' },
      { type: 'list', ordered: false, items: ['Premier point', 'Deuxième point'] },
      { type: 'code', language: 'javascript', code: 'typeof null;', filename: 'exemple.js' },
      {
        type: 'table',
        headers: ['Opérateur', 'Comportement'],
        rows: [['==', 'convertit']],
      },
      { type: 'callout', variant: 'tip', text: 'Préfère `===`.' },
      { type: 'link', href: 'https://developer.mozilla.org', label: 'MDN' },
    ];

    render(<ContentBlocks blocks={blocks} />);

    expect(screen.getByRole('heading', { level: 3, name: 'Pourquoi' })).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('typeof null;')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Opérateur' })).toBeInTheDocument();
    expect(screen.getByText('À retenir')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /MDN/ })).toHaveAttribute(
      'href',
      'https://developer.mozilla.org',
    );
  });

  it('transforme les backticks en code', () => {
    render(<ContentBlocks blocks={[{ type: 'paragraph', text: 'Utilise `Number.isNaN`.' }]} />);
    const code = screen.getByText('Number.isNaN');
    expect(code.tagName).toBe('CODE');
  });

  it('étiquette chaque cellule de tableau pour la vue mobile', () => {
    render(
      <ContentBlocks
        blocks={[
          {
            type: 'table',
            headers: ['Combinateur', 'Rejette quand'],
            rows: [['Promise.all', 'la première échoue']],
          },
        ]}
      />,
    );

    // Sous 640px le tableau devient une suite de blocs, et `data-label` est ce
    // qui réintroduit le nom de la colonne devant chaque valeur.
    expect(screen.getByText('la première échoue')).toHaveAttribute('data-label', 'Rejette quand');
  });

  it('nomme une illustration par son texte alternatif', () => {
    render(
      <ContentBlocks
        blocks={[
          {
            type: 'image',
            src: '/schemas/boucle.png',
            alt: 'La boucle événementielle',
            width: 800,
            height: 400,
          },
        ]}
      />,
    );

    expect(screen.getByRole('img', { name: 'La boucle événementielle' })).toBeInTheDocument();
  });
});
