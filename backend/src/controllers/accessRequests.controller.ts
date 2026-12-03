import { Request, Response, NextFunction } from 'express';
import accessRequestsService from '../services/accessRequests.service.js';

const approverFrom = (req: Request) => ({
  id: String(req.user.id),
  role: String(req.user.role),
});

const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await accessRequestsService.create({
      requesterId: req.user.id,
      role: req.user.role,
      resource: req.body.resource,
      reason: req.body.reason,
      ttlMinutes: req.body.ttlMinutes,
    });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await accessRequestsService.list();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const approve = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await accessRequestsService.approve(
      String(req.params.id),
      approverFrom(req),
      String(req.body.token ?? '')
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const deny = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await accessRequestsService.deny(
      String(req.params.id),
      approverFrom(req),
      String(req.body.token ?? '')
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export default {
  create,
  list,
  approve,
  deny,
};
