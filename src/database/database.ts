import * as SQLite from "expo-sqlite";

// Singleton: una sola instancia de la base de datos para toda la app
let dbInstance: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (dbInstance === null) {
    dbInstance = await SQLite.openDatabaseAsync("mylibrary.db");
    await createTables(dbInstance);
  }

  return dbInstance;
};

const createTables = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  await db.execAsync(`
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        year INTEGER NOT NULL,
        genre TEXT NOT NULL,
        status TEXT DEFAULT 'nuevo',
        priority TEXT DEFAULT 'media',
        summary TEXT
      )
    `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS book_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    note_type TEXT NOT NULL,
    content TEXT NOT NULL,
    page_number INTEGER,
    FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE CASCADE
);
  `);
};
