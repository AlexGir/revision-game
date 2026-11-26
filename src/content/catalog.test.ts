import { describe, expect, it } from 'vitest';
import { groupByCategory, questionCount, subjects } from './catalog';
import { catalogSchema } from './schemas';

/**
 * Validation des contenus pédagogiques.
 *
 * C'est ici que les schémas Zod servent : une erreur de structure, un
 * identifiant dupliqué, une bonne réponse manquante ou un format invalide
 * échouent en CI, et pas chez l'utilisateur. Ce test est la raison pour
 * laquelle la validation ne tourne pas au runtime.
 */

describe('catalogue', () => {
  it('respecte le schéma de contenu', () => {
    const result = catalogSchema.safeParse(subjects);
    // Message lisible plutôt qu'un dump complet du catalogue en cas d'échec.
    expect(result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))).toEqual(
      [],
    );
  });

  it("n'a pas d'identifiant de sujet dupliqué", () => {
    const ids = subjects.map((subject) => subject.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("n'a pas d'identifiant de chapitre dupliqué dans un sujet", () => {
    for (const subject of subjects) {
      const ids = subject.chapters.map((chapter) => chapter.id);
      expect(new Set(ids).size, `sujet ${subject.id}`).toBe(ids.length);
    }
  });

  it("n'a aucun identifiant de question dupliqué, tous sujets confondus", () => {
    const ids = subjects.flatMap((subject) =>
      subject.chapters.flatMap((chapter) => chapter.questions.map((question) => question.id)),
    );
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect(duplicates).toEqual([]);
  });

  it('nomme chaque question `<sujet>.<chapitre>.<numéro>`', () => {
    // La convention rend un identifiant lisible dans l'historique et dans un
    // export de données, et elle évite qu'une question change de sujet par
    // copier-coller sans que personne le voie.
    const subjectPrefix: Record<string, string> = { javascript: 'js', spanish: 'es' };
    for (const subject of subjects) {
      const prefix = subjectPrefix[subject.id] ?? subject.id;
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          expect(question.id, `question ${question.id}`).toMatch(
            new RegExp(`^${prefix}\\.${chapter.id}\\.\\d{3}$`),
          );
        }
      }
    }
  });

  it('propose exactement quatre réponses dont une seule correcte en QCM', () => {
    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          if (question.format !== 'multiple-choice') continue;
          expect(question.choices, `question ${question.id}`).toHaveLength(4);
          const matching = question.choices.filter(
            (choice) => choice.id === question.correctChoiceId,
          );
          expect(matching, `question ${question.id}`).toHaveLength(1);
        }
      }
    }
  });

  it('aligne les tableaux de contenu sur leurs en-têtes', () => {
    // Invariant sorti du schéma : `z.discriminatedUnion` refuse un membre
    // affiné par `.refine`, donc la vérification vit ici.
    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          const blocks = [...(question.context ?? []), ...question.explanation];
          for (const block of blocks) {
            if (block.type !== 'table') continue;
            for (const row of block.rows) {
              expect(row.length, `question ${question.id}`).toBe(block.headers.length);
            }
          }
        }
      }
    }
  });

  it('explique chaque question', () => {
    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          expect(question.explanation.length, `question ${question.id}`).toBeGreaterThan(0);
          const prose = question.explanation
            .map((block) => ('text' in block ? block.text : ''))
            .join(' ');
          // Une correction qui dit seulement « faux » n'apprend rien.
          expect(prose.length, `question ${question.id}`).toBeGreaterThan(80);
        }
      }
    }
  });

  it('offre les deux formats pour chaque sujet proposé en mode quiz et vrai/faux', () => {
    // Les deux modes sont offerts pour tous les sujets : un sujet sans
    // question d'un format laisserait un mode vide à l'écran 2.
    for (const subject of subjects) {
      const formats = new Set(
        subject.chapters.flatMap((chapter) => chapter.questions.map((question) => question.format)),
      );
      expect([...formats].sort(), `sujet ${subject.id}`).toEqual(['multiple-choice', 'true-false']);
    }
  });

  it('compte les questions depuis les chapitres', () => {
    for (const subject of subjects) {
      const manual = subject.chapters.reduce(
        (total, chapter) => total + chapter.questions.length,
        0,
      );
      expect(questionCount(subject)).toBe(manual);
    }
  });

  it('regroupe les sujets par catégorie sans en perdre', () => {
    const grouped = groupByCategory();
    const total = grouped.reduce((count, group) => count + group.subjects.length, 0);
    expect(total).toBe(subjects.length);
    expect(grouped.every((group) => group.subjects.length > 0)).toBe(true);
  });
});
