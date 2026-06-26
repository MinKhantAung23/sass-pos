import { Request, Response, NextFunction } from 'express';
import { AddOnService } from '../services/addon.service';

export const getAllAddOns = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const addOns = await AddOnService.getAllAddOns();
    res.status(200).json({ status: 'success', data: { addOns } });
  } catch (error) { next(error); }
};

export const getAddOnById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const addOn = await AddOnService.getAddOnById(req.params.id as string);
    res.status(200).json({ status: 'success', data: { addOn } });
  } catch (error) { next(error); }
};

export const createAddOn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const addOn = await AddOnService.createAddOn(req.body);
    res.status(201).json({ status: 'success', message: 'Add-On created successfully', data: { addOn } });
  } catch (error) { next(error); }
};

export const updateAddOn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const addOn = await AddOnService.updateAddOn(req.params.id as string, req.body);
    res.status(200).json({ status: 'success', message: 'Add-On updated successfully', data: { addOn } });
  } catch (error) { next(error); }
};

export const deleteAddOn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await AddOnService.deleteAddOn(req.params.id as string);
    res.status(200).json({ status: 'success', message: 'Add-On deleted successfully' });
  } catch (error) { next(error); }
};
