import { getDatabase } from "../database/database";
import { BookNote, NoteType } from "../types/library";

export const noteService = {
  async create(note: Omit<BookNote, "id" | "created_at">): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(
      "INSERT INTO book_notes (book_id, note_type, content, page_number) VALUES (?, ?, ?, ?)",
      [note.book_id!, note.note_type, note.content, note.page_number]
    );

    return result.lastInsertRowId;
  },

  async getByBookId(bookId: number): Promise<BookNote[]> {
    const db = await getDatabase();

    const notes = await db.getAllAsync<BookNote>(
      `SELECT * FROM book_notes WHERE book_id = ? ORDER BY id DESC`,
      [bookId]
    );

    return notes;
  },

  async getById(id: number): Promise<BookNote | null> {
    const db = await getDatabase();

    const note = await db.getFirstAsync<BookNote>(
      `SELECT * FROM book_notes WHERE id = ?`,
      [id]
    );

    return note;
  },

  async update(
    id: number,
    note_type: NoteType,
    content: string,
    page_number: number | null
  ): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(
      `UPDATE book_notes SET note_type = ?, content = ?, page_number = ? WHERE id = ?`,
      [note_type, content, page_number, id]
    );

    return result.changes;
  },

  async delete(id: number): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(`DELETE FROM book_notes WHERE id = ?`, [
      id,
    ]);

    return result.changes;
  },
};
