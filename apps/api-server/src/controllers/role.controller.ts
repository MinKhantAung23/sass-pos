import { Request, Response, NextFunction } from 'express';
import { RoleService } from '../services/role.service';

export const getAllRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    const roles = await RoleService.getAllRoles(tenantId);
    res.status(200).json({ status: 'success', data: { roles } });
  } catch (error) { next(error); }
};

export const getRoleById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    const role = await RoleService.getRoleById(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', data: { role } });
  } catch (error) { next(error); }
};

export const createRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    const role = await RoleService.createRole(req.body, tenantId);
    res.status(201).json({ status: 'success', message: 'Role created successfully', data: { role } });
  } catch (error) { next(error); }
};

export const updateRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    const role = await RoleService.updateRole(req.params.id as string, req.body, tenantId);
    res.status(200).json({ status: 'success', message: 'Role updated successfully', data: { role } });
  } catch (error) { next(error); }
};

export const deleteRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    await RoleService.deleteRole(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', message: 'Role deleted successfully' });
  } catch (error) { next(error); }
};

export const assignPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user!.tenantId;
    const role = await RoleService.assignPermissions(req.params.id as string, req.body, tenantId);
    res.status(200).json({ status: 'success', message: 'Permissions assigned successfully', data: { role } });
  } catch (error) { next(error); }
};
