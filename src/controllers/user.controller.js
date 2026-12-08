import { listUsers } from "../services/user.service.js";
import { userListSchema } from "../validators/schemas.js";

export async function getUsers(req, res) {
  const { limit } = userListSchema.parse(req.query);
  const usuarios = await listUsers(req.userId, limit);

  return res.status(200).json({
    users: usuarios
  });
}
