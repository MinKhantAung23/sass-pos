import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../services/audit.service';
import { AppError } from '../utils/AppError';

export const getAuditLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;

    let logs;
    if (tenantId === null) {
      // Superadmin requested it: only show system-level logs (tenantId = null)
      logs = await AuditService.getLogs(null);
    } else if (typeof tenantId === 'string') {
      // Tenant owner/staff requested it: only show their own shop's logs
      logs = await AuditService.getLogs(tenantId);
    } else {
      throw new AppError('Forbidden', 403);
    }

    res.status(200).json({ status: 'success', data: { logs } });
  } catch (error) { next(error); }
};
