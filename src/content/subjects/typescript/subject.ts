import type { Subject } from '../../types';
import { generics } from './generics';
import { narrowing } from './narrowing';
import { practice } from './practice';
import { system } from './system';

/**
 * Métadonnées du sujet TypeScript.
 *
 * Premiers chapitres à dix questions : vingt notions, deux formulations
 * chacune. Le passage de huit à dix questions par chapitre ne change rien au
 * principe, seulement le nombre de notions couvertes.
 */
export const typescript: Subject = {
  id: 'typescript',
  idPrefix: 'ts',
  name: 'TypeScript',
  description: "Typage structurel, affinage, génériques, et la frontière avec l'exécution.",
  category: 'development',
  monogram: 'TS',
  ink: 2,
  version: 1,
  concepts: [
    { id: 'ts.structural', name: 'Typage structurel' },
    { id: 'ts.any-unknown-never', name: 'any, unknown et never' },
    { id: 'ts.union-intersection', name: 'Unions et intersections' },
    { id: 'ts.literal-widening', name: 'Littéraux et élargissement' },
    { id: 'ts.type-vs-interface', name: 'type ou interface' },
    { id: 'ts.narrowing', name: 'Affinage par le flux' },
    { id: 'ts.discriminated-unions', name: 'Unions discriminées' },
    { id: 'ts.type-guards', name: 'Prédicats de type' },
    { id: 'ts.nullish', name: 'null, undefined et valeurs par défaut' },
    { id: 'ts.exhaustiveness', name: 'Exhaustivité' },
    { id: 'ts.generics', name: 'Génériques et contraintes' },
    { id: 'ts.utility-types', name: 'Types utilitaires' },
    { id: 'ts.conditional-types', name: 'Types conditionnels' },
    { id: 'ts.mapped-types', name: 'Types mappés' },
    { id: 'ts.template-literals', name: 'Littéraux de gabarit' },
    { id: 'ts.satisfies', name: 'satisfies' },
    { id: 'ts.assertions', name: 'Assertions de type' },
    { id: 'ts.strict-flags', name: 'Drapeaux de rigueur' },
    { id: 'ts.runtime-boundary', name: "Frontière avec l'exécution" },
    { id: 'ts.declarations', name: 'Fichiers de déclaration' },
  ],
  chapters: [system, narrowing, generics, practice],
};
