import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { eventService } from "../services/event.service";

export const eventController = {
  async getPublishedEvents(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.getPublishedEvents();
      res.status(200).json({ message: "success", data: events });
    } catch (err) {
      next(err);
    }
  },

  async getEventById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.getEventById(req.params.id as string);
      res.status(200).json({ message: "success", data: event });
    } catch (err) {
      next(err);
    }
  },

  async createEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.createEvent(req.body, req.user!.userId);
      res.status(201).json({ message: "event berhasil dibuat", data: event });
    } catch (err) {
      next(err);
    }
  },

  async updateEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.updateEvent(req.params.id as string, req.body, req.user!.userId);
      res.status(200).json({ message: "event berhasil diupdate", data: event });
    } catch (err) {
      next(err);
    }
  },

  async deleteEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await eventService.deleteEvent(req.params.id as string, req.user!.userId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  async publishEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.publishEvent(req.params.id as string, req.user!.userId);
      res.status(200).json({ message: "event berhasil dipublish", data: event });
    } catch (err) {
      next(err);
    }
  },
};
