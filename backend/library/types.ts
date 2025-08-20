export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  coverImageUrl?: string;
  category?: string;
  genre?: string;
  language?: string;
  pages?: number;
  publisher?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  coverImageUrl?: string;
  category?: string;
  genre?: string;
  language?: string;
  pages?: number;
  publisher?: string;
  description?: string;
}

export interface UpdateBookRequest {
  id: number;
  title?: string;
  author?: string;
  isbn?: string;
  publicationYear?: number;
  coverImageUrl?: string;
  category?: string;
  genre?: string;
  language?: string;
  pages?: number;
  publisher?: string;
  description?: string;
}

export interface ListBooksRequest {
  search?: string;
  author?: string;
  category?: string;
  genre?: string;
  language?: string;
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

export interface AuditLog {
  id: number;
  tableName: string;
  recordId: number;
  action: string;
  oldValues?: any;
  newValues?: any;
  userId?: number;
  userEmail?: string;
  createdAt: Date;
}

export interface ListAuditLogsRequest {
  tableName?: string;
  recordId?: number;
  action?: string;
  userId?: number;
  limit?: number;
  offset?: number;
}

export interface ListAuditLogsResponse {
  logs: AuditLog[];
  total: number;
}

export interface BookClassification {
  categories: string[];
  genres: string[];
  languages: string[];
}
