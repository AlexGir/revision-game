import type { Chapter } from '../../types';

/**
 * Espagnol, bases et faux amis.
 *
 * Ce chapitre existe aussi pour vérifier que le moteur ne suppose rien du
 * domaine : aucun bloc de code, une autre catégorie, et des explications qui
 * tiennent en deux blocs.
 */
export const vocabulary: Chapter = {
  id: 'vocabulary',
  name: 'Bases et faux amis',
  description: "Ser ou estar, genre des noms, et les mots qui ne veulent pas dire ce qu'on croit.",
  questions: [
    {
      id: 'es.vocabulary.001',
      concept: 'es.ser-estar',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Comment dire « je suis fatigué » (état passager) ?',
      choices: [
        { id: 'a', text: 'Estoy cansado' },
        { id: 'b', text: 'Soy cansado' },
        { id: 'c', text: 'Tengo cansado' },
        { id: 'd', text: 'Hay cansado' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: '`Estar` sert aux états et aux situations temporaires, `ser` aux caractéristiques durables. La fatigue est un état : « estoy cansado ».',
        },
        {
          type: 'table',
          headers: ['Phrase', 'Sens'],
          rows: [
            ['Estoy aburrido', "Je m'ennuie (maintenant)"],
            ['Soy aburrido', "Je suis quelqu'un d'ennuyeux"],
            ['Está listo', 'Il est prêt'],
            ['Es listo', 'Il est malin'],
          ],
        },
      ],
      tags: ['ser-estar'],
    },
    {
      id: 'es.vocabulary.002',
      concept: 'es.false-friends',
      format: 'true-false',
      difficulty: 'beginner',
      revision: 1,
      prompt: '« Embarazada » signifie « embarrassée ».',
      answer: false,
      explanation: [
        {
          type: 'paragraph',
          text: '« Embarazada » veut dire « enceinte ». Pour « embarrassé » au sens de gêné, on dit « avergonzado » ou « incómodo ».',
        },
        {
          type: 'callout',
          variant: 'mistake',
          text: "C'est l'un des faux amis les plus coûteux de l'espagnol, et il circule aussi en anglais (« embarrassed »), ce qui le rend doublement piégeux.",
        },
      ],
      tags: ['faux-amis'],
    },
    {
      id: 'es.vocabulary.003',
      concept: 'es.gender',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: '« El agua » est un nom féminin, malgré son article masculin.',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: "« Agua » est féminin : on dit « el agua fría », avec un adjectif accordé au féminin. L'article « el » est là pour des raisons de prononciation, devant un nom féminin commençant par un « a » tonique.",
        },
        {
          type: 'list',
          ordered: false,
          items: ['el agua fría, las aguas frías', 'el alma generosa', 'el hacha nueva'],
        },
      ],
      tags: ['genre'],
    },
    {
      id: 'es.vocabulary.004',
      concept: 'es.ser-estar',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Quelle forme convient : « Ella ___ médica » (elle est médecin) ?',
      choices: [
        { id: 'a', text: 'es' },
        { id: 'b', text: 'está' },
        { id: 'c', text: 'tiene' },
        { id: 'd', text: 'hay' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "Une profession est une caractéristique durable : elle prend `ser`. « Ella es médica ». Avec `estar`, la phrase parlerait d'une situation du moment, ce qui ne se dit pas pour un métier.",
        },
      ],
      tags: ['ser-estar'],
    },
    {
      id: 'es.vocabulary.005',
      concept: 'es.false-friends',
      format: 'true-false',
      difficulty: 'intermediate',
      revision: 1,
      prompt: '« Actualmente » se traduit par « actuellement ».',
      answer: true,
      explanation: [
        {
          type: 'paragraph',
          text: '« Actualmente » veut bien dire « actuellement, en ce moment ». Le faux ami est du côté anglais : « actually » signifie « en réalité », et se dit « en realidad » en espagnol.',
        },
      ],
      tags: ['faux-amis'],
    },
    {
      id: 'es.vocabulary.006',
      concept: 'es.haber',
      format: 'multiple-choice',
      difficulty: 'beginner',
      revision: 1,
      prompt: 'Comment traduire « il y a trois chaises » ?',
      choices: [
        { id: 'a', text: 'Hay tres sillas' },
        { id: 'b', text: 'Son tres sillas' },
        { id: 'c', text: 'Están tres sillas' },
        { id: 'd', text: 'Tiene tres sillas' },
      ],
      correctChoiceId: 'a',
      explanation: [
        {
          type: 'paragraph',
          text: "`Hay` est la forme impersonnelle de `haber` : elle sert à dire l'existence, au singulier comme au pluriel, et ne s'accorde jamais.",
        },
        {
          type: 'callout',
          variant: 'tip',
          text: "`Hay` annonce quelque chose d'indéfini (« il y a une chaise »), `estar` localise quelque chose de déjà connu (« la chaise est dans la cuisine »).",
        },
      ],
      tags: ['grammaire'],
    },
  ],
};
