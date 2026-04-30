import jwt from "jsonwebtoken";

const raw = process.env["JWT_SECRET"];
if (!raw) throw new Error("JWT_SECRET env var is required");
const JWT_SECRET: string = raw;

export interface JwtPayload {
  sub: string;
  email: string;
  role?: "expert" | "farmer" | "admin";
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;
}
