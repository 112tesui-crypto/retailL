import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookCard } from './BookCard';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { useBackend } from '../hooks/useAuth';
import type { Book } from '~backend/library/types';

interface BookListProps {
  searchTerm: string;
  authorFilter: string;
  categoryFilter: string;
  genreFilter: string;
  languageFilter: string;
  yearFromFilter?: number;
  yearToFilter?: number;
  onEditBook: (book: Book) => void;
}

export function BookList({
  searchTerm,
  authorFilter,
  categoryFilter,
  genreFilter,
  languageFilter,
  yearFromFilter,
  yearToFilter,
  onEditBook,
}: BookListProps) {
  const backend = useBackend();
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['books', searchTerm, authorFilter, categoryFilter, genreFilter, languageFilter, yearFromFilter, yearToFilter],
    queryFn: async () => {
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (authorFilter) params.author = authorFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (genreFilter) params.genre = genreFilter;
      if (languageFilter) params.language = languageFilter;
      if (yearFromFilter) params.yearFrom = yearFromFilter;
      if (yearToFilter) params.yearTo = yearToFilter;
      
      return backend.library.list(params);
    },
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading books. Please try again.</p>
      </div>
    );
  }

  if (!data?.books.length) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          Books ({data.total})
        </h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {data.books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onEdit={() => onEditBook(book)}
          />
        ))}
      </div>
    </div>
  );
}
