import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../core/env";

interface TokenPayload {
  sub: string;
  role: string;
}

export function signAccessToken(payload: TokenPayload) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 12) {
    throw new Error("JWT_SECRET is not properly configured");
  }
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions;
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function signRefreshToken(payload: TokenPayload) {
  if (!env.REFRESH_TOKEN_SECRET || env.REFRESH_TOKEN_SECRET.length < 12) {
    throw new Error("REFRESH_TOKEN_SECRET is not properly configured");
  }
  const options: SignOptions = {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
  } as SignOptions;
  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, options);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload & { iat: number; exp: number };
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as TokenPayload & { iat: number; exp: number };
}

