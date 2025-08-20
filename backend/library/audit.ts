import { libraryDB } from "./db";
import { getAuthData } from "~encore/auth";

export async function logAudit(
  tableName: string,
  recordId: number,
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  oldValues?: any,
  newValues?: any
) {
  try {
    const auth = getAuthData();
    
    await libraryDB.exec`
      INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values, user_id, user_email)
      VALUES (
        ${tableName}, 
        ${recordId}, 
        ${action}, 
        ${oldValues ? JSON.stringify(oldValues) : null}, 
        ${newValues ? JSON.stringify(newValues) : null},
        ${auth ? parseInt(auth.userID) : null},
        ${auth ? auth.email : null}
      )
    `;
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
}
