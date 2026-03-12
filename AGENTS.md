# La27Games - Plataforma de Minijuegos Online

## Descripcion del proyecto

Plataforma web de minijuegos multijugador online. El servidor se ejecuta en el PC del propietario (Jose) y los jugadores acceden desde internet via IP publica.

## Stack tecnologico

| Capa | Tecnologia |
|---|---|
| Frontend | React + Vite |
| Estilos | Tailwind CSS |
| Realtime (cliente) | Socket.io-client |
| Backend | Node.js + Express |
| Realtime (servidor) | Socket.io |
| Auth | JWT + bcrypt |
| Base de datos | SQLite (better-sqlite3) |

## Estructura del proyecto

Monorepo con npm workspaces:

```
la27games/
├── AGENTS.md
├── package.json          # raiz del monorepo (workspaces)
├── client/               # React + Vite (frontend)
│   ├── src/
│   │   ├── pages/        # Login, Register, Lobby, Game pages
│   │   ├── components/   # Board, Room, Navbar, etc.
│   │   ├── context/      # AuthContext, SocketContext
│   │   └── services/     # API calls, socket events
│   ├── index.html
│   └── package.json
└── server/               # Node.js + Express + Socket.io (backend)
    ├── src/
    │   ├── routes/       # /auth, /rooms
    │   ├── controllers/  # authController, roomController
    │   ├── middleware/   # authMiddleware (JWT verify)
    │   ├── socket/       # logica Socket.io (salas, juegos)
    │   ├── models/       # User, Game (SQLite)
    │   └── db/           # configuracion y migraciones SQLite
    └── package.json
```

## Sistema de usuarios (Auth)

- Registro con: username, email, password (hasheada con bcrypt)
- Login devuelve un JWT almacenado en localStorage del cliente
- Rutas protegidas verifican el JWT via middleware
- NO hay verificacion de email (registro basico)

## Sistema de salas (Socket.io)

- Un jugador crea una sala → recibe un codigo unico (ej: ABC123)
- Otro jugador introduce el codigo → se une a la sala
- Estados de sala: `waiting` | `playing` | `finished`
- Al completarse la sala (2 jugadores) → inicia la partida automaticamente

## Minijuegos disponibles

### Tic-Tac-Toe (PRIMER JUEGO - en desarrollo)
- Tablero 3x3 entre 2 jugadores en tiempo real
- Turnos sincronizados via Socket.io
- Deteccion de victoria (8 combinaciones) y empate
- Opcion de revancha al terminar la partida

### Juegos futuros (pendientes de implementar)
- Pong, Snake, Trivia, Tetris competitivo, etc.

## Flujo de una partida (Tic-Tac-Toe)

```
Jugador A                    Servidor                   Jugador B
   │  login  ──────────────► JWT generado                  │
   │  Crear sala ──────────► room:ABC123 creada             │
   │                         codigo ABC123 ◄──── Unirse     │
   │  game:start ◄──────────► turnos asignados ───────────► │
   │  move:made  ──────────► valida + broadcast ──────────► │
   │              ◄────────── game:win / game:draw ────────► │
```

## Acceso desde internet

- Backend escucha en puerto `3001` (desarrollo) o `8080` (produccion)
- En produccion: build del cliente servido estaticamente por Express
- Los jugadores acceden via `http://IP_PUBLICA:8080`
- Requiere port forwarding en el router del servidor (puerto 8080 o 3001)

## Convenciones de codigo

- Lenguaje: JavaScript (sin TypeScript por ahora, para iterar rapido)
- Nombres de eventos Socket.io en formato `namespace:accion` (ej: `room:join`, `game:move`)
- Variables de entorno en archivos `.env` (nunca commitear)
- Imports con rutas relativas en el servidor, aliases `@/` en el cliente
- Commits en español

## Estado actual del desarrollo

- [ ] Paso 1: Configurar monorepo (package.json raiz + workspaces)
- [ ] Paso 2: Backend base (Express + SQLite + auth JWT)
- [ ] Paso 3: Backend Socket.io + sistema de salas
- [ ] Paso 4: Frontend base (Vite + React + Tailwind)
- [ ] Paso 5: Paginas Login/Register
- [ ] Paso 6: Lobby con lista de juegos y sistema de salas
- [ ] Paso 7: Tic-Tac-Toe con Socket.io
- [ ] Paso 8: Build de produccion + servir desde Express
