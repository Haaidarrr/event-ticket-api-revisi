import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { adminService } from "../services/admin.service";
import { eventService } from "../services/event.service";

export const adminController = {
  async getAllEvents(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await adminService.getAllEvents();
      res.status(200).json({ message: "success", data: events });
    } catch (err) {
      next(err);
    }
  },

  async updateEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.updateEvent(req.params.id as string, req.body, req.user!.userId, true);
      res.status(200).json({ message: "event berhasil diupdate", data: event });
    } catch (err) {
      next(err);
    }
  },

  async deleteEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await eventService.deleteEvent(req.params.id as string, req.user!.userId, true);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async getAllUsers(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await adminService.getAllUsers();
      res.status(200).json({ message: "success", data: users });
    } catch (err) {
      next(err);
    }
  },

  async assignRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await adminService.assignRole(req.body);
      res.status(200).json({ message: "role berhasil diubah", data: user });
    } catch (err) {
      next(err);
    }
  },
};
