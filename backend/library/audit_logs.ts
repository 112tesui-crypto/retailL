import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { libraryDB } from "./db";
import type { ListAuditLogsResponse } from "./types";

interface ListAuditLogsParams {
  tableName?: Query<string>;
  recordId?: Query<number>;
  action?: Query<string>;
  userId?: Query<number>;
  limit?: Query<number>;
  offset?: Query<number>;
}

// Retrieves audit logs with optional filters.
export const listAuditLogs = api<ListAuditLogsParams, ListAuditLogsResponse>(
  { auth: true, expose: true, method: "GET", path: "/audit-logs" },
  async (params) => {
    const limit = params.limit || 50;
    const offset = params.offset || 0;
    
    let whereConditions: string[] = [];
    let queryParams: any[] = [];
    let paramIndex = 1;

    if (params.tableName) {
      whereConditions.push(`table_name = $${paramIndex}`);
      queryParams.push(params.tableName);
      paramIndex++;
    }

    if (params.recordId) {
      whereConditions.push(`record_id = $${paramIndex}`);
      queryParams.push(params.recordId);
      paramIndex++;
    }

    if (params.action) {
      whereConditions.push(`action = $${paramIndex}`);
      queryParams.push(params.action);
      paramIndex++;
    }

    if (params.userId) {
      whereConditions.push(`user_id = $${paramIndex}`);
      queryParams.push(params.userId);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as count FROM audit_logs ${whereClause}`;
    const countResult = await libraryDB.rawQueryRow<{ count: number }>(countQuery, ...queryParams);
    const total = countResult?.count || 0;

    // Get logs
    const logsQuery = `
      SELECT id, table_name, record_id, action, old_values, new_values, user_id, user_email, created_at
      FROM audit_logs 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    const logs = await libraryDB.rawQueryAll<{
      id: number;
      table_name: string;
      record_id: number;
      action: string;
      old_values: string | null;
      new_values: string | null;
      user_id: number | null;
      user_email: string | null;
      created_at: Date;
    }>(logsQuery, ...queryParams, limit, offset);

    return {
      logs: logs.map(log => ({
        id: log.id,
        tableName: log.table_name,
        recordId: log.record_id,
        action: log.action,
        oldValues: log.old_values ? JSON.parse(log.old_values) : undefined,
        newValues: log.new_values ? JSON.parse(log.new_values) : undefined,
        userId: log.user_id || undefined,
        userEmail: log.user_email || undefined,
        createdAt: log.created_at,
      })),
      total,
    };
  }
);
