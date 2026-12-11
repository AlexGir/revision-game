import type { Subject, SubjectCategory } from './types';
import { ai } from './subjects/ai/subject';
import { docker } from './subjects/docker/subject';
import { express } from './subjects/express/subject';
import { javascript } from './subjects/javascript/subject';
import { network } from './subjects/network/subject';
import { nodejs } from './subjects/nodejs/subject';
import { rendering } from './subjects/rendering/subject';
import { spanish } from './subjects/spanish/subject';
import { tanstack } from './subjects/tanstack/subject';
import { typescript } from './subjects/typescript/subject';

/**
 * Catalogue des sujets : le seul fichier à modifier pour en ajouter un.
 *
 * Marche à suivre : créer `subjects/<sujet>/subject.ts` avec ses métadonnées,
 * un fichier par chapitre, puis importer le sujet ici. Aucune modification du
 * moteur de révision, des écrans ou du stockage n'est nécessaire.
 */
export const subjects: Subject[] = [
  javascript,
  typescript,
  rendering,
  tanstack,
  nodejs,
  express,
  network,
  docker,
  ai,
  spanish,
];

/** Libellés et ordre d'affichage des catégories de l'écran de sélection. */
export const CATEGORY_LABELS: Record<SubjectCategory, string> = {
  development: 'Développement',
  languages: 'Langues',
  'project-management': 'Gestion de projet',
  design: 'Design',
  other: 'Autres domaines',
};

export const CATEGORY_ORDER: SubjectCategory[] = [
  'development',
  'languages',
  'project-management',
  'design',
  'other',
];

export interface SubjectGroup {
  category: SubjectCategory;
  label: string;
  subjects: Subject[];
}

/** Sujets regroupés par catégorie, dans l'ordre d'affichage, catégories vides exclues. */
export function groupByCategory(list: Subject[] = subjects): SubjectGroup[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    subjects: list.filter((subject) => subject.category === category),
  })).filter((group) => group.subjects.length > 0);
}

/** Nombre de questions d'un sujet, dérivé plutôt que stocké : il ne peut pas mentir. */
export function questionCount(subject: Subject): number {
  return subject.chapters.reduce((total, chapter) => total + chapter.questions.length, 0);
}
