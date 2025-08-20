import { Header, APIError, Gateway } from "encore.dev/api";
import { authHandler } from "encore.dev/auth";
import { secret } from "encore.dev/config";
import jwt from "jsonwebtoken";
import { authDB } from "./db";
import type { AuthData } from "./types";

const jwtSecret = secret("JWTSecret");

interface AuthParams {
  authorization?: Header<"Authorization">;
}

const auth = authHandler<AuthParams, AuthData>(
  async (data) => {
    const token = data.authorization?.replace("Bearer ", "");
    if (!token) {
      throw APIError.unauthenticated("missing token");
    }

    try {
      const decoded = jwt.verify(token, jwtSecret()) as any;
      
      const user = await authDB.queryRow<{
        id: number;
        email: string;
        name: string;
        role: string;
        is_active: boolean;
      }>`
        SELECT id, email, name, role, is_active
        FROM users 
        WHERE id = ${decoded.userId} AND is_active = true
      `;

      if (!user) {
        throw APIError.unauthenticated("user not found or inactive");
      }

      return {
        userID: user.id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      };
    } catch (err) {
      throw APIError.unauthenticated("invalid token", err);
    }
  }
);

export const gw = new Gateway({ authHandler: auth });

export function generateToken(userId: number): string {
  return jwt.sign({ userId }, jwtSecret(), { expiresIn: "7d" });
}
