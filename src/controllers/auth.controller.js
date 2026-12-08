
import { registerUser, loginUser } from "../services/auth.service.js";
import { registerSchema, loginSchema } from "../validators/schemas.js";
export async function register(req, res) {
  const data = registerSchema.parse(req.body);

  const result = await registerUser(data);

  return res.status(201).json({
    ...result
  });
}

export async function login(req, res) {
  const data = loginSchema.parse(req.body);

  const result = await loginUser(data);

  return res.status(200).json({
    ...result
  });
}
