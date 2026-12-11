import { z } from 'zod';

/**
 * Schémas Zod des contenus pédagogiques. Ce fichier est la source de vérité
 * unique : les types de `types.ts` en sont inférés, et la validation complète
 * du catalogue tourne dans les tests (`catalog.test.ts`), pas au runtime.
 *
 * Pourquoi pas de validation au runtime : les contenus sont des modules
 * TypeScript compilés dans le bundle, donc une structure invalide est une
 * erreur de build détectée en CI. Parser le catalogue à chaque chargement de
 * page coûterait du temps à l'utilisateur pour vérifier quelque chose qui ne
 * peut plus changer. Les mêmes schémas resserviront tels quels le jour où les
 * contenus arriveront par une API, où la validation devient obligatoire.
 */

const nonEmpty = z.string().trim().min(1);

/** Identifiant stable, en minuscules : il entre dans l'historique utilisateur. */
export const idSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/, 'identifiant en minuscules, séparé par . ou -');

export const difficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const subjectCategorySchema = z.enum([
  'development',
  'languages',
  'project-management',
  'design',
  'other',
]);

/*
 * ---------------------------------------------------------------------------
 * Blocs de contenu
 * ---------------------------------------------------------------------------
 * Une explication n'est pas une chaîne de caractères : c'est une suite de
 * blocs typés. Ajouter un format d'explication se fait en ajoutant un membre à
 * cette union et une branche dans ContentBlocks, sans toucher au moteur.
 */

export const paragraphBlockSchema = z.object({
  type: z.literal('paragraph'),
  /** Les portions entre backticks sont rendues en code (voir RichText). */
  text: nonEmpty,
});

export const headingBlockSchema = z.object({
  type: z.literal('heading'),
  /** 3 ou 4 seulement : le titre de l'écran est un h1, la question un h2. */
  level: z.union([z.literal(3), z.literal(4)]),
  text: nonEmpty,
});

export const listBlockSchema = z.object({
  type: z.literal('list'),
  ordered: z.boolean(),
  items: z.array(nonEmpty).min(2),
});

export const codeBlockSchema = z.object({
  type: z.literal('code'),
  /** Étiquette affichée, pas un identifiant de coloration syntaxique. */
  language: nonEmpty,
  code: nonEmpty,
  filename: nonEmpty.optional(),
  caption: nonEmpty.optional(),
});

/**
 * Pas de `.refine` ici pour vérifier que chaque ligne a autant de cellules que
 * d'en-têtes : un schéma affiné devient un `ZodEffects`, que
 * `z.discriminatedUnion` refuse. L'invariant est donc vérifié dans
 * `catalog.test.ts`, ce qui le détecte au même moment, en CI.
 */
export const tableBlockSchema = z.object({
  type: z.literal('table'),
  headers: z.array(nonEmpty).min(2),
  rows: z.array(z.array(z.string())).min(1),
});

export const calloutBlockSchema = z.object({
  type: z.literal('callout'),
  /** `mistake` sert aux erreurs fréquentes, qui ont leur propre traitement. */
  variant: z.enum(['tip', 'warning', 'mistake']),
  text: nonEmpty,
});

export const linkBlockSchema = z.object({
  type: z.literal('link'),
  href: z.string().url(),
  label: nonEmpty,
});

export const imageBlockSchema = z.object({
  type: z.literal('image'),
  /** Chemin absolu depuis la racine du site. */
  src: z.string().startsWith('/'),
  /** Jamais vide : une illustration pédagogique porte toujours du sens. */
  alt: nonEmpty,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: nonEmpty.optional(),
});

export const contentBlockSchema = z.discriminatedUnion('type', [
  paragraphBlockSchema,
  headingBlockSchema,
  listBlockSchema,
  codeBlockSchema,
  tableBlockSchema,
  calloutBlockSchema,
  linkBlockSchema,
  imageBlockSchema,
]);

/*
 * ---------------------------------------------------------------------------
 * Questions
 * ---------------------------------------------------------------------------
 */

export const choiceSchema = z.object({
  /** Unique dans la question. Entre dans l'historique : jamais réutilisé. */
  id: idSchema,
  text: nonEmpty,
});

