import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from './auth/LoginForm';
import { BookList } from './BookList';
import { BookForm } from './BookForm';
import { Header } from './Header';
import { SearchFilters } from './SearchFilters';
import { AuditLogs } from './AuditLogs';
import { ProfileModal } from './auth/ProfileModal';
import type { Book } from '~backend/library/types';

export function AppInner() {
  const { user, isLoading } = useAuth();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'books' | 'audit'>('books');
  const [searchTerm, setSearchTerm] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [yearFromFilter, setYearFromFilter] = useState<number | undefined>();
  const [yearToFilter, setYearToFilter] = useState<number | undefined>();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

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
      <Header 
        onAddBook={handleAddBook}
        onProfileClick={() => setIsProfileOpen(true)}
        currentView={currentView}
        onViewChange={setCurrentView}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {currentView === 'books' ? (
            <>
              <SearchFilters
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                authorFilter={authorFilter}
                onAuthorChange={setAuthorFilter}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                genreFilter={genreFilter}
                onGenreChange={setGenreFilter}
                languageFilter={languageFilter}
                onLanguageChange={setLanguageFilter}
                yearFromFilter={yearFromFilter}
                onYearFromChange={setYearFromFilter}
                yearToFilter={yearToFilter}
                onYearToChange={setYearToFilter}
              />
              
              <BookList
                searchTerm={searchTerm}
                authorFilter={authorFilter}
                categoryFilter={categoryFilter}
                genreFilter={genreFilter}
                languageFilter={languageFilter}
                yearFromFilter={yearFromFilter}
                yearToFilter={yearToFilter}
                onEditBook={handleEditBook}
              />
            </>
          ) : (
            <AuditLogs />
          )}
        </div>
      </main>

      {isFormOpen && (
        <BookForm
          book={selectedBook}
          onClose={handleCloseForm}
        />
      )}

      {isProfileOpen && (
        <ProfileModal onClose={() => setIsProfileOpen(false)} />
      )}
    </div>
  );
}
