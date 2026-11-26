import type { ReactNode } from 'react';

/**
 * Rend une chaîne de contenu en transformant les portions entre `backticks` en
 * `<code>`.
 *
 * Les fichiers de contenu sont du TypeScript, pas du Markdown, et embarquer un
 * pipeline Markdown pour styler des identifiants serait une dépendance
 * disproportionnée. C'est la seule syntaxe en ligne utilisée par les contenus,
 * et elle est indispensable ici : `Promise.all` dans une phrase n'est pas la
 * même affirmation que les mêmes mots en prose.
 *
 * Un backtick non apparié est rendu littéralement plutôt que d'avaler la suite
 * du paragraphe : une faute de frappe dans un fichier de contenu dégrade en
 * backticks visibles, pas en phrase mutilée.
 */
export function RichText({ children }: { children: string }): ReactNode {
  const parts = children.split('`');

  // Un nombre pair de segments signale un backtick orphelin : on rend tel quel.
  if (parts.length === 1 || parts.length % 2 === 0) {
    return children;
  }

  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-[0.9em] text-accent-text dark:text-accent-text">
        {part}
      </code>
    ) : (
      part
    ),
  );
}
