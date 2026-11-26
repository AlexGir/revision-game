import { evaluate, findAchievement, type AchievementDefinition } from './gamification/achievements';
import { levelFromXp, type LevelProgress } from './gamification/levels';
import { registerActivity } from './gamification/streak';
import { xpForSession, type XpBreakdown } from './gamification/xp';
import type { ProgressRepositories } from './ports/repositories';
import { masteryBySubject } from './stats/aggregate';
import { summarize, type SessionState, type SessionSummary } from './quiz/session';
import type { AttemptRecord, ProfileRecord, SessionRecord, Streak } from './types';

/**
 * Le seul cas d'usage composite de l'application : clôturer une session.
 *
 * Il enchaîne l'enregistrement des réponses, le recalcul des XP, du niveau, de
 * la série et des succès. L'interface appelle cette fonction et affiche son
 * résultat ; elle ne connaît ni les règles ni les dépôts.
 *
 * Un seul service plutôt qu'une couche de services par agrégat : il n'y a
 * qu'un enchaînement métier dans ce produit, et en découper six rendrait le
 * flux plus difficile à suivre sans rien isoler de plus.
 *
 * Limite assumée : les écritures ne sont pas atomiques entre les dépôts. Les
 * réponses (la donnée précieuse) sont écrites en premier, donc une panne en
 * cours de clôture peut coûter les XP d'une session, jamais l'historique.
 */

export interface CompleteSessionInput {
  session: SessionState;
  /** Horodatage ISO de fin de session. */
  endedAt: string;
  /** Jour local `YYYY-MM-DD`, pour la série. */
  today: string;
  /** Nombre total de questions par sujet, pour le badge de maîtrise. */
  questionCountBySubject: Record<string, number>;
  /** Générateur d'identifiants (injecté : testable, et `crypto` reste côté UI). */
  newId: () => string;
}

export interface SessionOutcome {
  summary: SessionSummary;
  xp: XpBreakdown;
  profile: ProfileRecord;
  levelBefore: LevelProgress;
  levelAfter: LevelProgress;
  streak: Streak;
  streakAdvanced: boolean;
  unlockedAchievements: AchievementDefinition[];
}

export async function completeSession(
  repositories: ProgressRepositories,
  input: CompleteSessionInput,
): Promise<SessionOutcome> {
  const { session, endedAt, today, newId } = input;
  const summary = summarize(session);
  const profileId = session.profileId;

  const profileBefore = await repositories.profiles.get(profileId);
  const streakUpdate = registerActivity(profileBefore.streak, today);

  const xp = xpForSession({
    correctCount: summary.correctCount,
    totalCount: summary.answeredCount,
    advancesStreak: streakUpdate.advanced,
  });

  const attempts: AttemptRecord[] = session.entries
    .filter((entry) => entry.answer !== undefined && entry.correct !== undefined)
    .map((entry) => ({
      id: newId(),
      profileId,
      sessionId: session.id,
      questionId: entry.ref.question.id,
      questionRevision: entry.ref.question.revision,
      subjectId: entry.ref.subjectId,
      chapterId: entry.ref.chapterId,
      correct: entry.correct === true,
      answeredAt: entry.answeredAt ?? endedAt,
      ...(entry.durationMs === undefined ? {} : { durationMs: entry.durationMs }),
    }));

  const sessionRecord: SessionRecord = {
    id: session.id,
    profileId,
    subjectId: session.subjectId,
    mode: session.mode,
    startedAt: session.startedAt,
    endedAt,
    questionIds: session.entries.map((entry) => entry.ref.question.id),
    correctCount: summary.correctCount,
    totalCount: summary.totalCount,
    xpEarned: xp.total,
  };

  await repositories.attempts.saveMany(attempts);
  await repositories.sessions.save(sessionRecord);

  const profileAfter: ProfileRecord = {
    ...profileBefore,
    xpTotal: profileBefore.xpTotal + xp.total,
    streak: streakUpdate.streak,
  };
  await repositories.profiles.save(profileAfter);

  const [allAttempts, sessionCount, alreadyUnlocked] = await Promise.all([
    repositories.attempts.listByProfile(profileId),
    repositories.sessions.count(profileId),
    repositories.achievements.listUnlocked(profileId),
  ]);

  const newlyUnlocked = evaluate(
    {
      sessionCount,
      totalCorrect: allAttempts.filter((attempt) => attempt.correct).length,
      streakCurrent: profileAfter.streak.current,
      lastSessionPerfect: summary.perfect,
      subjectMastery: masteryBySubject(allAttempts, input.questionCountBySubject),
    },
    alreadyUnlocked.map((record) => record.achievementId),
  );

  for (const achievementId of newlyUnlocked) {
    await repositories.achievements.unlock(profileId, achievementId, endedAt);
  }

  return {
    summary,
    xp,
    profile: profileAfter,
    levelBefore: levelFromXp(profileBefore.xpTotal),
    levelAfter: levelFromXp(profileAfter.xpTotal),
    streak: profileAfter.streak,
    streakAdvanced: streakUpdate.advanced,
    unlockedAchievements: newlyUnlocked
      .map((id) => findAchievement(id))
      .filter((achievement): achievement is AchievementDefinition => achievement !== undefined),
  };
}
