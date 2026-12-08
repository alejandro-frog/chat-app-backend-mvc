# Chat en tiempo real con arquitectura MVC

Backend de laboratorio con Bun, Express 5, Prisma 7, PostgreSQL y Socket.IO.

## Requisitos

- Bun 1.4 o compatible.
- Docker Desktop con el motor Linux iniciado.

## Inicio

Desde la carpeta `backend`:

```bash
bun install
docker compose -f ../docker-compose.yaml up -d
bun run db:migrate --name init
bun run db:generate
bun run dev
```

La API queda en `http://localhost:3100`. Comprueba la base con `GET /api/health`.

## Rutas

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/users?limit=20` (JWT)
- `POST /api/conversations`, `GET /api/conversations` (JWT)
- `GET /api/conversations/:id/messages?limit=30&before=<uuid>` (JWT)
- `POST /api/conversations/:id/messages` (JWT)
- Socket.IO: autenticación con `{ auth: { token } }`; eventos `message:send` y `message:new`.

Registro y login responden `{ user, token }`. Nunca exponen el hash de contraseña.
Las salas Socket.IO se asignan por usuario y los mensajes se emiten únicamente a miembros.

## Prueba de chat con dos clientes

Registra dos usuarios, crea una conversación incluyendo el ID del segundo usuario y usa el mismo token/conversationId en dos terminales:

```bash
bun run test:chat "TOKEN" "ID_CONVERSACION"
```

Los comandos de prueba detallados y el informe de laboratorio están en [INFORME.md](./INFORME.md).
