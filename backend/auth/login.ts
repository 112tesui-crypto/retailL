import { api, APIError } from "encore.dev/api";
import bcrypt from "bcryptjs";
import { authDB } from "./db";
import { generateToken } from "./auth";
import type { LoginRequest, LoginResponse } from "./types";

// Authenticates a user and returns a JWT token.
export const login = api<LoginRequest, LoginResponse>(
  { expose: true, method: "POST", path: "/auth/login" },
  async (req) => {
    const user = await authDB.queryRow<{
      id: number;
      email: string;
      password_hash: string;
      name: string;
      role: string;
      is_active: boolean;
      created_at: Date;
      updated_at: Date;
    }>`
      SELECT id, email, password_hash, name, role, is_active, created_at, updated_at
      FROM users 
      WHERE email = ${req.email}
    `;

    if (!user || !user.is_active) {
      throw APIError.unauthenticated("invalid credentials");
    }

    const isValidPassword = await bcrypt.compare(req.password, user.password_hash);
    if (!isValidPassword) {
      throw APIError.unauthenticated("invalid credentials");
    }

    const token = generateToken(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
      token,
    };
  }
);
