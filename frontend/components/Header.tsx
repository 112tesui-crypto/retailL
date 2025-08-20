import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, User, FileText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface HeaderProps {
  onAddBook: () => void;
  onProfileClick: () => void;
  currentView: 'books' | 'audit';
  onViewChange: (view: 'books' | 'audit') => void;
}

export function Header({ onAddBook, onProfileClick, currentView, onViewChange }: HeaderProps) {
  const { user } = useAuth();

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'cashier':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'cashier':
        return 'Cashier';
      default:
        return 'User';
    }
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BookOpen className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Library Management</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Button
                variant={currentView === 'books' ? 'default' : 'outline'}
                onClick={() => onViewChange('books')}
                size="sm"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Books
              </Button>
              <Button
                variant={currentView === 'audit' ? 'default' : 'outline'}
                onClick={() => onViewChange('audit')}
                size="sm"
              >
                <FileText className="h-4 w-4 mr-2" />
                Audit Logs
              </Button>
            </div>
            
            {currentView === 'books' && (
              <Button onClick={onAddBook} className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Add Book</span>
              </Button>
            )}
            
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
                  <Badge variant={getRoleBadgeVariant(user?.role || 'user')} className="text-xs">
                    {getRoleDisplayName(user?.role || 'user')}
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onProfileClick}
                className="flex items-center space-x-2"
              >
                <User className="h-4 w-4" />
                <span>Profile</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
