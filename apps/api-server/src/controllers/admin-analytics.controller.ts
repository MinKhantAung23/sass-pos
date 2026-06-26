import { Request, Response, NextFunction } from 'express';
import { AdminAnalyticsService } from '../services/admin-analytics.service';

export const getDashboardAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const analytics = await AdminAnalyticsService.getDashboardAnalytics();
    res.status(200).json({ status: 'success', data: { analytics } });
  } catch (error) { next(error); }
};
