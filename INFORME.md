# Informe breve — Chat en tiempo real MVC

## Implementación

El modelo persistente está en `prisma/schema.prisma`: `User`, `Conversation`, `ConversationMember` y `Message`. `ConversationMember` resuelve la relación muchos a muchos y conserva la fecha de ingreso. Los controladores reciben solicitudes y producen JSON; los servicios comparten reglas de negocio entre REST y Socket.IO. No hay plantillas HTML porque el producto es una API consumida por clientes externos.

Las contraseñas se guardan con bcrypt; JWT usa HS256 y expira en ocho horas. Los servicios comprueban membresía antes de acceder al historial o crear mensajes. El cursor de paginación debe pertenecer a la conversación consultada. REST y Socket.IO guardan con el mismo servicio, y el evento llega solo a las salas de los participantes.

## Matriz de verificación

| Comprobación | Resultado |
| --- | --- |
| Generación de Prisma Client | Completada con Prisma 7.10.0. |
| Importación de Express y rutas | Completada (`app import OK`). |
| PostgreSQL / migración | Completada. Contenedor saludable y migración `20261027212657_init` aplicada. |
| Registro y errores de autenticación | Comprobados: registro 201 sin contraseña, correo duplicado 409 y credenciales incorrectas 401. |
| Acceso y pertenencia | Comprobados: rutas protegidas, usuario ajeno recibe 403 por REST y Socket.IO. |
| Mensajes REST/Socket.IO | Comprobados: envío REST, evento simultáneo a ambos participantes y envío Socket.IO persistido. |
| Paginación y reconexión | Comprobadas: cursor devuelve página siguiente; mensaje durante desconexión se recupera por historial. |
| Flujo de laboratorio | Comprobados seis mensajes en vivo (tres por participante) y evento REST recibido por cliente conectado. |

## Pasos para completar la demostración

La base y el servidor quedaron iniciados durante la verificación. Para repetir la demostración manual, desde `backend` ejecuta `bun run dev`, registra dos usuarios por `/api/auth/register` y crea una conversación con `memberIds` que contenga al segundo usuario. Después abre dos terminales con `bun run test:chat "TOKEN_JUNIOR" "ID_CONVERSACION"` y `bun run test:chat "TOKEN_ANA" "ID_CONVERSACION"`. No incluyas tokens en una entrega.

Las pruebas se ejecutaron con cuentas y conversación temporales de laboratorio; no se guardaron tokens en este informe.
