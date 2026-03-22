import { useReducer, useEffect, useCallback } from "react";
import { v4 as uuid } from "uuid";
import type {
  EditorCourse, EditorBlock, CourseSettings, ThemeSettings,
  BlockType, Section, Lesson,
} from "../types";

type Action =
  | { type: "ADD_BLOCK"; lessonId: string; blockType: BlockType; index?: number }
  | { type: "UPDATE_BLOCK"; lessonId: string; blockId: string; data: Partial<EditorBlock> }
  | { type: "REMOVE_BLOCK"; lessonId: string; blockId: string }
  | { type: "REORDER_BLOCKS"; lessonId: string; oldIndex: number; newIndex: number }
  | { type: "DUPLICATE_BLOCK"; lessonId: string; blockId: string }
  | { type: "ADD_SECTION" }
  | { type: "UPDATE_SECTION"; sectionId: string; title: string }
  | { type: "REMOVE_SECTION"; sectionId: string }
  | { type: "ADD_LESSON"; sectionId: string }
  | { type: "UPDATE_LESSON"; lessonId: string; title: string }
  | { type: "REMOVE_LESSON"; lessonId: string }
  | { type: "UPDATE_SETTINGS"; settings: Partial<CourseSettings> }
  | { type: "UPDATE_THEME"; theme: Partial<ThemeSettings> }
  | { type: "LOAD"; course: EditorCourse };

function createDefaultBlock(blockType: BlockType): EditorBlock {
  const id = uuid();
  switch (blockType) {
    case "text":
      return { id, type: "text", html: "" };
    case "heading":
      return { id, type: "heading", text: "", level: 2 };
    case "statement":
      return { id, type: "statement", text: "", attribution: "", style: "accent" };
    case "image":
      return { id, type: "image", src: "", alt: "", caption: "" };
    case "image-text":
      return { id, type: "image-text", imageSrc: "", imageAlt: "", html: "", imagePosition: "left" };
    case "video":
      return { id, type: "video", src: "", caption: "" };
    case "quote":
      return { id, type: "quote", text: "", attribution: "" };
    case "list":
      return { id, type: "list", items: ["", "", ""], style: "bullet" };
    case "divider":
      return { id, type: "divider", style: "line" };
    case "accordion":
      return {
        id, type: "accordion",
        items: [
          { id: uuid(), title: "Section 1", content: "" },
          { id: uuid(), title: "Section 2", content: "" },
        ],
      };
    case "tabs":
      return {
        id, type: "tabs",
        items: [
          { id: uuid(), title: "Tab 1", content: "" },
          { id: uuid(), title: "Tab 2", content: "" },
        ],
      };
    case "button":
      return { id, type: "button", text: "Learn More", url: "#", style: "primary" };
    case "quiz-mc":
      return {
        id, type: "quiz-mc", question: "", feedback: "",
        options: [
          { id: uuid(), text: "" },
          { id: uuid(), text: "" },
          { id: uuid(), text: "" },
        ],
        correctOptionId: "",
      };
    case "quiz-tf":
      return { id, type: "quiz-tf", statement: "", correctAnswer: true, feedback: "" };
    case "knowledge-check":
      return {
        id, type: "knowledge-check", question: "", explanation: "",
        options: [
          { id: uuid(), text: "" },
          { id: uuid(), text: "" },
        ],
        correctOptionId: "",
      };
  }
}

function createDefaultCourse(): EditorCourse {
  const lessonId = uuid();
  return {
    settings: { title: "Untitled Course", description: "", passingScore: 70 },
    theme: {
      accentColor: "#3b82f6",
      fontFamily: "Inter",
      coverImage: "",
      logo: "",
    },
    sections: [
      {
        id: uuid(),
        title: "Section 1",
        lessons: [{ id: lessonId, title: "Lesson 1", blocks: [] }],
      },
    ],
  };
}

function mapLessonBlocks(
  sections: Section[],
  lessonId: string,
  fn: (blocks: EditorBlock[]) => EditorBlock[]
): Section[] {
  return sections.map((s) => ({
    ...s,
    lessons: s.lessons.map((l) =>
      l.id === lessonId ? { ...l, blocks: fn(l.blocks) } : l
    ),
  }));
}

