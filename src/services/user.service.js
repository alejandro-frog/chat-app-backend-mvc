import { prisma } from "../config/prisma.js";
import { publicUser } from "../utils/public-user.js";

export async function listUsers(userId, limit = 20) {
  return prisma.user.findMany({
    where: {
      id: { not: userId }
    },
    select: publicUser,
    take: limit
  });
}