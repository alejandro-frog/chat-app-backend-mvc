
import { ZodError } from "zod";

export function errorMiddleware(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Datos de entrada inválidos",
      details: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }

  const statusCode = err.status || err.statusCode || 500;

  if (statusCode === 500) {
    console.error(err);
  }

  return res.status(statusCode).json({
    error:
      statusCode === 500
        ? "Error interno del servidor"
        : err.message
  });
}
