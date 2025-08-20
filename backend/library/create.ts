import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import { logAudit } from "./audit";
import type { CreateBookRequest, Book } from "./types";

// Creates a new book entry.
export const create = api<CreateBookRequest, Book>(
  { auth: true, expose: true, method: "POST", path: "/books" },
  async (req) => {
    try {
      const book = await libraryDB.queryRow<{
        id: number;
        title: string;
        author: string;
        isbn: string;
        publication_year: number;
        cover_image_url: string | null;
        category: string | null;
        genre: string | null;
        language: string | null;
        pages: number | null;
        publisher: string | null;
        description: string | null;
        created_at: Date;
        updated_at: Date;
      }>`
        INSERT INTO books (
          title, author, isbn, publication_year, cover_image_url,
          category, genre, language, pages, publisher, description
        )
        VALUES (
          ${req.title}, ${req.author}, ${req.isbn}, ${req.publicationYear}, 
          ${req.coverImageUrl || null}, ${req.category || null}, ${req.genre || null},
          ${req.language || null}, ${req.pages || null}, ${req.publisher || null},
          ${req.description || null}
        )
        RETURNING *
      `;

      if (!book) {
        throw APIError.internal("failed to create book");
      }

      const bookData = {
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publicationYear: book.publication_year,
        coverImageUrl: book.cover_image_url || undefined,
        category: book.category || undefined,
        genre: book.genre || undefined,
        language: book.language || undefined,
        pages: book.pages || undefined,
        publisher: book.publisher || undefined,
        description: book.description || undefined,
        createdAt: book.created_at,
        updatedAt: book.updated_at,
      };

      await logAudit('books', book.id, 'CREATE', null, bookData);

      return bookData;
    } catch (error: any) {
      if (error.code === "23505") {
        throw APIError.alreadyExists("book with this ISBN already exists");
      }
      throw error;
    }
  }
);
