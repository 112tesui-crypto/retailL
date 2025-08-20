import React, { useState } from 'react';
import { BookList } from './BookList';
import { BookForm } from './BookForm';
import { Header } from './Header';
import { SearchFilters } from './SearchFilters';
import type { Book } from '~backend/library/types';

export function AppInner() {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [yearFromFilter, setYearFromFilter] = useState<number | undefined>();
  const [yearToFilter, setYearToFilter] = useState<number | undefined>();

  const handleEditBook = (book: Book) => {
    setSelectedBook(book);
    setIsFormOpen(true);
  };

  const handleAddBook = () => {
    setSelectedBook(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedBook(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onAddBook={handleAddBook} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <SearchFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            authorFilter={authorFilter}
            onAuthorChange={setAuthorFilter}
            yearFromFilter={yearFromFilter}
            onYearFromChange={setYearFromFilter}
            yearToFilter={yearToFilter}
            onYearToChange={setYearToFilter}
          />
          
          <BookList
            searchTerm={searchTerm}
            authorFilter={authorFilter}
            yearFromFilter={yearFromFilter}
            yearToFilter={yearToFilter}
            onEditBook={handleEditBook}
          />
        </div>
      </main>

      {isFormOpen && (
        <BookForm
          book={selectedBook}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
