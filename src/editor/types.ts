export type BlockType =
  | "text"
  | "heading"
  | "statement"
  | "image"
  | "image-text"
  | "video"
  | "quote"
  | "list"
  | "divider"
  | "accordion"
  | "tabs"
  | "button"
  | "quiz-mc"
  | "quiz-tf"
  | "knowledge-check";

export interface BaseBlock {
  id: string;
  type: BlockType;
}

export interface TextBlock extends BaseBlock {
  type: "text";
  html: string;
}

export interface HeadingBlock extends BaseBlock {
  type: "heading";
  text: string;
  level: 1 | 2 | 3;
}

export interface StatementBlock extends BaseBlock {
  type: "statement";
  text: string;
  attribution: string;
  style: "accent" | "dark" | "light";
}

export interface ImageBlock extends BaseBlock {
  type: "image";
  src: string;
  alt: string;
  caption: string;
  file?: File;
}

export interface ImageTextBlock extends BaseBlock {
  type: "image-text";
  imageSrc: string;
  imageAlt: string;
  imageFile?: File;
  html: string;
  imagePosition: "left" | "right";
}

export interface VideoBlock extends BaseBlock {
  type: "video";
  src: string;
  file?: File;
  caption: string;
}

export interface QuoteBlock extends BaseBlock {
  type: "quote";
  text: string;
  attribution: string;
}

export interface ListBlock extends BaseBlock {
  type: "list";
  items: string[];
  style: "bullet" | "numbered" | "icon";
}

export interface DividerBlock extends BaseBlock {
  type: "divider";
  style: "line" | "space" | "dots";
}

export interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

export interface AccordionBlock extends BaseBlock {
  type: "accordion";
  items: AccordionItem[];
}

export interface TabItem {
  id: string;
  title: string;
  content: string;
}

export interface TabsBlock extends BaseBlock {
  type: "tabs";
  items: TabItem[];
}

export interface ButtonBlock extends BaseBlock {
  type: "button";
  text: string;
  url: string;
  style: "primary" | "outline" | "ghost";
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizMCBlock extends BaseBlock {
  type: "quiz-mc";
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  feedback: string;
}

export interface QuizTFBlock extends BaseBlock {
  type: "quiz-tf";
  statement: string;
  correctAnswer: boolean;
  feedback: string;
}

export interface KnowledgeCheckBlock extends BaseBlock {
  type: "knowledge-check";
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export type EditorBlock =
  | TextBlock
  | HeadingBlock
  | StatementBlock
  | ImageBlock
  | ImageTextBlock
  | VideoBlock
  | QuoteBlock
  | ListBlock
  | DividerBlock
  | AccordionBlock
  | TabsBlock
  | ButtonBlock
  | QuizMCBlock
  | QuizTFBlock
  | KnowledgeCheckBlock;

export interface Lesson {
  id: string;
  title: string;
  blocks: EditorBlock[];
}

export interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface ThemeSettings {
  accentColor: string;
  fontFamily: string;
  coverImage: string;
  coverImageFile?: File;
  logo: string;
  logoFile?: File;
}

export interface CourseSettings {
  title: string;
  description: string;
  passingScore: number;
}

export interface EditorCourse {
  settings: CourseSettings;
  theme: ThemeSettings;
  sections: Section[];
}

export const BLOCK_CATEGORIES = {
  content: {
    label: "Content",
    blocks: [
      { type: "text" as BlockType, label: "Text", desc: "Rich text paragraph" },
      { type: "heading" as BlockType, label: "Heading", desc: "Section heading" },
      { type: "statement" as BlockType, label: "Statement", desc: "Highlighted callout" },
      { type: "list" as BlockType, label: "List", desc: "Bullet or numbered list" },
      { type: "quote" as BlockType, label: "Quote", desc: "Blockquote with attribution" },
      { type: "button" as BlockType, label: "Button", desc: "Call to action button" },
    ],
  },
  media: {
    label: "Media",
    blocks: [
      { type: "image" as BlockType, label: "Image", desc: "Full-width image" },
      { type: "image-text" as BlockType, label: "Image & Text", desc: "Side-by-side layout" },
      { type: "video" as BlockType, label: "Video", desc: "Video player" },
    ],
  },
  interactive: {
    label: "Interactive",
    blocks: [
      { type: "accordion" as BlockType, label: "Accordion", desc: "Expandable sections" },
      { type: "tabs" as BlockType, label: "Tabs", desc: "Tabbed content panels" },
    ],
  },
  assessment: {
    label: "Assessment",
    blocks: [
      { type: "quiz-mc" as BlockType, label: "Multiple Choice", desc: "Graded question" },
      { type: "quiz-tf" as BlockType, label: "True / False", desc: "Graded statement" },
      { type: "knowledge-check" as BlockType, label: "Knowledge Check", desc: "Ungraded check" },
    ],
  },
  structure: {
    label: "Structure",
    blocks: [
      { type: "divider" as BlockType, label: "Divider", desc: "Visual separator" },
    ],
  },
};
