import { verifyToken } from "../utils/jwt.js";
import { HttpError } from "../utils/http-error.js";
import { uuidSchema } from "../validators/schemas.js";

export function authMiddleware(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next(new HttpError(401, "Token requerido"));
  }

  const token = authorization.slice(7);

  let userId;

  try {
    const payload = verifyToken(token);
    userId = uuidSchema.parse(payload.sub);
  } catch (error) {
    return next(new HttpError(401, "Token inválido o expirado"));
  }

  req.userId = userId;

  return next();
}