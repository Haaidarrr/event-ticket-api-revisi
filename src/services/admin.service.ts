import { userRepository } from "../repositories/user.repository";
import { eventRepository } from "../repositories/event.repository";
import { AssignRoleInput } from "../validators";

export const adminService = {
  async getAllEvents() {
    return eventRepository.findAll();
  },

  async getAllUsers() {
    return userRepository.findAll();
  },

  async assignRole(data: AssignRoleInput) {
    const user = await userRepository.findByEmail(data.email);

    if (!user) {
      throw { status: 404, message: "user tidak ditemukan" };
    }

    return userRepository.updateRole(data.email, data.role);
  },
};
