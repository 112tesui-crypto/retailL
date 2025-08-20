import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from './LoadingSpinner';
import { FileText, User, Calendar, Database } from 'lucide-react';
import { useBackend } from '../hooks/useAuth';

export function AuditLogs() {
  const backend = useBackend();
  const [filters, setFilters] = useState({
    tableName: '',
    action: '',
    recordId: '',
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async () => {
      const params: any = {};
      if (filters.tableName) params.tableName = filters.tableName;
      if (filters.action) params.action = filters.action;
      if (filters.recordId) params.recordId = parseInt(filters.recordId);
      
      return backend.library.listAuditLogs(params);
    },
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading audit logs. Please try again.</p>
      </div>
    );
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-green-100 text-green-800';
      case 'UPDATE':
        return 'bg-blue-100 text-blue-800';
      case 'DELETE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString();
  };

  const formatChanges = (oldValues: any, newValues: any, action: string) => {
    if (action === 'CREATE') {
      return (
        <div className="space-y-1">
          <p className="text-sm font-medium text-green-700">Created with:</p>
          <div className="text-xs text-gray-600 bg-green-50 p-2 rounded">
            <pre>{JSON.stringify(newValues, null, 2)}</pre>
          </div>
        </div>
      );
    }

    if (action === 'DELETE') {
      return (
        <div className="space-y-1">
          <p className="text-sm font-medium text-red-700">Deleted record:</p>
          <div className="text-xs text-gray-600 bg-red-50 p-2 rounded">
            <pre>{JSON.stringify(oldValues, null, 2)}</pre>
          </div>
        </div>
      );
    }

    if (action === 'UPDATE' && oldValues && newValues) {
      const changes: string[] = [];
      Object.keys(newValues).forEach(key => {
        if (oldValues[key] !== newValues[key]) {
          changes.push(`${key}: "${oldValues[key]}" → "${newValues[key]}"`);
        }
      });

      return (
        <div className="space-y-1">
          <p className="text-sm font-medium text-blue-700">Changes:</p>
          <div className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
            {changes.map((change, index) => (
              <div key={index}>{change}</div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Audit Logs</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="tableName">Table</Label>
              <Select value={filters.tableName} onValueChange={(value) => setFilters(prev => ({ ...prev, tableName: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All tables..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Tables</SelectItem>
                  <SelectItem value="books">Books</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="action">Action</Label>
              <Select value={filters.action} onValueChange={(value) => setFilters(prev => ({ ...prev, action: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All actions..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Actions</SelectItem>
                  <SelectItem value="CREATE">Create</SelectItem>
                  <SelectItem value="UPDATE">Update</SelectItem>
                  <SelectItem value="DELETE">Delete</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="recordId">Record ID</Label>
              <Input
                id="recordId"
                type="number"
                placeholder="Filter by record ID..."
                value={filters.recordId}
                onChange={(e) => setFilters(prev => ({ ...prev, recordId: e.target.value }))}
              />
            </div>
          </div>

          {!data?.logs.length ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h3>
              <p className="text-gray-500">
                Audit logs will appear here when data changes are made.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Showing {data.logs.length} of {data.total} audit logs
              </p>
              
              <div className="space-y-3">
                {data.logs.map((log) => (
                  <Card key={log.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Badge className={getActionColor(log.action)}>
                            {log.action}
                          </Badge>
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <Database className="h-4 w-4" />
                            <span>{log.tableName}</span>
                            <span>#{log.recordId}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          {log.userEmail && (
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4" />
                              <span>{log.userEmail}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(log.createdAt.toString())}</span>
                          </div>
                        </div>
                      </div>
                      
                      {formatChanges(log.oldValues, log.newValues, log.action)}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