const questionBaseSchema = z.object({
  /** Convention : sujet.chapitre.numéro, vérifiée par les tests. */
  id: idSchema,
  /**
   * Notion révisée par la question, déclarée dans `Subject.concepts`.
   *
   * Plusieurs questions partagent volontairement la même notion, posées
   * autrement et sur un autre code : retomber sur un même piège dans un
   * habillage différent est ce qui distingue une réponse apprise par cœur
   * d'une notion comprise. Le champ existe pour que l'historique sache
   * lesquelles sont liées, et c'est ce qui permettra plus tard de dire
   * « cette notion-là te résiste » plutôt que « cette question-là ».
   *
   * Un registre plutôt qu'une chaîne libre : une faute de frappe créerait
   * silencieusement une notion jumelle, et le test du catalogue l'attrape.
   */
  concept: idSchema,
  difficulty: difficultySchema,
  /**
   * À incrémenter quand le SENS de la question change (énoncé, bonne réponse),
   * pas pour une faute de frappe. C'est ce qui permettra de distinguer plus
   * tard « j'ai raté cette question » de « cette question a changé depuis ».
   */
  revision: z.number().int().positive(),
  prompt: nonEmpty,
  /** Contexte avant les réponses : extrait de code, tableau, consigne. */
  context: z.array(contentBlockSchema).optional(),
  /** La correction pédagogique. Au moins un bloc : jamais de « faux » sec. */
  explanation: z.array(contentBlockSchema).min(1),
  tags: z.array(nonEmpty).optional(),
});

export const multipleChoiceQuestionSchema = questionBaseSchema
  .extend({
    format: z.literal('multiple-choice'),
    /** Exactement quatre propositions : le tuple l'impose dès la compilation. */
    choices: z.tuple([choiceSchema, choiceSchema, choiceSchema, choiceSchema]),
    correctChoiceId: idSchema,
  })
  .refine(
    (question) => question.choices.some((choice) => choice.id === question.correctChoiceId),
    'correctChoiceId doit désigner une des propositions',
  )
  .refine(
    (question) => new Set(question.choices.map((choice) => choice.id)).size === 4,
    'les identifiants des propositions doivent être uniques',
  );

export const trueFalseQuestionSchema = questionBaseSchema.extend({
  format: z.literal('true-false'),
  /** L'affirmation est dans `prompt` ; ceci est la réponse attendue. */
  answer: z.boolean(),
});

/**
 * Union discriminée sur `format`. `z.discriminatedUnion` n'accepte pas un
 * objet déjà affiné par `.refine`, d'où l'union classique : le coût est un
 * message d'erreur un peu moins direct dans les tests, et rien d'autre. Côté
 * TypeScript le discriminant fonctionne identiquement.
 */
export const questionSchema = z.union([multipleChoiceQuestionSchema, trueFalseQuestionSchema]);

/*
 * ---------------------------------------------------------------------------
 * Chapitres et sujets
 * ---------------------------------------------------------------------------
 */

/** Une notion révisable, à laquelle plusieurs questions peuvent se rattacher. */
export const conceptSchema = z.object({
  /** Convention : `<préfixe du sujet>.<notion>`, vérifiée par les tests. */
  id: idSchema,
  /** Libellé affichable, par exemple « Boucle d'événements ». */
  name: nonEmpty,
});

export const chapterSchema = z.object({
  id: idSchema,
  name: nonEmpty,
  description: nonEmpty.optional(),
  questions: z.array(questionSchema).min(1),
});

export const subjectSchema = z.object({
  id: idSchema,
  /**
   * Préfixe des identifiants de questions et de notions du sujet, par exemple
   * `ts` pour `typescript`.
   *
   * Déclaré ici et pas déduit : un identifiant doit rester lisible dans un
   * export de données, et `typescript.generics.001` serait pénible à écrire
   * quarante fois. Le sujet porte donc sa convention, et les tests la lisent
   * au lieu de connaître la liste des sujets.
   */
  idPrefix: z.string().regex(/^[a-z0-9]+$/, 'préfixe en minuscules, sans séparateur'),
  name: nonEmpty,
  /** Une phrase pour la carte de l'écran de sélection. */
  description: nonEmpty,
  category: subjectCategorySchema,
  /**
   * Monogramme de la vignette (2 ou 3 caractères). Pas d'emoji ni d'icône
   * importée : le système visuel est typographique, et un monogramme dans
   * l'encre de la catégorie ne demande aucun asset.
   */
  monogram: z.string().trim().min(1).max(3),
  /** 1 à 4 : choisit l'encre du design system pour ce sujet. */
  ink: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  /** Version du contenu du sujet, incrémentée à chaque ajout de questions. */
  version: z.number().int().positive(),
  /**
   * Registre des notions du sujet. Toute question doit référencer une entrée
   * d'ici, et toute entrée doit être utilisée : le test du catalogue vérifie
   * les deux sens, ce qui empêche aussi bien la faute de frappe que la notion
   * oubliée après la suppression de ses questions.
   */
  concepts: z.array(conceptSchema).min(1),
  chapters: z.array(chapterSchema).min(1),
});

export const catalogSchema = z.array(subjectSchema).min(1);
