import { Request, Response, NextFunction } from 'express';
import { PlanService } from '../services/plan.service';

export const getAllPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plans = await PlanService.getAllPlans();
    res.status(200).json({ status: 'success', data: { plans } });
  } catch (error) { next(error); }
};

export const getPlanById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plan = await PlanService.getPlanById(req.params.id as string);
    res.status(200).json({ status: 'success', data: { plan } });
  } catch (error) { next(error); }
};

export const createPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plan = await PlanService.createPlan(req.body);
    res.status(201).json({ status: 'success', message: 'Plan created successfully', data: { plan } });
  } catch (error) { next(error); }
};

export const updatePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plan = await PlanService.updatePlan(req.params.id as string, req.body);
    res.status(200).json({ status: 'success', message: 'Plan updated successfully', data: { plan } });
  } catch (error) { next(error); }
};

export const deletePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await PlanService.deletePlan(req.params.id as string);
    res.status(200).json({ status: 'success', message: 'Plan deleted successfully' });
  } catch (error) { next(error); }
};
