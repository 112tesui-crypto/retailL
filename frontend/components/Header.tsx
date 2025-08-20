import React from 'react';
import { Button } from '@/components/ui/button';
import { BookOpen, Plus } from 'lucide-react';

interface HeaderProps {
  onAddBook: () => void;
}

export function Header({ onAddBook }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BookOpen className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Library Management</h1>
          </div>
          
          <Button onClick={onAddBook} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Book</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
