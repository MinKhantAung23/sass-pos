import { Request, Response, NextFunction } from 'express';
import { AdminUserService } from '../services/admin-user.service';
import { AppError } from '../utils/AppError';

export const getAllAdmins = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await AdminUserService.getAllAdmins();
    res.status(200).json({ status: 'success', data: { users } });
  } catch (error) { next(error); }
};

export const getAdminById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await AdminUserService.getAdminById(req.params.id as string);
    const { passwordHash, ...safeUser } = user;
    res.status(200).json({ status: 'success', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const createAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await AdminUserService.createAdmin(req.body);
    const { passwordHash, ...safeUser } = user;
    res.status(201).json({ status: 'success', message: 'Admin created successfully', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const updateAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await AdminUserService.updateAdmin(req.params.id as string, req.body);
    const { passwordHash, ...safeUser } = user;
    res.status(200).json({ status: 'success', message: 'Admin updated successfully', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const deleteAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requestorId = req.user?.userId;
    if (!requestorId) throw new AppError('Context missing', 400);

    await AdminUserService.deleteAdmin(req.params.id as string, requestorId);
    res.status(200).json({ status: 'success', message: 'Admin account deactivated' });
  } catch (error) { next(error); }
};
