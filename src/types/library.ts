import { COLORS } from "../styles/appStyles";

export type BookStatus =
  | "nuevo"
  | "en_lectura"
  | "leido"
  | "abandonado"
  | "pausado"
  | "finalizado";
export type BookPriority = "alta" | "media" | "baja";
export type NoteType = "frase" | "idea" | "aprendizaje";

export interface Book {
  id?: number;
  title: string;
  author: string;
  year: number;
  genre: string;
  status: BookStatus;
  priority: BookPriority;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewBook {
  title: string;
  author: string;
  year: number;
  genre: string;
}

export interface BookFormState {
  title: string;
  author: string;
  year: string;
  genre: string;
  status: BookStatus;
  priority: BookPriority;
}

export interface BookNote {
  id?: number;
  book_id: number | undefined;
  note_type: NoteType;
  content: string;
  page_number: number | null;
  created_at: string;
}

export interface NoteFormState {
  note_type: NoteType;
  content: string;
  page_number: string;
}

export const STATUS_MAP: Record<BookStatus, { label: string; color: string }> =
  {
    nuevo: {
      label: "Por leer",
      color: COLORS.textMedium,
    },
    en_lectura: {
      label: "En lectura",
      color: COLORS.primary,
    },
    leido: {
      label: "Terminado",
      color: COLORS.success,
    },
    pausado: {
      label: "Pausado",
      color: COLORS.warning,
    },
    abandonado: {
      label: "Abandonado",
      color: COLORS.danger,
    },
    finalizado: {
      label: "finalizado",
      color: COLORS.success,
    },
  };

export const PRIORITY_MAP: Record<
  BookPriority,
  { label: string; color: string }
> = {
  alta: {
    label: "Alta",
    color: COLORS.danger,
  },
  media: {
    label: "Media",
    color: COLORS.warning,
  },
  baja: {
    label: "Baja",
    color: COLORS.success,
  },
};

export const NOTE_TYPE_MAP: Record<NoteType, { label: string; color: string }> =
  {
    frase: {
      label: "Frase célebre",
      color: COLORS.secondary,
    },
    idea: {
      label: "Idea propia",
      color: COLORS.warning,
    },
    aprendizaje: {
      label: "Aprendizaje",
      color: COLORS.primary,
    },
  };
