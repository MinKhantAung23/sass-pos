import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';

export const getMyNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // req.user might have tenantId=null if superadmin
    const notifications = await NotificationService.getMyNotifications(req.user!.userId, req.user!.tenantId || undefined);
    res.status(200).json({ status: 'success', data: { notifications } });
  } catch (error) { next(error); }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await NotificationService.markAsRead(req.params.id as string);
    res.status(200).json({ status: 'success', message: 'Notification marked as read' });
  } catch (error) { next(error); }
};
