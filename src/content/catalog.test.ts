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
    // copier-coller sans que personne le voie. Le préfixe est déclaré par le
    // sujet : ce test ne connaît pas la liste des sujets, donc en ajouter un
    // ne demande de toucher à rien ici.
    for (const subject of subjects) {
      const prefix = subject.idPrefix;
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

  it('rattache chaque question à une notion déclarée par son sujet', () => {
    for (const subject of subjects) {
      const declared = new Set(subject.concepts.map((concept) => concept.id));
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          expect(
            declared.has(question.concept),
            `${question.id} référence la notion inconnue ${question.concept}`,
          ).toBe(true);
        }
      }
    }
  });

  it("n'a pas de notion déclarée sans question, ni de doublon", () => {
    for (const subject of subjects) {
      const ids = subject.concepts.map((concept) => concept.id);
      expect(new Set(ids).size, `sujet ${subject.id}`).toBe(ids.length);

      const used = new Set(
        subject.chapters.flatMap((chapter) =>
          chapter.questions.map((question) => question.concept),
        ),
      );
      const orphans = ids.filter((id) => !used.has(id));
      expect(orphans, `notions sans question dans ${subject.id}`).toEqual([]);
    }
  });

  it('préfixe les notions comme les identifiants de question', () => {
    // Même convention que les questions : la notion dit à quel sujet elle
    // appartient, ce qui garde les identifiants lisibles dans un export.
    for (const subject of subjects) {
      for (const concept of subject.concepts) {
        expect(concept.id, `notion ${concept.id}`).toMatch(new RegExp(`^${subject.idPrefix}\\.`));
      }
    }
  });

  it("n'attribue pas le même préfixe à deux sujets", () => {
    // Deux sujets au même préfixe rendraient les identifiants ambigus, et
    // mélangeraient leurs notions dans les statistiques.
    const prefixes = subjects.map((subject) => subject.idPrefix);
    expect(new Set(prefixes).size, prefixes.join(', ')).toBe(prefixes.length);
  });

  it('varie les formulations des notions les plus travaillées', () => {
    // Une notion posée plusieurs fois doit l'être avec des énoncés distincts :
    // deux questions identiques à un mot près apprendraient la réponse, pas
    // la notion. Le test compare les énoncés et les extraits de code.
    for (const subject of subjects) {
      const byConcept = new Map<string, { id: string; signature: string }[]>();

      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          const code = (question.context ?? [])
            .map((block) => (block.type === 'code' ? block.code : ''))
            .join('|');
          const entries = byConcept.get(question.concept) ?? [];
          entries.push({ id: question.id, signature: `${question.prompt}::${code}` });
          byConcept.set(question.concept, entries);
        }
      }

      for (const [concept, entries] of byConcept) {
        const signatures = new Set(entries.map((entry) => entry.signature));
        expect(signatures.size, `énoncés dupliqués pour ${concept}`).toBe(entries.length);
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

  it("n'emploie pas de Markdown dans les textes affichés", () => {
    // `RichText` ne rend que les backticks : des astérisques de mise en valeur
    // ou un lien Markdown s'afficheraient littéralement à l'utilisateur. La
    // règle était documentée, elle est maintenant vérifiée, parce que
    // l'habitude d'écrire du Markdown est plus forte que la règle.
    const faute = /\*\*|\[[^\]]+\]\([^)]+\)/;

    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        for (const question of chapter.questions) {
          const textes = [question.prompt];
          if (question.format === 'multiple-choice') {
            textes.push(...question.choices.map((choice) => choice.text));
          }

          for (const block of [...(question.context ?? []), ...question.explanation]) {
            switch (block.type) {
              case 'paragraph':
              case 'heading':
              case 'callout':
                textes.push(block.text);
                break;
              case 'list':
                textes.push(...block.items);
                break;
              case 'table':
                textes.push(...block.headers, ...block.rows.flat());
                break;
              case 'link':
                textes.push(block.label);
                break;
              case 'image':
                textes.push(block.alt, block.caption ?? '');
                break;
              // Le code est rendu tel quel : `**` y est un opérateur, pas une
              // mise en valeur. Seule sa légende est de la prose.
              case 'code':
                textes.push(block.caption ?? '');
                break;
              default: {
                const exhaustive: never = block;
                throw new Error(`bloc non traité : ${JSON.stringify(exhaustive)}`);
              }
            }
          }

          const fautifs = textes.filter((texte) => faute.test(texte));
          expect(fautifs, `question ${question.id}`).toEqual([]);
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
