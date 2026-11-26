'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SESSION_LENGTH, LOCAL_PROFILE_ID } from '@/core/types';
import { preferences } from '@/storage';

/**
 * Choix du nombre de questions par session.
 *
 * Des boutons radio réels et non des boutons stylés : les flèches du clavier
 * parcourent un groupe de radios nativement, et un lecteur d'écran annonce
 * « 2 sur 3 sélectionné » sans qu'on ait à le recoder.
 *
 * Le choix est enregistré tout de suite, dans le même stockage que le reste.
 * S'il échoue, la sélection reste valable pour la visite en cours : une
 * préférence perdue n'empêche pas de réviser.
 */

const LENGTHS = [5, 10, 20];

export function SessionLengthPicker() {
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    preferences
      .get(LOCAL_PROFILE_ID)
      .then((stored) => {
        if (!cancelled) setValue(stored.sessionLength);
      })
      .catch(() => {
        if (!cancelled) setValue(DEFAULT_SESSION_LENGTH);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function choose(sessionLength: number) {
    setValue(sessionLength);
    preferences.save({ profileId: LOCAL_PROFILE_ID, sessionLength }).catch(() => {
      /* stockage indisponible : le choix vaut pour cette visite */
    });
  }

  return (
    <fieldset>
      <legend className="eyebrow text-muted">Longueur de session</legend>

      <div className="mt-3 flex flex-wrap gap-2">
        {LENGTHS.map((length) => {
          const selected = value === length;
          return (
            <label
              key={length}
              className={`eyebrow cursor-pointer rounded-full border px-3.5 py-2 transition-colors ${
                selected
                  ? 'border-accent-strong bg-accent-strong text-accent-fg'
                  : 'border-border text-muted hover:border-rule hover:text-fg'
              }`}
            >
              <input
                type="radio"
                name="session-length"
                className="sr-only"
                value={length}
                checked={selected}
                onChange={() => choose(length)}
              />
              {length} questions
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
