import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import { logAudit } from "./audit";
import type { DeleteBookRequest } from "./types";

// Deletes a book entry.
export const deleteBook = api<DeleteBookRequest, void>(
  { auth: true, expose: true, method: "DELETE", path: "/books/:id" },
  async (req) => {
    // Get book data for audit before deletion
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
      SELECT * FROM books WHERE id = ${req.id}
    `;

    if (!book) {
      throw APIError.notFound("book not found");
    }

    const result = await libraryDB.queryRow<{ id: number }>`
      DELETE FROM books 
      WHERE id = ${req.id}
      RETURNING id
    `;

    if (!result) {
      throw APIError.notFound("book not found");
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

    await logAudit('books', book.id, 'DELETE', bookData, null);
  }
);
