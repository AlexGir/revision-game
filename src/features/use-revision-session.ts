'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { formatsForMode, type Answer } from '@/core/quiz/grading';
import { selectQuestions } from '@/core/quiz/selection';
import {
  createSession,
  sessionReducer,
  summarize,
  type SessionAction,
  type SessionEntry,
  type SessionState,
} from '@/core/quiz/session';
import { localDay } from '@/core/gamification/streak';
import { completeSession, type SessionOutcome } from '@/core/progress-service';
import { DEFAULT_SESSION_LENGTH, LOCAL_PROFILE_ID, type RevisionMode } from '@/core/types';
import { content, preferences, progressRepositories } from '@/storage';

/**
 * Le pont entre l'interface et le moteur.
 *
 * Tout ce qui est impur vit ici et nulle part ailleurs : l'horloge, le hasard,
 * les identifiants et les accès au stockage. Le réducteur, lui, reste une
 * fonction pure testée à part.
 *
 * La session est créée dans un effet et pas pendant le rendu : `crypto` et
 * `Math.random` donneraient un résultat différent côté serveur et côté client,
 * donc une erreur d'hydratation. Le garde `startedRef` évite une double
 * création sous le StrictMode de React en développement.
 */

export type SessionStatus = 'preparing' | 'empty' | 'playing' | 'finished';

export interface UseRevisionSessionInput {
  subjectId: string;
  mode: RevisionMode;
  /**
   * Nombre de questions visé. Par défaut celui des préférences, lui-même à
   * `DEFAULT_SESSION_LENGTH` tant que rien n'a été choisi. Plus court si le
   * sujet a moins de questions dans ce format.
   */
  length?: number;
  /**
   * Notions à réviser. Omis, toutes les questions du sujet sont candidates ;
   * renseigné, la session ne pose que celles-là. C'est par là que passe la
   * session ciblée sur les lacunes.
   */
  concepts?: string[];
}

export interface RevisionSessionController {
  status: SessionStatus;
  state: SessionState | null;
  /** Question courante, ou `null` tant que la session n'est pas prête. */
  entry: SessionEntry | null;
  index: number;
  total: number;
  outcome: SessionOutcome | null;
  /** Renseigné si la progression n'a pas pu être enregistrée. */
  saveError: string | null;
  answer: (answer: Answer) => void;
  next: () => void;
  restart: () => void;
}

export function useRevisionSession(input: UseRevisionSessionInput): RevisionSessionController {
  const { subjectId, mode, length, concepts } = input;
  // Les tableaux changent d'identité à chaque rendu : on compare leur contenu
  // pour ne pas redémarrer la session à chaque passage.
  const conceptsKey = concepts?.join(',') ?? '';

  const [state, setState] = useState<SessionState | null>(null);
  const [status, setStatus] = useState<SessionStatus>('preparing');
  const [outcome, setOutcome] = useState<SessionOutcome | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const startedRef = useRef(false);
  const savedRef = useRef(false);

  const start = useCallback(async () => {
    // La longueur vient des préférences, qui vivent dans le même stockage que
    // le reste. Si ce stockage est inaccessible, la session a quand même lieu
    // avec la valeur par défaut : on ne refuse pas de réviser pour si peu.
    let limit = length;
    if (limit === undefined) {
      try {
        limit = (await preferences.get(LOCAL_PROFILE_ID)).sessionLength;
      } catch {
        limit = DEFAULT_SESSION_LENGTH;
      }
    }

    const questions = selectQuestions(content.listQuestions(subjectId), {
      limit,
      formats: formatsForMode(mode),
      concepts: conceptsKey === '' ? undefined : conceptsKey.split(','),
    });

    if (questions.length === 0) {
      setState(null);
      setStatus('empty');
      return;
    }

    savedRef.current = false;
    setOutcome(null);
    setSaveError(null);
    setState(
      createSession({
        id: crypto.randomUUID(),
        profileId: LOCAL_PROFILE_ID,
        subjectId,
        mode,
        questions,
        startedAt: new Date().toISOString(),
      }),
    );
    setStatus('playing');
  }, [subjectId, mode, length, conceptsKey]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void start();
  }, [start]);

  const dispatch = useCallback((action: SessionAction) => {
    setState((current) => (current ? sessionReducer(current, action) : current));
  }, []);

  const answer = useCallback(
    (given: Answer) => dispatch({ type: 'answer', answer: given, at: new Date().toISOString() }),
    [dispatch],
  );

  const next = useCallback(
    () => dispatch({ type: 'next', at: new Date().toISOString() }),
    [dispatch],
  );

  // Clôture : une seule fois, quand le réducteur passe en `finished`.
  useEffect(() => {
    if (!state || state.phase !== 'finished' || savedRef.current) return;
    savedRef.current = true;

    let cancelled = false;
    completeSession(progressRepositories, {
      session: state,
      endedAt: new Date().toISOString(),
      today: localDay(new Date()),
      questionCountBySubject: content.questionCountBySubject(),
      newId: () => crypto.randomUUID(),
    })
      .then((result) => {
        if (!cancelled) setOutcome(result);
      })
      .catch((error: unknown) => {
        // Le stockage peut être indisponible (navigation privée stricte,
        // quota). La session reste valable et son résumé s'affiche : seule la
        // progression est perdue, et on le dit.
        if (cancelled) return;
        setSaveError(
          error instanceof Error ? error.message : "La progression n'a pas pu être enregistrée",
        );
      })
      .finally(() => {
        if (!cancelled) setStatus('finished');
      });

    return () => {
      cancelled = true;
    };
  }, [state]);

  const entry = state ? (state.entries[state.currentIndex] ?? null) : null;

  return {
    status,
    state,
    entry,
    index: state ? state.currentIndex : 0,
    total: state ? state.entries.length : 0,
    outcome,
    saveError,
    answer,
    next,
    restart: () => void start(),
  };
}

/** Résumé local, disponible même si l'enregistrement a échoué. */
export function localSummary(state: SessionState | null) {
  return state ? summarize(state) : null;
}
