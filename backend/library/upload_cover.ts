import { api, APIError } from "encore.dev/api";
import { libraryDB } from "./db";
import { bookCoversBucket } from "./storage";
import type { UploadCoverRequest, UploadCoverResponse } from "./types";

// Generates a signed upload URL for book cover images.
export const uploadCover = api<UploadCoverRequest, UploadCoverResponse>(
  { expose: true, method: "POST", path: "/books/:bookId/upload-cover" },
  async (req) => {
    // Verify book exists
    const book = await libraryDB.queryRow<{ id: number }>`
      SELECT id FROM books WHERE id = ${req.bookId}
    `;

    if (!book) {
      throw APIError.notFound("book not found");
    }

    const fileName = `book-${req.bookId}-${Date.now()}.jpg`;
    
    const { url: uploadUrl } = await bookCoversBucket.signedUploadUrl(fileName, {
      ttl: 3600, // 1 hour
    });

    const imageUrl = bookCoversBucket.publicUrl(fileName);

    return {
      uploadUrl,
      imageUrl,
    };
  }
);
