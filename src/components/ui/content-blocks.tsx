import type { CalloutBlock, ContentBlock } from '@/content/types';
import { CodeBlock } from './code-block';
import { RichText } from './rich-text';

/**
 * Rendu d'une suite de blocs de contenu : énoncés enrichis et corrections.
 *
 * Le `switch` est exhaustif et se termine par un `never` : ajouter un type de
 * bloc au schéma casse la compilation ici, et seulement ici. C'est tout ce
 * que coûte l'extension du format pédagogique.
 */

const CALLOUT_STYLES: Record<CalloutBlock['variant'], { label: string; className: string }> = {
  tip: { label: 'À retenir', className: 'border-accent-text dark:border-accent' },
  warning: { label: 'Attention', className: 'border-ink-3' },
  mistake: { label: 'Erreur fréquente', className: 'border-danger' },
};

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="my-4 leading-relaxed">
          <RichText>{block.text}</RichText>
        </p>
      );

    case 'heading':
      return block.level === 3 ? (
        <h3 className="display-sm mt-8 mb-3 font-display">{block.text}</h3>
      ) : (
        <h4 className="mt-6 mb-2 font-semibold">{block.text}</h4>
      );

    case 'list': {
      const items = block.items.map((item, index) => (
        <li key={index} className="leading-relaxed">
          <RichText>{item}</RichText>
        </li>
      ));
      return block.ordered ? (
        <ol className="my-4 list-decimal space-y-2 pl-5 marker:font-mono marker:text-muted">
          {items}
        </ol>
      ) : (
        <ul className="my-4 list-disc space-y-2 pl-5 marker:text-accent">{items}</ul>
      );
    }

    case 'code':
      return <CodeBlock block={block} />;

    case 'table':
      return (
        <div className="content-table my-5 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="eyebrow border-b-2 border-rule py-2 pr-4 text-left text-muted"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border last:border-b-0">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      // Sous 640px le tableau devient une suite de blocs, et
                      // chaque cellule est introduite par son en-tête via
                      // `data-label` (voir globals.css).
                      data-label={block.headers[cellIndex] ?? ''}
                      className="py-2.5 pr-4 align-top leading-relaxed"
                    >
                      <RichText>{cell}</RichText>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'callout': {
      const style = CALLOUT_STYLES[block.variant];
      return (
        <aside className={`my-5 border-l-2 bg-surface px-4 py-3 ${style.className}`}>
          <p className="eyebrow mb-1.5 text-muted">{style.label}</p>
          <p className="leading-relaxed">
            <RichText>{block.text}</RichText>
          </p>
        </aside>
      );
    }

    case 'link':
      return (
        <p className="my-4">
          <a
            href={block.href}
            target="_blank"
            rel="noreferrer"
            className="text-accent-text underline underline-offset-4 dark:text-accent"
          >
            {block.label} ↗
          </a>
        </p>
      );

    case 'image':
      return (
        <figure className="my-5">
          {/*
            `<img>` et non `next/image` : les illustrations pédagogiques sont
            des fichiers statiques déjà dimensionnés et servis depuis
            `public/`, donc l'optimiseur n'a rien à optimiser. Le portfolio
            fait le même choix pour ses planches.
          */}
          <img
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            loading="lazy"
            decoding="async"
            className="w-full border border-border"
          />
          {block.caption ? (
            <figcaption className="mt-2 text-sm text-muted">{block.caption}</figcaption>
          ) : null}
        </figure>
      );

    default: {
      const exhaustive: never = block;
      throw new Error(`Bloc de contenu non géré : ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}