function reducer(state: EditorCourse, action: Action): EditorCourse {
  switch (action.type) {
    case "ADD_BLOCK": {
      const block = createDefaultBlock(action.blockType);
      return {
        ...state,
        sections: mapLessonBlocks(state.sections, action.lessonId, (blocks) => {
          const newBlocks = [...blocks];
          if (action.index !== undefined) {
            newBlocks.splice(action.index, 0, block);
          } else {
            newBlocks.push(block);
          }
          return newBlocks;
        }),
      };
    }
    case "UPDATE_BLOCK":
      return {
        ...state,
        sections: mapLessonBlocks(state.sections, action.lessonId, (blocks) =>
          blocks.map((b) =>
            b.id === action.blockId ? ({ ...b, ...action.data } as EditorBlock) : b
          )
        ),
      };
    case "REMOVE_BLOCK":
      return {
        ...state,
        sections: mapLessonBlocks(state.sections, action.lessonId, (blocks) =>
          blocks.filter((b) => b.id !== action.blockId)
        ),
      };
    case "DUPLICATE_BLOCK":
      return {
        ...state,
        sections: mapLessonBlocks(state.sections, action.lessonId, (blocks) => {
          const idx = blocks.findIndex((b) => b.id === action.blockId);
          if (idx === -1) return blocks;
          const clone = { ...JSON.parse(JSON.stringify(blocks[idx])), id: uuid() };
          const newBlocks = [...blocks];
          newBlocks.splice(idx + 1, 0, clone);
          return newBlocks;
        }),
      };
    case "REORDER_BLOCKS":
      return {
        ...state,
        sections: mapLessonBlocks(state.sections, action.lessonId, (blocks) => {
          const newBlocks = [...blocks];
          const [moved] = newBlocks.splice(action.oldIndex, 1);
          newBlocks.splice(action.newIndex, 0, moved);
          return newBlocks;
        }),
      };
    case "ADD_SECTION": {
      const newSection: Section = {
        id: uuid(),
        title: `Section ${state.sections.length + 1}`,
        lessons: [{ id: uuid(), title: "Lesson 1", blocks: [] }],
      };
      return { ...state, sections: [...state.sections, newSection] };
    }
    case "UPDATE_SECTION":
      return {
        ...state,
        sections: state.sections.map((s) =>
          s.id === action.sectionId ? { ...s, title: action.title } : s
        ),
      };
    case "REMOVE_SECTION":
      return {
        ...state,
        sections: state.sections.filter((s) => s.id !== action.sectionId),
      };
    case "ADD_LESSON": {
      return {
        ...state,
        sections: state.sections.map((s) => {
          if (s.id !== action.sectionId) return s;
          const newLesson: Lesson = {
            id: uuid(),
            title: `Lesson ${s.lessons.length + 1}`,
            blocks: [],
          };
          return { ...s, lessons: [...s.lessons, newLesson] };
        }),
      };
    }
    case "UPDATE_LESSON":
      return {
        ...state,
        sections: state.sections.map((s) => ({
          ...s,
          lessons: s.lessons.map((l) =>
            l.id === action.lessonId ? { ...l, title: action.title } : l
          ),
        })),
      };
    case "REMOVE_LESSON":
      return {
        ...state,
        sections: state.sections.map((s) => ({
          ...s,
          lessons: s.lessons.filter((l) => l.id !== action.lessonId),
        })),
      };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case "UPDATE_THEME":
      return { ...state, theme: { ...state.theme, ...action.theme } };
    case "LOAD":
      return action.course;
    default:
      return state;
  }
}

const STORAGE_KEY = "scorm-editor-draft-v2";

export function useEditorState() {
  const [course, dispatch] = useReducer(reducer, null, () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...createDefaultCourse(), ...JSON.parse(saved) };
    } catch {}
    return createDefaultCourse();
  });

  // Auto-save (strip File objects)
  useEffect(() => {
    const t = setTimeout(() => {
      const toSave = JSON.parse(JSON.stringify(course, (key, val) =>
        key === "file" || key === "imageFile" || key === "logoFile" || key === "coverImageFile"
          ? undefined
          : val
      ));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    }, 500);
    return () => clearTimeout(t);
  }, [course]);

  return {
    course,
    dispatch,
    // Block actions (require lessonId)
    addBlock: useCallback((lessonId: string, blockType: BlockType, index?: number) =>
      dispatch({ type: "ADD_BLOCK", lessonId, blockType, index }), []),
    updateBlock: useCallback((lessonId: string, blockId: string, data: Partial<EditorBlock>) =>
      dispatch({ type: "UPDATE_BLOCK", lessonId, blockId, data }), []),
    removeBlock: useCallback((lessonId: string, blockId: string) =>
      dispatch({ type: "REMOVE_BLOCK", lessonId, blockId }), []),
    duplicateBlock: useCallback((lessonId: string, blockId: string) =>
      dispatch({ type: "DUPLICATE_BLOCK", lessonId, blockId }), []),
    reorderBlocks: useCallback((lessonId: string, oldIndex: number, newIndex: number) =>
      dispatch({ type: "REORDER_BLOCKS", lessonId, oldIndex, newIndex }), []),
    // Structure actions
    addSection: useCallback(() => dispatch({ type: "ADD_SECTION" }), []),
    updateSection: useCallback((sectionId: string, title: string) =>
      dispatch({ type: "UPDATE_SECTION", sectionId, title }), []),
    removeSection: useCallback((sectionId: string) =>
      dispatch({ type: "REMOVE_SECTION", sectionId }), []),
    addLesson: useCallback((sectionId: string) =>
      dispatch({ type: "ADD_LESSON", sectionId }), []),
    updateLesson: useCallback((lessonId: string, title: string) =>
      dispatch({ type: "UPDATE_LESSON", lessonId, title }), []),
    removeLesson: useCallback((lessonId: string) =>
      dispatch({ type: "REMOVE_LESSON", lessonId }), []),
    // Settings
    updateSettings: useCallback((settings: Partial<CourseSettings>) =>
      dispatch({ type: "UPDATE_SETTINGS", settings }), []),
    updateTheme: useCallback((theme: Partial<ThemeSettings>) =>
      dispatch({ type: "UPDATE_THEME", theme }), []),
    resetCourse: useCallback(() => {
      localStorage.removeItem(STORAGE_KEY);
      dispatch({ type: "LOAD", course: createDefaultCourse() });
    }, []),
  };
}
