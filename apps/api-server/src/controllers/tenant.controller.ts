import { Request, Response, NextFunction } from 'express';
import { TenantService } from '../services/tenant.service';

export const getAllTenants = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenants = await TenantService.getAllTenants();
    res.status(200).json({ status: 'success', data: { tenants } });
  } catch (error) { next(error); }
};

export const getTenantById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenant = await TenantService.getTenantById(req.params.id as string);
    res.status(200).json({ status: 'success', data: { tenant } });
  } catch (error) { next(error); }
};

export const updateTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenant = await TenantService.updateTenant(req.params.id as string, req.body);
    res.status(200).json({ status: 'success', message: 'Tenant updated successfully', data: { tenant } });
  } catch (error) { next(error); }
};

// --- SUPERADMIN ENDPOINTS ---
export const getAdminOverview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const overview = await TenantService.getAdminOverview();
    res.status(200).json({ status: 'success', data: { overview } });
  } catch (error) { next(error); }
};

export const updateTenantStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, planExpiresAt } = req.body;
    const tenant = await TenantService.updateTenantStatus(
      req.params.id as string, 
      status, 
      planExpiresAt ? new Date(planExpiresAt) : undefined,
      req.user!.userId
    );
    res.status(200).json({ status: 'success', message: 'Tenant status updated', data: { tenant } });
  } catch (error) { next(error); }
};
