'use client';

import Link from 'next/link';
import { summarize } from '@/core/quiz/session';
import type { RevisionMode } from '@/core/types';
import { useAnswerShortcuts } from '@/features/use-answer-shortcuts';
import { useRevisionSession } from '@/features/use-revision-session';
import { buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { AnswerFeedback } from '@/components/quiz/answer-feedback';
import { QuestionView } from '@/components/quiz/question-view';
import { SessionProgress } from './session-progress';
import { SessionSummary } from './session-summary';

/**
 * Orchestration d'une session : le seul composant qui connaît le hook.
 *
 * Les écrans de question, de correction et de fin sont des composants bêtes
 * qui reçoivent ce qu'ils affichent. Toute la logique est dans le moteur, et
 * tout ce qui est impur est dans le hook.
 *
 * Le résumé s'affiche dès que la dernière question est passée, sans attendre
 * l'écriture en base : les XP et les succès se remplissent quand elle aboutit.
 * Un écran bloqué sur « enregistrement » pour une écriture locale de quelques
 * millisecondes ne rendrait service à personne.
 */
export function RevisionSession({
  subjectId,
  subjectName,
  mode,
  concepts,
}: {
  subjectId: string;
  subjectName: string;
  mode: RevisionMode;
  /** Notions auxquelles se limiter, pour une session ciblée. */
  concepts?: string[];
}) {
  const session = useRevisionSession(
    concepts ? { subjectId, mode, concepts } : { subjectId, mode },
  );
  const { state, entry } = session;

  useAnswerShortcuts({
    question: entry?.ref.question ?? null,
    phase: state?.phase ?? 'answering',
    onAnswer: session.answer,
    onNext: session.next,
  });

  if (session.status === 'empty') {
    return (
      <Container narrow className="py-16">
        <h1 className="display-md font-display">Aucune question dans ce mode</h1>
        <p className="mt-4 text-muted">
          Ce sujet n&apos;a pas encore de question dans ce format. Les contenus arrivent par
          chapitres, et celui-ci viendra.
        </p>
        <Link href={`/sujets/${subjectId}`} className={`${buttonStyles('secondary', 'lg')} mt-8`}>
          Choisir un autre mode
        </Link>
      </Container>
    );
  }

  if (!state || !entry) {
    return (
      <Container narrow className="py-16">
        {/* Annoncé : la préparation lit le stockage, donc elle peut durer. */}
        <p role="status" className="eyebrow text-muted">
          Préparation de la session…
        </p>
      </Container>
    );
  }

  if (state.phase === 'finished') {
    return (
      <SessionSummary
        summary={summarize(state)}
        outcome={session.outcome}
        saveError={session.saveError}
        subjectId={subjectId}
        onRestart={session.restart}
      />
    );
  }

  const isLast = session.index === session.total - 1;

  return (
    <>
      <SessionProgress
        subjectId={subjectId}
        subjectName={subjectName}
        mode={mode}
        index={session.index}
        total={session.total}
      />

      <Container narrow className="py-10 sm:py-14">
        {/*
          La clé change à chaque question : React remonte le bloc, et
          l'animation d'entrée rejoue sans qu'on ait à la piloter.
        */}
        <div key={entry.ref.question.id}>
          <QuestionView entry={entry} onAnswer={session.answer} />

          {state.phase === 'feedback' ? (
            <AnswerFeedback entry={entry} isLast={isLast} onNext={session.next} />
          ) : (
            // Visible seulement sur un pointeur fin : annoncer des touches à
            // quelqu'un qui n'a pas de clavier n'aide personne.
            <p className="pointer-only eyebrow mt-8 text-muted">
              {entry.ref.question.format === 'multiple-choice'
                ? '1 à 4 pour répondre'
                : 'V ou F pour répondre'}
              {' · Entrée pour continuer'}
            </p>
          )}
        </div>
      </Container>
    </>
  );
}
