import { api } from "encore.dev/api";
import { libraryDB } from "./db";
import type { BookClassification } from "./types";

// Gets available book classifications (categories, genres, languages).
export const getClassifications = api<void, BookClassification>(
  { expose: true, method: "GET", path: "/books/classifications" },
  async () => {
    const [categories, genres, languages] = await Promise.all([
      libraryDB.queryAll<{ category: string }>`
        SELECT DISTINCT category 
        FROM books 
        WHERE category IS NOT NULL 
        ORDER BY category
      `,
      libraryDB.queryAll<{ genre: string }>`
        SELECT DISTINCT genre 
        FROM books 
        WHERE genre IS NOT NULL 
        ORDER BY genre
      `,
      libraryDB.queryAll<{ language: string }>`
        SELECT DISTINCT language 
        FROM books 
        WHERE language IS NOT NULL 
        ORDER BY language
      `,
    ]);

    return {
      categories: categories.map(c => c.category),
      genres: genres.map(g => g.genre),
      languages: languages.map(l => l.language),
    };
  }
);
