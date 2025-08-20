import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import { logAudit } from "./audit";
import type { UpdateBookRequest, Book } from "./types";

// Updates an existing book entry.
export const update = api<UpdateBookRequest, Book>(
  { auth: true, expose: true, method: "PUT", path: "/books/:id" },
  async (req) => {
    // Get old values for audit
    const oldBook = await libraryDB.queryRow<{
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

    if (!oldBook) {
      throw APIError.notFound("book not found");
    }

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

    if (req.category !== undefined) {
      updates.push(`category = $${paramIndex}`);
      params.push(req.category || null);
      paramIndex++;
    }

    if (req.genre !== undefined) {
      updates.push(`genre = $${paramIndex}`);
      params.push(req.genre || null);
      paramIndex++;
    }

    if (req.language !== undefined) {
      updates.push(`language = $${paramIndex}`);
      params.push(req.language || null);
      paramIndex++;
    }

    if (req.pages !== undefined) {
      updates.push(`pages = $${paramIndex}`);
      params.push(req.pages || null);
      paramIndex++;
    }

    if (req.publisher !== undefined) {
      updates.push(`publisher = $${paramIndex}`);
      params.push(req.publisher || null);
      paramIndex++;
    }

    if (req.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      params.push(req.description || null);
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
        RETURNING id, title, author, isbn, publication_year, cover_image_url,
                  category, genre, language, pages, publisher, description,
                  created_at, updated_at
      `;

      const book = await libraryDB.rawQueryRow<{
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
      }>(query, ...params);

      if (!book) {
        throw APIError.notFound("book not found");
      }

      const oldBookData = {
        id: oldBook.id,
        title: oldBook.title,
        author: oldBook.author,
        isbn: oldBook.isbn,
        publicationYear: oldBook.publication_year,
        coverImageUrl: oldBook.cover_image_url || undefined,
        category: oldBook.category || undefined,
        genre: oldBook.genre || undefined,
        language: oldBook.language || undefined,
        pages: oldBook.pages || undefined,
        publisher: oldBook.publisher || undefined,
        description: oldBook.description || undefined,
        createdAt: oldBook.created_at,
        updatedAt: oldBook.updated_at,
      };

      const newBookData = {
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

      await logAudit('books', book.id, 'UPDATE', oldBookData, newBookData);

      return newBookData;
    } catch (error: any) {
      if (error.code === "23505") {
        throw APIError.alreadyExists("book with this ISBN already exists");
      }
      throw error;
    }
  }
);
