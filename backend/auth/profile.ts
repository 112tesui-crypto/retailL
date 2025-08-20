import { api, APIError } from "encore.dev/api";
import bcrypt from "bcryptjs";
import { getAuthData } from "~encore/auth";
import { authDB } from "./db";
import type { User, UpdateProfileRequest, ChangePasswordRequest } from "./types";

// Gets the current user's profile.
export const getProfile = api<void, User>(
  { auth: true, expose: true, method: "GET", path: "/auth/profile" },
  async () => {
    const auth = getAuthData()!;
    
    const user = await authDB.queryRow<{
      id: number;
      email: string;
      name: string;
      role: string;
      is_active: boolean;
      created_at: Date;
      updated_at: Date;
    }>`
      SELECT id, email, name, role, is_active, created_at, updated_at
      FROM users 
      WHERE id = ${parseInt(auth.userID)}
    `;

    if (!user) {
      throw APIError.notFound("user not found");
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };
  }
);

// Updates the current user's profile.
export const updateProfile = api<UpdateProfileRequest, User>(
  { auth: true, expose: true, method: "PUT", path: "/auth/profile" },
  async (req) => {
    const auth = getAuthData()!;
    
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }

    if (req.email !== undefined) {
      updates.push(`email = $${paramIndex}`);
      params.push(req.email);
      paramIndex++;
    }

    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }

    updates.push(`updated_at = NOW()`);
    params.push(parseInt(auth.userID));

    try {
      const query = `
        UPDATE users 
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id, email, name, role, is_active, created_at, updated_at
      `;

      const user = await authDB.rawQueryRow<{
        id: number;
        email: string;
        name: string;
        role: string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(query, ...params);

      if (!user) {
        throw APIError.notFound("user not found");
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      };
    } catch (error: any) {
      if (error.code === "23505") {
        throw APIError.alreadyExists("email already exists");
      }
      throw error;
    }
  }
);

// Changes the current user's password.
export const changePassword = api<ChangePasswordRequest, void>(
  { auth: true, expose: true, method: "POST", path: "/auth/change-password" },
  async (req) => {
    const auth = getAuthData()!;
    
    if (req.newPassword.length < 6) {
      throw APIError.invalidArgument("password must be at least 6 characters");
    }

    const user = await authDB.queryRow<{
      password_hash: string;
    }>`
      SELECT password_hash
      FROM users 
      WHERE id = ${parseInt(auth.userID)}
    `;

    if (!user) {
      throw APIError.notFound("user not found");
    }

    const isValidPassword = await bcrypt.compare(req.currentPassword, user.password_hash);
    if (!isValidPassword) {
      throw APIError.invalidArgument("current password is incorrect");
    }

    const newPasswordHash = await bcrypt.hash(req.newPassword, 10);

    await authDB.exec`
      UPDATE users 
      SET password_hash = ${newPasswordHash}, updated_at = NOW()
      WHERE id = ${parseInt(auth.userID)}
    `;
  }
);
