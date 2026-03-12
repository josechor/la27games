---
name: project-context
description: Contexto completo de La27Games - plataforma de minijuegos online multijugador con React, Node.js, Socket.io y SQLite
license: MIT
compatibility: opencode
metadata:
  project: la27games
  owner: Jose
---

# La27Games - Contexto del Proyecto

## Que es este proyecto

Plataforma web de minijuegos multijugador online. Jose (el propietario) levanta el servidor en su PC y los jugadores acceden desde internet via IP publica.

## Stack tecnologico

- **Frontend**: React + Vite + Tailwind CSS + Socket.io-client
- **Backend**: Node.js + Express + Socket.io + JWT + bcrypt
- **Base de datos**: SQLite (better-sqlite3)
- **Lenguaje**: JavaScript (sin TypeScript, para iterar rapido)

## Estructura del monorepo (npm workspaces)

```
la27games/
├── package.json          # raiz del monorepo
├── client/               # React + Vite
│   └── src/
│       ├── pages/        # Login, Register, Lobby, Game
│       ├── components/   # Board, Room, Navbar, etc.
│       ├── context/      # AuthContext, SocketContext
│       └── services/     # API calls, socket events
└── server/               # Node.js + Express
    └── src/
        ├── routes/       # /auth, /rooms
        ├── controllers/  # authController, roomController
        ├── middleware/   # authMiddleware (JWT)
        ├── socket/       # logica Socket.io
        ├── models/       # User, Game (SQLite)
        └── db/           # config y migraciones SQLite
```

## Auth

- Registro: username + email + password (bcrypt)
- Login: devuelve JWT guardado en localStorage
- NO verificacion de email

## Sistema de salas (Socket.io)

- Crear sala → codigo unico (ej: ABC123)
- Unirse con codigo → sala completa → partida empieza automaticamente
- Estados: `waiting` | `playing` | `finished`

## Primer juego: Tic-Tac-Toe

- Tablero 3x3 en tiempo real entre 2 jugadores
- Turnos sincronizados via Socket.io
- Deteccion de victoria y empate
- Opcion de revancha

## Convenciones de codigo

- Eventos Socket.io: `namespace:accion` (ej: `room:join`, `game:move`)
- `.env` para variables de entorno, NUNCA commitear
- Aliases `@/` en el cliente, rutas relativas en el servidor
- Commits en español

## Puertos

- Desarrollo: backend en `3001`, frontend Vite en `5173`
- Produccion: todo en `8080` (Express sirve el build estatico del cliente)

## Estado actual del desarrollo

- [ ] Paso 1: Configurar monorepo
- [ ] Paso 2: Backend base (Express + SQLite + auth JWT)
- [ ] Paso 3: Backend Socket.io + salas
- [ ] Paso 4: Frontend base (Vite + React + Tailwind)
- [ ] Paso 5: Paginas Login/Register
- [ ] Paso 6: Lobby + sistema de salas
- [ ] Paso 7: Tic-Tac-Toe con Socket.io
- [ ] Paso 8: Build de produccion
