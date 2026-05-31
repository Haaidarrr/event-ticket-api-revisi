import prisma from "../config/prisma";

const organizerSelect = {
  organizer: {
    select: { id: true, name: true, email: true },
  },
};

export const eventRepository = {
  async findAllPublished() {
    return prisma.event.findMany({
      where: { isPublished: true },
      include: organizerSelect,
      orderBy: { createdAt: "desc" },
    });
  },

  async findAll() {
    return prisma.event.findMany({
      include: organizerSelect,
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: string) {
    return prisma.event.findUnique({
      where: { id },
      include: organizerSelect,
    });
  },

  async create(data: {
    title: string;
    description: string;
    location: string;
    date: string;
    price: number;
    maxAttendees: number;
    category: string;
    isPublished: boolean;
    organizerId: string;
  }) {
    return prisma.event.create({
      data,
      include: organizerSelect,
    });
  },

  async update(id: string, data: Partial<{
    title: string;
    description: string;
    location: string;
    date: string;
    price: number;
    maxAttendees: number;
    category: string;
    isPublished: boolean;
  }>) {
    return prisma.event.update({
      where: { id },
      data,
      include: organizerSelect,
    });
  },

  async delete(id: string) {
    return prisma.event.delete({ where: { id } });
  },
};
