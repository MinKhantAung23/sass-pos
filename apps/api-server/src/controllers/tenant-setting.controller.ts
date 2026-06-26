import { Request, Response, NextFunction } from 'express';
import { TenantSettingService } from '../services/tenant-setting.service';
import { AppError } from '../utils/AppError';

export const getSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const settings = await TenantSettingService.getSettings(tenantId);
    res.status(200).json({ status: 'success', data: { settings } });
  } catch (error) { next(error); }
};

export const upsertSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const settings = await TenantSettingService.upsertSettings(req.body, tenantId);
    res.status(200).json({ status: 'success', message: 'Tenant settings saved successfully', data: { settings } });
  } catch (error) { next(error); }
};
