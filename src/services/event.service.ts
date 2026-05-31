import { eventRepository } from "../repositories/event.repository";
import { CreateEventInput, UpdateEventInput } from "../validators";

export const eventService = {
  async getPublishedEvents() {
    return eventRepository.findAllPublished();
  },

  async getEventById(id: string) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw { status: 404, message: "event tidak ditemukan" };
    }

    return event;
  },

  async createEvent(data: CreateEventInput, organizerId: string) {
    return eventRepository.create({
      ...data,
      isPublished: false,
      organizerId,
    });
  },

  async updateEvent(id: string, data: UpdateEventInput, organizerId: string, isAdmin = false) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw { status: 404, message: "event tidak ditemukan" };
    }

    if (!isAdmin && event.organizerId !== organizerId) {
      throw { status: 403, message: "kamu cuma bisa edit event milikmu sendiri" };
    }

    return eventRepository.update(id, data);
  },

  async deleteEvent(id: string, organizerId: string, isAdmin = false) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw { status: 404, message: "event tidak ditemukan" };
    }

    if (!isAdmin && event.organizerId !== organizerId) {
      throw { status: 403, message: "kamu cuma bisa hapus event milikmu sendiri" };
    }

    await eventRepository.delete(id);

    return { message: "event berhasil dihapus" };
  },

  async publishEvent(id: string, organizerId: string) {
    const event = await eventRepository.findById(id);

    if (!event) {
      throw { status: 404, message: "event tidak ditemukan" };
    }

    if (event.organizerId !== organizerId) {
      throw { status: 403, message: "kamu cuma bisa publish event milikmu sendiri" };
    }

    return eventRepository.update(id, { isPublished: true });
  },
};
