import type { z } from 'zod';
import type {
  calloutBlockSchema,
  chapterSchema,
  choiceSchema,
  conceptSchema,
  codeBlockSchema,
  contentBlockSchema,
  difficultySchema,
  headingBlockSchema,
  imageBlockSchema,
  linkBlockSchema,
  listBlockSchema,
  multipleChoiceQuestionSchema,
  paragraphBlockSchema,
  questionSchema,
  subjectCategorySchema,
  subjectSchema,
  tableBlockSchema,
  trueFalseQuestionSchema,
} from './schemas';

/**
 * Types du domaine pédagogique, inférés des schémas Zod : une seule définition
 * à maintenir, et un contenu qui compile est un contenu dont la forme est
 * conforme au schéma.
 */

export type Difficulty = z.infer<typeof difficultySchema>;
export type SubjectCategory = z.infer<typeof subjectCategorySchema>;

export type ParagraphBlock = z.infer<typeof paragraphBlockSchema>;
export type HeadingBlock = z.infer<typeof headingBlockSchema>;
export type ListBlock = z.infer<typeof listBlockSchema>;
export type CodeBlock = z.infer<typeof codeBlockSchema>;
export type TableBlock = z.infer<typeof tableBlockSchema>;
export type CalloutBlock = z.infer<typeof calloutBlockSchema>;
export type LinkBlock = z.infer<typeof linkBlockSchema>;
export type ImageBlock = z.infer<typeof imageBlockSchema>;
export type ContentBlock = z.infer<typeof contentBlockSchema>;

export type Choice = z.infer<typeof choiceSchema>;
export type MultipleChoiceQuestion = z.infer<typeof multipleChoiceQuestionSchema>;
export type TrueFalseQuestion = z.infer<typeof trueFalseQuestionSchema>;
export type Question = z.infer<typeof questionSchema>;
/** Discriminant des questions : 'multiple-choice' ou 'true-false'. */
export type QuestionFormat = Question['format'];

export type Concept = z.infer<typeof conceptSchema>;
export type Chapter = z.infer<typeof chapterSchema>;
export type Subject = z.infer<typeof subjectSchema>;

/** Filtre de sélection des questions d'une session. */
export interface QuestionFilter {
  chapterIds?: string[];
  difficulties?: Difficulty[];
  formats?: QuestionFormat[];
  /** Notions à réviser, pour une session ciblée sur des lacunes. */
  concepts?: string[];
}
