'use client';

import { useRef, useState } from 'react';
import { BackupFormatError, parseBackup } from '@/core/backup-schema';
import { LOCAL_PROFILE_ID } from '@/core/types';
import { useProgress } from '@/features/progress-context';
import { backup } from '@/storage';
import { Button } from '@/components/ui/button';

/**
 * Export et import des données utilisateur.
 *
 * Toute la progression vit dans un seul navigateur : sans ce bloc, changer
 * d'appareil ou vider son cache efface l'historique sans recours. Un fichier
 * JSON lisible est la forme la plus simple qui tienne cette promesse, et il
 * reste utile le jour où un compte en ligne existera.
 *
 * L'import **remplace** les enregistrements de même identifiant et conserve
 * les autres. C'est dit avant, pas après.
 */

type Feedback = { tone: 'success' | 'error'; message: string } | null;

export function DataBackup() {
  const { reload } = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    setBusy(true);
    setFeedback(null);
    try {
      const data = await backup.export(LOCAL_PROFILE_ID);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `revisions-${data.exportedAt.slice(0, 10)}.json`;
      link.click();
      // Le navigateur garde l'objet en mémoire tant qu'on ne le révoque pas.
      URL.revokeObjectURL(url);
      setFeedback({ tone: 'success', message: 'Sauvegarde téléchargée.' });
    } catch {
      setFeedback({ tone: 'error', message: "L'export a échoué : stockage inaccessible." });
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(file: File) {
    setBusy(true);
    setFeedback(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const data = parseBackup(parsed);
      await backup.import(data);
      reload();
      setFeedback({
        tone: 'success',
        message: `Sauvegarde restaurée : ${data.sessions.length} sessions, ${data.attempts.length} réponses.`,
      });
    } catch (error) {
      setFeedback({
        tone: 'error',
        message:
          error instanceof BackupFormatError
            ? error.message
            : error instanceof SyntaxError
              ? "Ce fichier n'est pas du JSON lisible."
              : "L'import a échoué.",
      });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div>
      <p className="max-w-2xl text-muted">
        La progression est enregistrée dans ce navigateur, et nulle part ailleurs. Un export permet
        de la conserver avant de vider le cache ou de changer d&apos;appareil. Un import remplace
        les sessions de même identifiant et garde les autres.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={() => void handleExport()} disabled={busy}>
          Exporter mes données
        </Button>

        <Button variant="secondary" onClick={() => fileRef.current?.click()} disabled={busy}>
          Importer une sauvegarde
        </Button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Fichier de sauvegarde à importer"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
      </div>

      {feedback ? (
        <p
          role="status"
          className={`mt-4 border-l-2 bg-surface px-4 py-3 text-sm ${
            feedback.tone === 'success' ? 'border-success' : 'border-danger'
          }`}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
