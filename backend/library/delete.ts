import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import type { DeleteBookRequest } from "./types";

// Deletes a book entry.
export const deleteBook = api<DeleteBookRequest, void>(
  { expose: true, method: "DELETE", path: "/books/:id" },
  async (req) => {
    const result = await libraryDB.queryRow<{ id: number }>`
      DELETE FROM books 
      WHERE id = ${req.id}
      RETURNING id
    `;

    if (!result) {
      throw APIError.notFound("book not found");
    }
  }
);
