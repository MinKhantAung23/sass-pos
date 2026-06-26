import { Request, Response, NextFunction } from 'express';
import { PlatformSettingService } from '../services/platform-setting.service';

export const getSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await PlatformSettingService.getSettings();
    res.status(200).json({ status: 'success', data: { settings } });
  } catch (error) { next(error); }
};

export const upsertSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await PlatformSettingService.upsertSettings(req.body);
    res.status(200).json({ status: 'success', message: 'Platform settings saved successfully', data: { settings } });
  } catch (error) { next(error); }
};
