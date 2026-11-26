import { subjects } from '@/content/catalog';
import type { Question, QuestionFilter, Subject } from '@/content/types';
import type { ContentRepository } from '@/core/ports/repositories';
import type { QuestionRef } from '@/core/types';
import { filterQuestions } from '@/core/quiz/selection';

/**
 * Adaptateur de contenu statique : il sert le catalogue compilé dans le bundle.
 *
 * C'est un adaptateur comme les autres, derrière le même port. Le jour où les
 * contenus viendront d'une API, on écrit un `httpContentRepository` et rien
 * d'autre ne bouge dans l'application.
 *
 * Les index sont construits une fois, à la première demande : aplatir le
 * catalogue à chaque appel est inutile puisqu'il ne change jamais pendant la
 * vie de la page.
 */

let refsBySubject: Map<string, QuestionRef[]> | null = null;
let questionsById: Map<string, Question> | null = null;

function buildIndexes(): {
  refsBySubject: Map<string, QuestionRef[]>;
  questionsById: Map<string, Question>;
} {
  if (refsBySubject && questionsById) {
    return { refsBySubject, questionsById };
  }

  const refs = new Map<string, QuestionRef[]>();
  const byId = new Map<string, Question>();

  for (const subject of subjects) {
    const subjectRefs: QuestionRef[] = [];
    for (const chapter of subject.chapters) {
      for (const question of chapter.questions) {
        subjectRefs.push({ subjectId: subject.id, chapterId: chapter.id, question });
        byId.set(question.id, question);
      }
    }
    refs.set(subject.id, subjectRefs);
  }

  refsBySubject = refs;
  questionsById = byId;
  return { refsBySubject: refs, questionsById: byId };
}

export const staticContentRepository: ContentRepository = {
  listSubjects(): Subject[] {
    return subjects;
  },

  getSubject(subjectId) {
    return subjects.find((subject) => subject.id === subjectId);
  },

  listQuestions(subjectId, filter?: QuestionFilter) {
    const pool = buildIndexes().refsBySubject.get(subjectId) ?? [];
    return filter ? filterQuestions(pool, filter) : pool;
  },

  getQuestion(questionId) {
    return buildIndexes().questionsById.get(questionId);
  },

  questionCountBySubject() {
    const counts: Record<string, number> = {};
    for (const [subjectId, refs] of buildIndexes().refsBySubject) {
      counts[subjectId] = refs.length;
    }
    return counts;
  },
};
