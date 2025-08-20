import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import type { CreateBookRequest, Book } from "./types";

// Creates a new book entry.
export const create = api<CreateBookRequest, Book>(
  { expose: true, method: "POST", path: "/books" },
  async (req) => {
    try {
      const book = await libraryDB.queryRow<{
        id: number;
        title: string;
        author: string;
        isbn: string;
        publication_year: number;
        cover_image_url: string | null;
        created_at: Date;
        updated_at: Date;
      }>`
        INSERT INTO books (title, author, isbn, publication_year, cover_image_url)
        VALUES (${req.title}, ${req.author}, ${req.isbn}, ${req.publicationYear}, ${req.coverImageUrl || null})
        RETURNING *
      `;

      if (!book) {
        throw APIError.internal("failed to create book");
      }

      return {
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publicationYear: book.publication_year,
        coverImageUrl: book.cover_image_url || undefined,
        createdAt: book.created_at,
        updatedAt: book.updated_at,
      };
    } catch (error: any) {
      if (error.code === "23505") { // unique constraint violation
        throw APIError.alreadyExists("book with this ISBN already exists");
      }
      throw error;
    }
  }
);
