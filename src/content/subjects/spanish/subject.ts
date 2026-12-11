import type { Subject } from '../../types';
import { vocabulary } from './vocabulary';

export const spanish: Subject = {
  id: 'spanish',
  idPrefix: 'es',
  name: 'Espagnol',
  description: 'Ser ou estar, genre des noms, faux amis : les bases qui se perdent le plus vite.',
  category: 'languages',
  monogram: 'ES',
  ink: 2,
  version: 2,
  concepts: [
    { id: 'es.ser-estar', name: 'Ser ou estar' },
    { id: 'es.false-friends', name: 'Faux amis' },
    { id: 'es.gender', name: 'Genre des noms' },
    { id: 'es.haber', name: 'Haber impersonnel' },
  ],
  chapters: [vocabulary],
};
