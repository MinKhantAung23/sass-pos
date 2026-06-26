import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Unauthorized', 401));
  }
  
  // In our schema, Superadmins have no specific tenantId (they are system-wide)
  if (req.user.tenantId !== null) {
    return next(new AppError('Forbidden: Requires Superadmin privileges', 403));
  }
  
  next();
};

export const requireTenantOwner = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Unauthorized', 401));
  }
  
  // Superadmins can bypass this check
  if (req.user.tenantId === null) {
    return next();
  }

  // Check if they are trying to access a specific tenant resource
  const requestedTenantId = req.params.tenantId || req.params.id;
  
  if (requestedTenantId && req.user.tenantId !== requestedTenantId) {
    return next(new AppError('Forbidden: You do not have access to this tenant', 403));
  }

  next();
};
