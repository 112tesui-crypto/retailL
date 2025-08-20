import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { libraryDB } from "./db";
import type { ListBooksResponse } from "./types";

interface ListBooksParams {
  search?: Query<string>;
  author?: Query<string>;
  yearFrom?: Query<number>;
  yearTo?: Query<number>;
  limit?: Query<number>;
  offset?: Query<number>;
}

// Retrieves all books with optional search and filter parameters.
export const list = api<ListBooksParams, ListBooksResponse>(
  { expose: true, method: "GET", path: "/books" },
  async (params) => {
    const limit = params.limit || 50;
    const offset = params.offset || 0;
    
    let whereConditions: string[] = [];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (params.search) {
      whereConditions.push(`(title ILIKE $${paramIndex} OR author ILIKE $${paramIndex})`);
      queryParams.push(`%${params.search}%`);
      paramIndex++;
    }

    if (params.author) {
      whereConditions.push(`author ILIKE $${paramIndex}`);
      queryParams.push(`%${params.author}%`);
      paramIndex++;
    }

    if (params.yearFrom) {
      whereConditions.push(`publication_year >= $${paramIndex}`);
      queryParams.push(params.yearFrom);
      paramIndex++;
    }

    if (params.yearTo) {
      whereConditions.push(`publication_year <= $${paramIndex}`);
      queryParams.push(params.yearTo);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM books ${whereClause}`;
    const countResult = await libraryDB.rawQueryRow<{ count: number }>(countQuery, ...queryParams);
    const total = countResult?.count || 0;

    // Get books
    const booksQuery = `
      SELECT id, title, author, isbn, publication_year, cover_image_url, created_at, updated_at
      FROM books 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    const books = await libraryDB.rawQueryAll<{
      id: number;
      title: string;
      author: string;
      isbn: string;
      publication_year: number;
      cover_image_url: string | null;
      created_at: Date;
      updated_at: Date;
    }>(booksQuery, ...queryParams, limit, offset);

    return {
      books: books.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publicationYear: book.publication_year,
        coverImageUrl: book.cover_image_url || undefined,
        createdAt: book.created_at,
        updatedAt: book.updated_at,
      })),
      total,
    };
  }
);
