import { decrypt } from '../utils/crypto.js';
import donationsService from '../services/donations.service.js';
import { hasActiveGrant } from '../services/accessRequests.service.js';
import { record } from '../services/audit.service.js';
import { Request, Response, NextFunction } from 'express';

const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await donationsService.create(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const getAllEncode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await donationsService.getAll();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getAllDecode = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const allowed = await hasActiveGrant(Number(req.user.id), 'donations');
    if (!allowed) {
      res.status(403).json({ message: 'Approved access request required' });
      return;
    }

    const result: any[] = await donationsService.getAll();
    const decodedResult = result.map((d) => ({
      ...d.toJSON(),
      donorEmail: decrypt(d.donorEmail),
      donorName: decrypt(d.donorName),
      amount: Number(decrypt(d.amount)),
      paymentMethod: decrypt(d.paymentMethod),
    }));

    await record({
      actorId: req.user?.id == null ? null : Number(req.user.id),
      actorRole: req.user?.role == null ? null : String(req.user.role),
      actorType: req.user?.role === 'ai-agent' ? 'ai-agent' : 'human',
      action: 'donations.decode',
      targetType: 'donations',
      targetId: null,
      payload: { count: decodedResult.length },
    });

    res.json(decodedResult);
  } catch (error) {
    next(error);
  }
};

const deleteOne = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(404).json({ message: 'Donation not found' });
      return;
    }
    const deleted = await donationsService.deleteOne(id);

    if (!deleted) {
      res.status(404).json({ message: "Donation not found" });
      return;
    }

    res.json({ message: `Donation ${id} has been removed.` });
  } catch (error) {
    next(error);
  }
};

export default {
  create,
  getAllEncode,
  getAllDecode,
  deleteOne,
};

