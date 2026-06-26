import { Request, Response, NextFunction } from 'express';
import { TenantPaymentService } from '../services/tenant-payment.service';

export const submitPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await TenantPaymentService.submitPayment(req.user!.tenantId!, req.body, req.user!.userId);
    res.status(201).json({ status: 'success', message: 'Payment submitted for verification', data: { payment } });
  } catch (error) { next(error); }
};

export const getPendingPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await TenantPaymentService.getPendingPayments();
    res.status(200).json({ status: 'success', data: { payments } });
  } catch (error) { next(error); }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await TenantPaymentService.verifyPayment(req.params.id as string, req.body, req.user!.userId);
    res.status(200).json({ status: 'success', message: 'Payment verification processed', data: { payment } });
  } catch (error) { next(error); }
};
