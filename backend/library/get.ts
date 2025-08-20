import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import type { GetBookRequest, Book } from "./types";

// Retrieves a specific book by ID.
export const get = api<GetBookRequest, Book>(
  { expose: true, method: "GET", path: "/books/:id" },
  async (req) => {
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
      SELECT id, title, author, isbn, publication_year, cover_image_url,
             category, genre, language, pages, publisher, description,
             created_at, updated_at
      FROM books 
      WHERE id = ${req.id}
    `;

    if (!book) {
      throw APIError.notFound("book not found");
    }

    return {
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
  }
);
