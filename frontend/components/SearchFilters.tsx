import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import backend from '~backend/client';

interface SearchFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  authorFilter: string;
  onAuthorChange: (value: string) => void;
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  genreFilter: string;
  onGenreChange: (value: string) => void;
  languageFilter: string;
  onLanguageChange: (value: string) => void;
  yearFromFilter?: number;
  onYearFromChange: (value: number | undefined) => void;
  yearToFilter?: number;
  onYearToChange: (value: number | undefined) => void;
}

export function SearchFilters({
  searchTerm,
  onSearchChange,
  authorFilter,
  onAuthorChange,
  categoryFilter,
  onCategoryChange,
  genreFilter,
  onGenreChange,
  languageFilter,
  onLanguageChange,
  yearFromFilter,
  onYearFromChange,
  yearToFilter,
  onYearToChange,
}: SearchFiltersProps) {
  const { data: classifications } = useQuery({
    queryKey: ['classifications'],
    queryFn: () => backend.library.getClassifications(),
  });

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Search & Filter</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Search by title, author, or description..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              placeholder="Filter by author..."
              value={authorFilter}
              onChange={(e) => onAuthorChange(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={categoryFilter} onValueChange={onCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select category..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                {classifications?.categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="genre">Genre</Label>
            <Select value={genreFilter} onValueChange={onGenreChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select genre..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Genres</SelectItem>
                {classifications?.genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select value={languageFilter} onValueChange={onLanguageChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select language..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Languages</SelectItem>
                {classifications?.languages.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="yearFrom">Year From</Label>
            <Input
              id="yearFrom"
              type="number"
              placeholder="e.g., 2000"
              value={yearFromFilter || ''}
              onChange={(e) => onYearFromChange(e.target.value ? parseInt(e.target.value) : undefined)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="yearTo">Year To</Label>
            <Input
              id="yearTo"
              type="number"
              placeholder="e.g., 2023"
              value={yearToFilter || ''}
              onChange={(e) => onYearToChange(e.target.value ? parseInt(e.target.value) : undefined)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
