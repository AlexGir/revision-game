import type { QuestionRef, RevisionMode } from '../types';
import { grade, type Answer } from './grading';

/**
 * Moteur de session : un état et un réducteur purs.
 *
 * Aucune dépendance à React, au stockage ou aux contenus d'un sujet
 * particulier. Le temps est injecté dans chaque action (`at`) plutôt que lu
 * depuis `Date.now()` : c'est ce qui rend les scénarios complets testables
 * sans faux horloge et sans DOM.
 *
 * L'interface branche ce réducteur sur `useReducer`. Il n'y a pas de
 * bibliothèque d'état : l'état d'une session tient dans cet objet, et aucun
 * autre écran n'en a besoin.
 */

export interface SessionEntry {
  ref: QuestionRef;
  answer?: Answer;
  correct?: boolean;
  answeredAt?: string;
  durationMs?: number;
}

export type SessionPhase = 'answering' | 'feedback' | 'finished';

export interface SessionState {
  id: string;
  profileId: string;
  subjectId: string;
  mode: RevisionMode;
  startedAt: string;
  entries: SessionEntry[];
  currentIndex: number;
  phase: SessionPhase;
  /** Horodatage d'affichage de la question courante, pour mesurer la durée. */
  questionShownAt: string;
}

export type SessionAction =
  { type: 'answer'; answer: Answer; at: string } | { type: 'next'; at: string };

export interface CreateSessionInput {
  id: string;
  profileId: string;
  subjectId: string;
  mode: RevisionMode;
  questions: QuestionRef[];
  startedAt: string;
}

export function createSession(input: CreateSessionInput): SessionState {
  if (input.questions.length === 0) {
    throw new Error("Une session a besoin d'au moins une question");
  }
  return {
    id: input.id,
    profileId: input.profileId,
    subjectId: input.subjectId,
    mode: input.mode,
    startedAt: input.startedAt,
    entries: input.questions.map((ref) => ({ ref })),
    currentIndex: 0,
    phase: 'answering',
    questionShownAt: input.startedAt,
  };
}

export function currentEntry(state: SessionState): SessionEntry {
  const entry = state.entries[state.currentIndex];
  if (!entry) {
    throw new Error(`Index de session hors bornes : ${state.currentIndex}`);
  }
  return entry;
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'answer': {
      // Une deuxième réponse à la même question est ignorée : c'est ce qui
      // empêche un double clic ou un swipe suivi d'un bouton de compter deux
      // fois, sans que l'interface ait à se verrouiller elle-même.
      if (state.phase !== 'answering') return state;

      const entry = currentEntry(state);
      const { correct } = grade(entry.ref.question, action.answer);
      const entries = [...state.entries];
      entries[state.currentIndex] = {
        ...entry,
        answer: action.answer,
        correct,
        answeredAt: action.at,
        durationMs: Math.max(
          0,
          new Date(action.at).getTime() - new Date(state.questionShownAt).getTime(),
        ),
      };
      return { ...state, entries, phase: 'feedback' };
    }
    case 'next': {
      if (state.phase !== 'feedback') return state;

      const nextIndex = state.currentIndex + 1;
      if (nextIndex >= state.entries.length) {
        return { ...state, phase: 'finished' };
      }
      return {
        ...state,
        currentIndex: nextIndex,
        phase: 'answering',
        questionShownAt: action.at,
      };
    }
    default: {
      const exhaustive: never = action;
      throw new Error(`Action de session non gérée : ${JSON.stringify(exhaustive)}`);
    }
  }
}

export interface SessionSummary {
  totalCount: number;
  answeredCount: number;
  correctCount: number;
  /** Pourcentage entier de réussite sur les questions répondues. */
  accuracy: number;
  perfect: boolean;
}

export function summarize(state: SessionState): SessionSummary {
  const answered = state.entries.filter((entry) => entry.answer !== undefined);
  const correctCount = answered.filter((entry) => entry.correct === true).length;
  const accuracy = answered.length === 0 ? 0 : Math.round((correctCount / answered.length) * 100);
  return {
    totalCount: state.entries.length,
    answeredCount: answered.length,
    correctCount,
    accuracy,
    perfect: answered.length === state.entries.length && correctCount === state.entries.length,
  };
}
