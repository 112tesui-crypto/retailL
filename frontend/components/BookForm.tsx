import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';
import { Upload, X } from 'lucide-react';
import backend from '~backend/client';
import type { Book, CreateBookRequest, UpdateBookRequest } from '~backend/library/types';

interface BookFormProps {
  book?: Book | null;
  onClose: () => void;
}

export function BookForm({ book, onClose }: BookFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    publicationYear: new Date().getFullYear(),
    coverImageUrl: '',
  });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publicationYear: book.publicationYear,
        coverImageUrl: book.coverImageUrl || '',
      });
    }
  }, [book]);

  const createMutation = useMutation({
    mutationFn: (data: CreateBookRequest) => backend.library.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast({
        title: 'Success',
        description: 'Book created successfully',
      });
      onClose();
    },
    onError: (error) => {
      console.error('Create error:', error);
      toast({
        title: 'Error',
        description: 'Failed to create book',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateBookRequest) => backend.library.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast({
        title: 'Success',
        description: 'Book updated successfully',
      });
      onClose();
    },
    onError: (error) => {
      console.error('Update error:', error);
      toast({
        title: 'Error',
        description: 'Failed to update book',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalCoverUrl = formData.coverImageUrl;

    // Upload cover image if a file is selected
    if (coverFile && book) {
      setIsUploading(true);
      try {
        const uploadResponse = await backend.library.uploadCover({ bookId: book.id });
        
        // Upload the file to the signed URL
        const uploadResult = await fetch(uploadResponse.uploadUrl, {
          method: 'PUT',
          body: coverFile,
          headers: {
            'Content-Type': coverFile.type,
          },
        });

        if (uploadResult.ok) {
          finalCoverUrl = uploadResponse.imageUrl;
        }
      } catch (error) {
        console.error('Upload error:', error);
        toast({
          title: 'Warning',
          description: 'Failed to upload cover image, but book will be saved',
          variant: 'destructive',
        });
      } finally {
        setIsUploading(false);
      }
    }

    const data = {
      ...formData,
      coverImageUrl: finalCoverUrl,
    };

    if (book) {
      updateMutation.mutate({ id: book.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, coverImageUrl: previewUrl }));
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending || isUploading;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{book ? 'Edit Book' : 'Add New Book'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              value={formData.author}
              onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="isbn">ISBN</Label>
            <Input
              id="isbn"
              value={formData.isbn}
              onChange={(e) => setFormData(prev => ({ ...prev, isbn: e.target.value }))}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="year">Publication Year</Label>
            <Input
              id="year"
              type="number"
              min="1000"
              max={new Date().getFullYear() + 10}
              value={formData.publicationYear}
              onChange={(e) => setFormData(prev => ({ ...prev, publicationYear: parseInt(e.target.value) }))}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="coverUrl">Cover Image URL</Label>
            <Input
              id="coverUrl"
              type="url"
              placeholder="https://example.com/cover.jpg"
              value={formData.coverImageUrl}
              onChange={(e) => setFormData(prev => ({ ...prev, coverImageUrl: e.target.value }))}
            />
          </div>

          {book && (
            <div className="space-y-2">
              <Label htmlFor="coverFile">Or Upload Cover Image</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="coverFile"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="flex-1"
                />
                <Upload className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          )}

          {formData.coverImageUrl && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="relative w-32 h-40">
                <img
                  src={formData.coverImageUrl}
                  alt="Cover preview"
                  className="w-full h-full object-cover rounded border"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 p-0"
                  onClick={() => {
                    setFormData(prev => ({ ...prev, coverImageUrl: '' }));
                    setCoverFile(null);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : book ? 'Update Book' : 'Add Book'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
