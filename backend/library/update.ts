import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import type { UpdateBookRequest, Book } from "./types";

// Updates an existing book entry.
export const update = api<UpdateBookRequest, Book>(
  { expose: true, method: "PUT", path: "/books/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (req.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      params.push(req.title);
      paramIndex++;
    }

    if (req.author !== undefined) {
      updates.push(`author = $${paramIndex}`);
      params.push(req.author);
      paramIndex++;
    }

    if (req.isbn !== undefined) {
      updates.push(`isbn = $${paramIndex}`);
      params.push(req.isbn);
      paramIndex++;
    }

    if (req.publicationYear !== undefined) {
      updates.push(`publication_year = $${paramIndex}`);
      params.push(req.publicationYear);
      paramIndex++;
    }

    if (req.coverImageUrl !== undefined) {
      updates.push(`cover_image_url = $${paramIndex}`);
      params.push(req.coverImageUrl || null);
      paramIndex++;
    }

    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }

    updates.push(`updated_at = NOW()`);
    params.push(req.id);

    try {
      const query = `
        UPDATE books 
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id, title, author, isbn, publication_year, cover_image_url, created_at, updated_at
      `;

      const book = await libraryDB.rawQueryRow<{
        id: number;
        title: string;
        author: string;
        isbn: string;
        publication_year: number;
        cover_image_url: string | null;
        created_at: Date;
        updated_at: Date;
      }>(query, ...params);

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
