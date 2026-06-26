import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/session.service';
import { AppError } from '../utils/AppError';

export const getActiveSessions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);

    const sessions = await SessionService.getActiveSessions(tenantId);
    res.status(200).json({ status: 'success', data: { sessions } });
  } catch (error) { next(error); }
};

export const revokeSession = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);

    await SessionService.revokeSession(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', message: 'Session revoked successfully' });
  } catch (error) { next(error); }
};
