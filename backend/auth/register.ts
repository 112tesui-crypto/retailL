import { api, APIError } from "encore.dev/api";
import bcrypt from "bcryptjs";
import { authDB } from "./db";
import { generateToken } from "./auth";
import type { RegisterRequest, RegisterResponse } from "./types";

// Registers a new user account.
export const register = api<RegisterRequest, RegisterResponse>(
  { expose: true, method: "POST", path: "/auth/register" },
  async (req) => {
    if (req.password.length < 6) {
      throw APIError.invalidArgument("password must be at least 6 characters");
    }

    const passwordHash = await bcrypt.hash(req.password, 10);

    try {
      const user = await authDB.queryRow<{
        id: number;
        email: string;
        name: string;
        role: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>`
        INSERT INTO users (email, password_hash, name, role)
        VALUES (${req.email}, ${passwordHash}, ${req.name}, 'user')
        RETURNING id, email, name, role, is_active, created_at, updated_at
      `;

      if (!user) {
        throw APIError.internal("failed to create user");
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
    } catch (error: any) {
      if (error.code === "23505") {
        throw APIError.alreadyExists("email already registered");
      }
      throw error;
    }
  }
);
