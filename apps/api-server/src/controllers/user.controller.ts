import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { AppError } from '../utils/AppError';

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);
    
    const users = await UserService.getAllUsers(tenantId);
    res.status(200).json({ status: 'success', data: { users } });
  } catch (error) { next(error); }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const user = await UserService.getUserById(req.params.id as string, tenantId);
    
    // Omit sensitive data
    const { passwordHash, ...safeUser } = user;
    
    res.status(200).json({ status: 'success', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const user = await UserService.createUser(req.body, tenantId);
    
    // Omit sensitive data
    const { passwordHash, ...safeUser } = user;
    
    res.status(201).json({ status: 'success', message: 'Staff member created successfully', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const user = await UserService.updateUser(req.params.id as string, req.body, tenantId);
    
    // Omit sensitive data
    const { passwordHash, ...safeUser } = user;

    res.status(200).json({ status: 'success', message: 'Staff profile updated successfully', data: { user: safeUser } });
  } catch (error) { next(error); }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    const requestorId = req.user?.userId;
    if (!tenantId || !requestorId) throw new AppError('Context missing', 400);

    await UserService.deleteUser(req.params.id as string, tenantId, requestorId);
    res.status(200).json({ status: 'success', message: 'Staff account has been deactivated (soft deleted)' });
  } catch (error) { next(error); }
};

export const forcePasswordReset = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await UserService.forcePasswordReset(req.params.id as string, req.body, req.user!.tenantId);
    res.status(200).json({ status: 'success', message: 'Password reset successfully. User sessions have been revoked.' });
  } catch (error) { next(error); }
};
