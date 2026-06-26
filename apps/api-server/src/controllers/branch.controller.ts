import { Request, Response, NextFunction } from 'express';
import { BranchService } from '../services/branch.service';
import { AppError } from '../utils/AppError';

export const getAllBranches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);
    
    const branches = await BranchService.getAllBranches(tenantId);
    res.status(200).json({ status: 'success', data: { branches } });
  } catch (error) { next(error); }
};

export const getBranchById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const branch = await BranchService.getBranchById(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', data: { branch } });
  } catch (error) { next(error); }
};

export const createBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const branch = await BranchService.createBranch(req.body, tenantId);
    res.status(201).json({ status: 'success', message: 'Branch created successfully', data: { branch } });
  } catch (error) { next(error); }
};

export const updateBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const branch = await BranchService.updateBranch(req.params.id as string, req.body, tenantId);
    res.status(200).json({ status: 'success', message: 'Branch updated successfully', data: { branch } });
  } catch (error) { next(error); }
};

export const deleteBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    await BranchService.deleteBranch(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', message: 'Branch deleted successfully' });
  } catch (error) { next(error); }
};

export const setMainBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenantId = req.user?.tenantId;
    if (!tenantId) throw new AppError('Tenant context missing', 400);

    const branch = await BranchService.setMainBranch(req.params.id as string, tenantId);
    res.status(200).json({ status: 'success', message: 'Main branch updated successfully', data: { branch } });
  } catch (error) { next(error); }
};
