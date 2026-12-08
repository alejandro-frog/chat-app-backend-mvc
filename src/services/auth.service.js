
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUser } from "../utils/public-user.js";
import { createToken } from "../utils/jwt.js";
export async function registerUser(data) {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email
    }
  });

  if (existingUser) {
    throw new HttpError(409, "El correo ya está registrado");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  try {
    const newUser = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: passwordHash
      },
      select: publicUser
    });

    return { user: newUser, token: createToken(newUser.id) };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new HttpError(409, "El correo ya está registrado");
    }

    throw error;
  }
}

export async function loginUser(data) {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email
    }
  });

  if (!user) {
    throw new HttpError(401, "Credenciales incorrectas");
  }

  const isValidPassword = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isValidPassword) {
    throw new HttpError(401, "Credenciales incorrectas");
  }

  const authenticatedUser = await prisma.user.findUnique({
    where: {
      id: user.id
    },
    select: publicUser
  });

  return { user: authenticatedUser, token: createToken(authenticatedUser.id) };
}
