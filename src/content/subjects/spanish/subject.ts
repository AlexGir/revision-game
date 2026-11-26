import type { Subject } from '../../types';
import { vocabulary } from './vocabulary';

export const spanish: Subject = {
  id: 'spanish',
  name: 'Espagnol',
  description: 'Ser ou estar, genre des noms, faux amis : les bases qui se perdent le plus vite.',
  category: 'languages',
  monogram: 'ES',
  ink: 2,
  version: 1,
  chapters: [vocabulary],
};
