'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { localDay } from '@/core/gamification/streak';
import { loadProgress, type ProgressSnapshot } from '@/core/progress-snapshot';
import { LOCAL_PROFILE_ID } from '@/core/types';
import { content, progressRepositories } from '@/storage';

/**
 * La progression de l'utilisateur, chargée une fois pour toute une page.
 *
 * Sans ce contexte, chaque carte de sujet ouvrirait sa propre transaction
 * IndexedDB pour afficher trois chiffres. Ici le chargement est fait une fois
 * et partagé, et les composants qui l'affichent restent des composants bêtes.
 *
 * Le rendu serveur ne connaît pas ces données : elles vivent dans le
 * navigateur. L'état part donc à `loading`, et les consommateurs affichent une
 * progression vide en attendant plutôt qu'un squelette qui clignote.
 */

export type ProgressStatus = 'loading' | 'ready' | 'unavailable';

interface ProgressContextValue {
  status: ProgressStatus;
  snapshot: ProgressSnapshot | null;
  /** Recharge depuis le stockage, après une session par exemple. */
  reload: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ProgressStatus>('loading');
  const [snapshot, setSnapshot] = useState<ProgressSnapshot | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;

    loadProgress(progressRepositories, {
      profileId: LOCAL_PROFILE_ID,
      today: localDay(new Date()),
      questionCountBySubject: content.questionCountBySubject(),
      conceptOf: (questionId) => content.getQuestion(questionId)?.concept,
    })
      .then((result) => {
        if (cancelled) return;
        setSnapshot(result);
        setStatus('ready');
      })
      .catch(() => {
        // Navigation privée stricte, quota, stockage bloqué : l'application
        // reste utilisable, elle ne montre simplement aucune progression.
        if (cancelled) return;
        setSnapshot(null);
        setStatus('unavailable');
      });

    return () => {
      cancelled = true;
    };
  }, [tick]);

  return (
    <ProgressContext.Provider value={{ status, snapshot, reload }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext);
  if (!value) {
    throw new Error('useProgress doit être utilisé dans un ProgressProvider');
  }
  return value;
}
