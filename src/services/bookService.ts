import { getDatabase } from "../database/database";
import {
  Book,
  BookFormState,
  BookPriority,
  BookStatus,
} from "../types/library";

export const bookService = {
  async create(book: {
    title: string;
    author: string;
    year: number;
    genre: string;
    status: BookStatus;
    priority: BookPriority;
  }): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(
      "INSERT INTO books (title, author, year, genre, status, priority) VALUES (?, ?, ?, ?, ?, ?)",
      [
        book.title,
        book.author,
        book.year,
        book.genre,
        book.status,
        book.priority,
      ]
    );

    return result.lastInsertRowId;
  },

  async getAll(): Promise<Book[]> {
    const db = await getDatabase();

    const books = await db.getAllAsync<Book>(
      `SELECT * FROM books ORDER BY title ASC`
    );

    return books;
  },

  async getById(id: number): Promise<Book | null> {
    const db = await getDatabase();

    const book = await db.getFirstAsync<Book>(
      `SELECT * FROM books WHERE id = ?`,
      [id]
    );

    return book;
  },

  async update(
    id: number,
    book: {
      title: string;
      author: string;
      year: number;
      genre: string;
      status: BookStatus;
      priority: BookPriority;
    }
  ): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(
      `UPDATE books SET title = ?, author = ?, year = ?, genre = ?, status = ?, priority= ? WHERE id = ?`,
      [
        book.title,
        book.author,
        book.year,
        book.genre,
        book.status,
        book.priority,
        id,
      ]
    );

    return result.changes;
  },

  async updateState(id: number, state: BookStatus): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(
      `UPDATE books SET status = ? WHERE id = ?`,
      [state, id]
    );

    return result.lastInsertRowId;
  },

  async delete(id: number): Promise<number> {
    const db = await getDatabase();

    const result = await db.runAsync(`DELETE FROM books WHERE id = ?`, [id]);

    return result.lastInsertRowId;
  },
};
