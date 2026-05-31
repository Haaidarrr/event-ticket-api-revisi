import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, "name must be at least 3 characters")
    .max(100, "name must be at most 100 characters"),
  email: z.string().email("invalid email format"),
  password: z
    .string()
    .min(8, "password must be at least 8 characters")
    .regex(/[A-Z]/, "password must contain at least 1 uppercase letter")
    .regex(/[0-9]/, "password must contain at least 1 number"),
});

export const loginSchema = z.object({
  email: z.string().email("invalid email format"),
  password: z.string().min(1, "password is required"),
});

export const createEventSchema = z.object({
  title: z
    .string()
    .min(5, "title must be at least 5 characters")
    .max(150, "title must be at most 150 characters"),
  description: z.string().min(20, "description must be at least 20 characters"),
  location: z.string().min(1, "location is required"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date format must be YYYY-MM-DD")
    .refine((val) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tgl = new Date(val);
      tgl.setHours(0, 0, 0, 0);
      return tgl >= today;
    }, "date cannot be in the past"),
  price: z.number().min(0, "price cannot be negative"),
  maxAttendees: z.number().int().min(1, "maxAttendees must be at least 1"),
  category: z.enum(
    ["conference", "workshop", "seminar", "concert", "sport", "charity", "curtural"],
    { errorMap: () => ({ message: "invalid category" }) }
  ),
});

export const updateEventSchema = createEventSchema.partial();

export const assignRoleSchema = z.object({
  email: z.string().email("invalid email format"),
  role: z.enum(["attendee", "organizer", "admin"], {
    errorMap: () => ({ message: "role must be attendee, organizer, or admin" }),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AssignRoleInput = z.infer<typeof assignRoleSchema>;
