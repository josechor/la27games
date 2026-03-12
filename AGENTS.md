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

- [x] Paso 1: Configurar monorepo (package.json raiz + workspaces)
- [x] Paso 2: Backend base (Express + SQLite + auth JWT)
- [x] Paso 3: Backend Socket.io + sistema de salas
- [x] Paso 4: Frontend base (Vite + React + Tailwind)
- [x] Paso 5: Paginas Login/Register
- [x] Paso 6: Lobby con lista de juegos y sistema de salas
- [x] Paso 7: Tic-Tac-Toe con Socket.io
- [x] Paso 8: Build de produccion + servir desde Express
- [x] README.md completado con documentacion completa

## Resumen de lo implementado

### Backend (server/)
- **Express + Socket.io**: Servidor con escucha en puerto 3001
- **SQLite**: Base de datos con tablas (users, games, game_moves)
- **Auth**: JWT con bcrypt para hashing de contraseñas
- **API REST**:
  - `POST /api/auth/register` - Registro de usuarios
  - `POST /api/auth/login` - Login y retorna JWT
  - `GET /api/auth/me` - Datos del usuario autenticado
  - `GET /api/rooms/available` - Salas disponibles
- **Socket.io Events**:
  - `room:create` - Crear sala con codigo unico (6 caracteres)
  - `room:join` - Unirse a sala existente
  - `room:status` - Actualizaciones de estado (waiting → playing → finished)
  - `game:start` - Iniciar partida (asigna turnos)
  - `game:move` - Validar movimiento y broadcast
  - `game:update` - Actualizar tablero en tiempo real
  - `game:win` - Notificacion de victoria
  - `game:draw` - Notificacion de empate
  - `game:replay` - Solicitar revancha

### Frontend (client/)
- **React + Vite**: Build rápido, puerto 5178
- **Tailwind CSS**: Estilos oscuros y responsivos
- **Socket.io-client**: Conexion automática con reconexion
- **Contextos**:
  - `AuthContext`: register, login, logout, me, isAuthenticated
  - `SocketContext`: emit, on, connected, socket.io operations
- **Páginas**:
  - `LoginPage`: Login con usuario/contraseña
  - `RegisterPage`: Registro con validaciones
  - `LobbyPage`: Sala de espera con lista de juegos
  - `TicTacToePage`: Interfaz del juego Tic-Tac-Toe
- **Componentes**:
  - `CreateRoomModal`: Crear nueva sala
  - `JoinRoomModal`: Unirse a sala existente
  - `TicTacToeBoard`: Tablero 3x3 interactivo
- **Utilidades**:
  - `gameUtils.js`: calculateWinner, isBoardFull, getNextPlayer

### Tic-Tac-Toe (Juego completado)
- Tablero 3x3 sincronizado en tiempo real
- Validacion de movimientos (casilla ocupada, turno actual)
- Deteccion de 8 combinaciones ganadoras
- Deteccion de empate
- Panel de informacion con turnos y estado
- Opcion de revancha

### Produccion
- Build del cliente: `npm run build --workspace=client` → `client/dist/`
- Express sirve `client/dist/` como archivos estaticos
- SocketContext adaptado para usar `window.location.origin` en prod
- README.md con instrucciones completas de setup y deployment
- Documentacion de variables de entorno y acceso remoto

## Proximos pasos opcionales

- Implementar mas juegos (Pong, Snake, Trivia, Tetris)
- Sistema de puntuacion/ranking
- Salas privadas con contraseña
- Chat en tiempo real
- Avatares y perfiles de usuario
- Historial de partidas y estadisticas
