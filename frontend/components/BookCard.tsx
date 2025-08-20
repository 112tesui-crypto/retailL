import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, BookOpen } from 'lucide-react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';
import { useBackend } from '../hooks/useAuth';
import type { Book } from '~backend/library/types';

interface BookCardProps {
  book: Book;
  onEdit: () => void;
}

export function BookCard({ book, onEdit }: BookCardProps) {
  const backend = useBackend();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => backend.library.deleteBook({ id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast({
        title: 'Success',
        description: 'Book deleted successfully',
      });
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete book',
        variant: 'destructive',
      });
    },
  });

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      deleteMutation.mutate(book.id);
    }
  };

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <CardContent className="p-4 flex-1">
        <div className="space-y-3">
          {book.coverImageUrl ? (
            <img
              src={book.coverImageUrl}
              alt={`Cover of ${book.title}`}
              className="w-full h-48 object-cover rounded-md"
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 rounded-md flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-gray-400" />
            </div>
          )}
          
          <div className="space-y-2">
            <h3 className="font-semibold text-lg line-clamp-2">{book.title}</h3>
            <p className="text-gray-600 text-sm">by {book.author}</p>
            
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary">{book.publicationYear}</Badge>
              {book.category && (
                <Badge variant="outline">{book.category}</Badge>
              )}
              {book.genre && (
                <Badge variant="outline">{book.genre}</Badge>
              )}
              {book.language && book.language !== 'English' && (
                <Badge variant="outline">{book.language}</Badge>
              )}
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <div>ISBN: {book.isbn}</div>
              {book.publisher && <div>Publisher: {book.publisher}</div>}
              {book.pages && <div>Pages: {book.pages}</div>}
            </div>
            
            {book.description && (
              <p className="text-sm text-gray-600 line-clamp-2">{book.description}</p>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          className="flex-1"
        >
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDelete}
          disabled={deleteMutation.isPending}
          className="flex-1 text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
