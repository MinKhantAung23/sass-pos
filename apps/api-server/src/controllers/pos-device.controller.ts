import { Request, Response, NextFunction } from 'express';
import { PosDeviceService } from '../services/pos-device.service';
import { AppError } from '../utils/AppError';

export const getAllDevices = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);
    const devices = await PosDeviceService.getAllDevices(tenantId);
    res.status(200).json({ status: 'success', data: { devices } });
  } catch (error) { next(error); }
};

export const getDeviceById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);
    const device = await PosDeviceService.getDeviceById(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', data: { device } });
  } catch (error) { next(error); }
};

export const createDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);
    const device = await PosDeviceService.createDevice(req.body, tenantId);
    res.status(201).json({ status: 'success', message: 'Device registered successfully', data: { device } });
  } catch (error) { next(error); }
};

export const updateDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);
    const device = await PosDeviceService.updateDevice(req.params.id as string, req.body, tenantId);
    res.status(200).json({ status: 'success', message: 'Device updated successfully', data: { device } });
  } catch (error) { next(error); }
};

export const deleteDevice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Context missing', 400);
    await PosDeviceService.deleteDevice(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', message: 'Device removed successfully' });
  } catch (error) { next(error); }
};
