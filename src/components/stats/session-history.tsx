'use client';

import { subjects } from '@/content/catalog';
import type { SessionRecord } from '@/core/types';
import { MODES } from '@/lib/modes';
import { formatDayTime } from '@/lib/format';

/**
 * Les dernières sessions.
 *
 * Un tableau et non des cartes : quatre valeurs comparables par ligne se
 * lisent en colonnes. Sous 640px il se replie en blocs étiquetés, avec le
 * même mécanisme `data-label` que les tableaux de contenu.
 */
export function SessionHistory({ sessions }: { sessions: SessionRecord[] }) {
  if (sessions.length === 0) {
    return <p className="text-muted">Aucune session terminée pour le moment.</p>;
  }

  return (
    <div className="content-table overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {['Date', 'Sujet', 'Mode', 'Score', 'XP'].map((header) => (
              <th
                key={header}
                scope="col"
                className="eyebrow border-b-2 border-rule py-2 pr-4 text-left text-muted"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => {
            const subject = subjects.find((candidate) => candidate.id === session.subjectId);
            const mode = MODES.find((candidate) => candidate.mode === session.mode);

            return (
              <tr key={session.id} className="border-b border-border last:border-b-0">
                <td data-label="Date" className="py-2.5 pr-4 align-top">
                  {formatDayTime(session.endedAt)}
                </td>
                <td data-label="Sujet" className="py-2.5 pr-4 align-top">
                  {subject?.name ?? session.subjectId}
                </td>
                <td data-label="Mode" className="py-2.5 pr-4 align-top">
                  {mode?.label ?? session.mode}
                </td>
                <td data-label="Score" className="numeral py-2.5 pr-4 align-top">
                  {session.correctCount} / {session.totalCount}
                </td>
                <td data-label="XP" className="numeral py-2.5 pr-4 align-top">
                  +{session.xpEarned}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
