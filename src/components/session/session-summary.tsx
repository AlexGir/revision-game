'use client';

import Link from 'next/link';
import type { SessionSummary as Summary } from '@/core/quiz/session';
import type { SessionOutcome } from '@/core/progress-service';
import { Badge } from '@/components/ui/badge';
import { Button, buttonStyles } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { ProgressBar } from '@/components/ui/progress-bar';

/**
 * Écran de fin de session.
 *
 * Le score vient d'abord parce que c'est ce qu'on vient chercher, puis le
 * détail des XP : montrer *pourquoi* le gain est ce qu'il est vaut mieux
 * qu'un total qui tombe du ciel, et c'est la raison pour laquelle le calcul
 * renvoie des lignes et pas un nombre.
 *
 * Si l'enregistrement a échoué, le résumé s'affiche quand même : la session a
 * eu lieu, et la cacher serait pire que d'annoncer la perte de progression.
 */
export function SessionSummary({
  summary,
  outcome,
  saveError,
  subjectId,
  onRestart,
}: {
  summary: Summary;
  outcome: SessionOutcome | null;
  saveError: string | null;
  subjectId: string;
  onRestart: () => void;
}) {
  const wrong = summary.answeredCount - summary.correctCount;

  return (
    <Container narrow className="py-12 sm:py-16">
      <div className="animate-fade-up">
        <p className="eyebrow text-accent-text dark:text-accent">Session terminée</p>

        {/*
          Le score est le titre de l'écran. Le suffixe masqué visuellement
          évite un `h1` qui se lirait « 80 % » tout court dans la liste des
          titres d'un lecteur d'écran.
        */}
        <h1 className="numeral display-lg mt-4 font-display">
          {summary.accuracy} %<span className="sr-only"> de réussite</span>
        </h1>

        <p className="mt-2 text-muted">
          {summary.correctCount} bonne{summary.correctCount > 1 ? 's' : ''} réponse
          {summary.correctCount > 1 ? 's' : ''} sur {summary.answeredCount}
          {wrong > 0 ? `, ${wrong} à revoir` : ''}.
        </p>

        {summary.perfect ? (
          <p className="mt-4">
            <Badge tone="success">Sans faute</Badge>
          </p>
        ) : null}
      </div>

      {saveError ? (
        <p className="mt-8 border-l-2 border-danger bg-surface px-4 py-3 text-sm">
          La progression n&apos;a pas pu être enregistrée sur cet appareil. Le résultat de cette
          session est perdu, mais tu peux continuer à réviser.
        </p>
      ) : null}

      {outcome ? (
        <>
          <section aria-labelledby="xp-title" className="rule-strong mt-10 pt-8">
            <h2 id="xp-title" className="eyebrow text-muted">
              Expérience gagnée
            </h2>

            <dl className="mt-4">
              {outcome.xp.lines.map((line) => (
                <div
                  key={line.label}
                  className="flex items-baseline justify-between gap-4 border-b border-border py-2.5"
                >
                  <dt className="text-sm">{line.label}</dt>
                  <dd className="numeral text-sm text-accent-text dark:text-accent">
                    +{line.amount}
                  </dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="font-medium">Total</dt>
                <dd className="numeral display-sm font-display text-accent">+{outcome.xp.total}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="level-title" className="mt-10">
            <h2 id="level-title" className="eyebrow text-muted">
              Niveau {outcome.levelAfter.level}
              {outcome.levelAfter.level > outcome.levelBefore.level ? ' · nouveau palier' : ''}
            </h2>

            <ProgressBar
              value={outcome.levelAfter.xpInLevel}
              max={outcome.levelAfter.xpForNextLevel}
              label={`${outcome.levelAfter.xpInLevel} XP sur ${outcome.levelAfter.xpForNextLevel} dans le niveau ${outcome.levelAfter.level}`}
              className="mt-3"
            />

            <p className="numeral mt-2 text-sm text-muted">
              {outcome.levelAfter.xpInLevel} / {outcome.levelAfter.xpForNextLevel} XP · série de{' '}
              {outcome.streak.current} jour{outcome.streak.current > 1 ? 's' : ''}
              {outcome.streak.best > outcome.streak.current
                ? ` · record ${outcome.streak.best}`
                : ''}
            </p>
          </section>

          {outcome.unlockedAchievements.length > 0 ? (
            <section aria-labelledby="badges-title" className="mt-10">
              <h2 id="badges-title" className="eyebrow text-muted">
                Succès débloqué{outcome.unlockedAchievements.length > 1 ? 's' : ''}
              </h2>

              <ul className="mt-4 grid gap-3">
                {outcome.unlockedAchievements.map((achievement) => (
                  <li
                    key={achievement.id}
                    className="border-l-2 border-accent bg-surface px-4 py-3"
                  >
                    <p className="font-display text-lg">{achievement.name}</p>
                    <p className="mt-1 text-sm text-muted">{achievement.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}

      <div className="mt-12 flex flex-wrap gap-3">
        <Button size="lg" onClick={onRestart}>
          Recommencer
        </Button>
        <Link href={`/sujets/${subjectId}`} className={buttonStyles('secondary', 'lg')}>
          Changer de mode
        </Link>
        <Link href="/" className={buttonStyles('ghost', 'lg')}>
          Tous les sujets
        </Link>
      </div>
    </Container>
  );
}
