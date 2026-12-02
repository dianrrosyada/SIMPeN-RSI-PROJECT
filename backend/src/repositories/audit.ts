import { getRequest, sql } from '../config/db';
import { AuditAction } from '../types';

export interface AuditEntry {
  userId: string | null;
  email: string;
  action: AuditAction;
  endpoint: string | null;
  ip: string;
}

/** audit_log bersifat append-only (AC-12): hanya ada INSERT. */
export const insertAudit = async (e: AuditEntry): Promise<void> => {
  const req = await getRequest();
  await req
    .input('user_id', sql.UniqueIdentifier, e.userId)
    .input('email', sql.NVarChar(100), e.email.slice(0, 100))
    .input('action_type', sql.VarChar(30), e.action)
    .input('endpoint', sql.NVarChar(200), e.endpoint)
    .input('ip_address', sql.VarChar(45), e.ip)
    .query(`
      INSERT INTO dbo.audit_log (user_id, email, action_type, endpoint, ip_address)
      VALUES (@user_id, @email, @action_type, @endpoint, @ip_address)
    `);
};
