import type { Subject } from '../../types';
import { fundamentals } from './fundamentals';
import { practice } from './practice';

/**
 * Métadonnées du sujet Développement assisté par IA.
 *
 * Volontairement sans nom de produit ni de modèle : les capacités changent
 * tous les trimestres, les propriétés de fonctionnement et les garde-fous de
 * méthode non. Une question qui nommerait un modèle serait fausse dans six
 * mois sans que personne s'en aperçoive.
 */
export const ai: Subject = {
  id: 'developpement-ia',
  idPrefix: 'ai',
  name: 'Développement assisté par IA',
  description: 'Ce que fait réellement le modèle, et la méthode qui rend son résultat vérifiable.',
  category: 'development',
  monogram: 'IA',
  ink: 4,
  version: 1,
  concepts: [
    { id: 'ai.context', name: 'Contexte et mémoire' },
    { id: 'ai.nondeterminism', name: 'Variabilité des réponses' },
    { id: 'ai.hallucination', name: 'Erreurs plausibles' },
    { id: 'ai.instructions', name: 'Instructions de projet' },
    { id: 'ai.cutoff', name: 'Date de coupure et versions' },
    { id: 'ai.review', name: 'Relire le code produit' },
    { id: 'ai.tests', name: 'Tests comme contrat' },
    { id: 'ai.scope', name: 'Périmètre des demandes' },
    { id: 'ai.secrets', name: 'Secrets et données' },
    { id: 'ai.leverage', name: 'Où est le gain' },
  ],
  chapters: [fundamentals, practice],
};
