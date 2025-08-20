import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Filter } from 'lucide-react';

interface SearchFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  authorFilter: string;
  onAuthorChange: (value: string) => void;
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
  yearFromFilter,
  onYearFromChange,
  yearToFilter,
  onYearToChange,
}: SearchFiltersProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold">Search & Filter</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Search by title or author..."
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
