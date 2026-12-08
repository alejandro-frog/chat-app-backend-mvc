
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function createToken(userId) {
  return jwt.sign(
    { sub: userId },
    env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "8h" }
  );
}

export const signToken = createToken;

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"]
  });
}
