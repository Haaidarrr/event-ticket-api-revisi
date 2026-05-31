import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { userRepository } from "../repositories/user.repository";
import { RegisterInput, LoginInput } from "../validators";

export const authService = {
  async register(data: RegisterInput) {
    const cekEmail = await userRepository.findByEmail(data.email);

    if (cekEmail) {
      throw { status: 409, message: "email sudah terdaftar" };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await userRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: "attendee",
    });

    return user;
  },

  async login(data: LoginInput) {
    const user = await userRepository.findByEmail(data.email);

    if (!user) {
      throw { status: 401, message: "email atau password salah" };
    }

    const passwordCocok = await bcrypt.compare(data.password, user.password);

    if (!passwordCocok) {
      throw { status: 401, message: "email atau password salah" };
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },
};
