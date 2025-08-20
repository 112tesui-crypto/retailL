export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  coverImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  coverImageUrl?: string;
}

export interface UpdateBookRequest {
  id: number;
  title?: string;
  author?: string;
  isbn?: string;
  publicationYear?: number;
  coverImageUrl?: string;
}

export interface ListBooksRequest {
  search?: string;
  author?: string;
  yearFrom?: number;
  yearTo?: number;
  limit?: number;
  offset?: number;
}

export interface ListBooksResponse {
  books: Book[];
  total: number;
}

export interface GetBookRequest {
  id: number;
}

export interface DeleteBookRequest {
  id: number;
}

export interface UploadCoverRequest {
  bookId: number;
}

export interface UploadCoverResponse {
  uploadUrl: string;
  imageUrl: string;
}
