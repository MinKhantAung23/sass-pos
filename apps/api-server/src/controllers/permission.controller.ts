import { Request, Response, NextFunction } from 'express';
import { PermissionService } from '../services/permission.service';

export const getAllPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permissions = await PermissionService.getAllPermissions();
    res.status(200).json({ status: 'success', data: { permissions } });
  } catch (error) { next(error); }
};

export const getPermissionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permission = await PermissionService.getPermissionById(req.params.id as string);
    res.status(200).json({ status: 'success', data: { permission } });
  } catch (error) { next(error); }
};

export const createPermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permission = await PermissionService.createPermission(req.body);
    res.status(201).json({ status: 'success', message: 'Permission created successfully', data: { permission } });
  } catch (error) { next(error); }
};

export const updatePermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permission = await PermissionService.updatePermission(req.params.id as string, req.body);
    res.status(200).json({ status: 'success', message: 'Permission updated successfully', data: { permission } });
  } catch (error) { next(error); }
};

export const deletePermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await PermissionService.deletePermission(req.params.id as string);
    res.status(200).json({ status: 'success', message: 'Permission deleted successfully' });
  } catch (error) { next(error); }
};
