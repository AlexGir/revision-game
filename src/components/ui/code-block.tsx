import type { CodeBlock as CodeBlockData } from '@/content/types';
import { RichText } from './rich-text';

/**
 * Extrait de code dans un énoncé ou une correction.
 *
 * Pas de coloration syntaxique, comme sur le portfolio : colorer une dizaine
 * de lignes ne vaut pas d'embarquer un analyseur et un thème chez chaque
 * visiteur. Le `<pre>` garde le code sélectionnable et copiable, et il reste
 * lisible sans CSS. Si la lecture en souffre quand les contenus grossiront,
 * la bonne réponse sera Shiki au rendu serveur, pas une bibliothèque cliente.
 *
 * `<figure>` plutôt qu'un bloc nu : la légende dit quoi regarder, et ce lien
 * doit survivre pour un lecteur d'écran.
 */
export function CodeBlock({ block }: { block: CodeBlockData }) {
  return (
    <figure className="my-5 border border-border bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border px-4 py-2.5">
        <span className="eyebrow text-accent-text dark:text-accent">
          {block.filename ?? 'Exemple'}
        </span>
        <span className="font-mono text-[0.6875rem] text-muted">{block.language}</span>
      </figcaption>

      <div className="overflow-x-auto px-4 py-4">
        <pre className="font-mono text-[0.8125rem] leading-relaxed">
          <code>{block.code}</code>
        </pre>
      </div>

      {block.caption ? (
        <figcaption className="border-t border-border px-4 py-2.5 text-sm leading-relaxed text-muted">
          <RichText>{block.caption}</RichText>
        </figcaption>
      ) : null}
    </figure>
  );
}
