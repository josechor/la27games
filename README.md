# La27Games - Plataforma de Minijuegos Multijugador Online

Plataforma web de minijuegos multijugador en tiempo real. El servidor corre en el PC del propietario (Jose) y los jugadores acceden desde internet via IP pública.

## 🚀 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Frontend** | React 18 + Vite |
| **Estilos** | Tailwind CSS |
| **Comunicación Real-Time (cliente)** | Socket.io-client |
| **Backend** | Node.js + Express |
| **Comunicación Real-Time (servidor)** | Socket.io |
| **Autenticación** | JWT + bcrypt |
| **Base de Datos** | SQLite (better-sqlite3) |

## 📁 Estructura del Proyecto

Monorepo con npm workspaces:

```
la27games/
├── package.json                          # Raíz del monorepo (workspaces)
├── AGENTS.md                             # Contexto del proyecto para OpenCode
├── README.md                             # Este archivo
├── .gitignore
│
├── client/                               # FRONTEND - React + Vite
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.cjs
│   ├── postcss.config.cjs
│   ├── index.html
│   ├── dist/                             # Build de producción
│   └── src/
│       ├── main.jsx                      # Entry point
│       ├── App.jsx                       # Routing y layout
│       ├── index.css                     # Imports de Tailwind
│       ├── pages/
│       │   ├── LoginPage.jsx             # Login
│       │   ├── RegisterPage.jsx          # Registro
│       │   ├── LobbyPage.jsx             # Lobby con salas
│       │   └── TicTacToePage.jsx         # Juego Tic-Tac-Toe
│       ├── components/
│       │   ├── CreateRoomModal.jsx       # Modal crear sala
│       │   ├── JoinRoomModal.jsx         # Modal unirse a sala
│       │   └── TicTacToeBoard.jsx        # Tablero 3x3
│       ├── context/
│       │   ├── AuthContext.jsx           # Autenticación (register, login, me)
│       │   └── SocketContext.jsx         # Socket.io (emit, on, connected)
│       └── utils/
│           └── gameUtils.js              # Lógica de juego
│
└── server/                               # BACKEND - Node.js + Express
    ├── package.json
    ├── .env                              # Variables (ignorado en git)
    ├── .env.example                      # Template de .env
    ├── db/
    │   ├── .gitkeep
    │   └── la27games.db                  # SQLite (ignorada en git)
    └── src/
        ├── index.js                      # Server main + Express + Socket.io
        ├── db/
        │   └── init.js                   # Inicialización SQLite
        ├── models/
        │   ├── User.js                   # Modelo de usuario
        │   └── Game.js                   # Modelo de salas/juegos
        ├── middleware/
        │   └── auth.js                   # JWT (verifyToken, generateToken)
        ├── controllers/
        │   └── authController.js         # Lógica de auth
        ├── routes/
        │   ├── auth.js                   # Rutas /api/auth
        │   └── rooms.js                  # Rutas /api/rooms
        ├── socket/
        │   └── socketHandler.js          # Eventos Socket.io
        └── utils/
            └── roomUtils.js              # Utilidades (generador de códigos)
```

## 🛠️ Instalación y Setup

### Requisitos
- Node.js 16+ 
- npm 7+ (para workspaces)

### Desarrollo Local

```bash
# 1. Clonar y entrar en el proyecto
git clone <repo>
cd la27games

# 2. Instalar dependencias (ambos workspaces)
npm install

# 3. Configurar variables de entorno
cp server/.env.example server/.env
# Editar server/.env si es necesario (puerto, JWT_SECRET, etc.)

# 4. Iniciar servidor (en una terminal)
npm run dev --workspace=server
# El servidor estará en http://localhost:3001

# 5. Iniciar cliente (en otra terminal)
npm run dev --workspace=client
# El cliente estará en http://localhost:5178
```

**La plataforma estará disponible en:** `http://localhost:5178`

## 🎮 Minijuegos Disponibles

### ✅ Tic-Tac-Toe (Completado)
- Tablero 3x3 entre 2 jugadores en tiempo real
- Turnos sincronizados via Socket.io
- Detección de victoria (8 combinaciones) y empate
- Opción de revancha al terminar

### 📋 Juegos Futuros
- Pong, Snake, Trivia, Tetris competitivo, etc.

## 🔐 Sistema de Autenticación

### Registro
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "jugador1",
  "email": "jugador1@example.com",
  "password": "contraseña123"
}

Response: { "message": "Usuario registrado correctamente" }
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "jugador1",
  "password": "contraseña123"
}

Response: { "token": "eyJhbGciOiJIUzI1NiIs..." }
```

El token se almacena en `localStorage` como `token` y se envía en todas las peticiones protegidas:
```
Authorization: Bearer <token>
```

### Obtener Datos de Usuario
```
GET /api/auth/me
Authorization: Bearer <token>

Response: { "id": 1, "username": "jugador1", "email": "jugador1@example.com" }
```

## 🎯 Flujo de una Partida

```
Jugador A                    Servidor                   Jugador B
   │  login  ──────────────► JWT generado                  │
   │  crear_sala ─────────► room:ABC123 creada             │
   │                        └─ código ABC123 ◄─ unirse     │
   │  game:start ◄─────────► turnos asignados ───────────► │
   │  move:made  ──────────► valida + broadcast ──────────► │
   │              ◄────────── game:update ───────────────► │
   │              ◄────────── game:win / game:draw ───────► │
   │  play_again ──────────► nueva partida                  │
```

### Eventos Socket.io

**Sala (Room):**
- `room:create` - Crear sala (devuelve código)
- `room:join` - Unirse a sala con código
- `room:status` - Actualización de estado (waiting → playing → finished)

**Juego (Game):**
- `game:start` - Iniciar partida (envía turnos)
- `game:move` - Realizar movimiento
- `game:update` - Actualización del tablero
- `game:win` - Notificación de victoria
- `game:draw` - Notificación de empate
- `game:replay` - Solicitar revancha

## 🚀 Deployment

### Producción

1. **Build del Cliente**
```bash
npm run build --workspace=client
# Genera client/dist/
```

2. **Variables de Entorno** (server/.env)
```env
PORT=8080
JWT_SECRET=tu_secreto_muy_seguro_aqui
NODE_ENV=production
```

3. **Servir desde Express**
El servidor Express sirve automáticamente los archivos estáticos de `client/dist/`:
```javascript
// server/src/index.js
app.use(express.static(path.join(__dirname, '../../client/dist')));
```

4. **Acceso Remoto**
- Los jugadores acceden via: `http://IP_PUBLICA:8080`
- Requiere port forwarding en el router del servidor
- Configurar el puerto público (ej: 8080) que reenvíe a 8080 interno

5. **Iniciar Servidor en Producción**
```bash
# Desde la raíz del proyecto
npm install --production --workspace=server
npm start --workspace=server
```

## 📊 Base de Datos

### Tablas SQLite

**users**
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**games**
```sql
CREATE TABLE games (
  id INTEGER PRIMARY KEY,
  room_code TEXT UNIQUE NOT NULL,
  player1_id INTEGER NOT NULL,
  player2_id INTEGER,
  game_type TEXT DEFAULT 'tictactoe',
  status TEXT DEFAULT 'waiting',
  current_turn_id INTEGER,
  winner_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player1_id) REFERENCES users(id),
  FOREIGN KEY (player2_id) REFERENCES users(id)
)
```

**game_moves**
```sql
CREATE TABLE game_moves (
  id INTEGER PRIMARY KEY,
  game_id INTEGER NOT NULL,
  player_id INTEGER NOT NULL,
  move_data TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id),
  FOREIGN KEY (player_id) REFERENCES users(id)
)
```

## 🔧 Variables de Entorno

### server/.env
```env
PORT=3001                              # Puerto del servidor
JWT_SECRET=mi_secreto_jwt_aleatorio    # Clave para JWT
JWT_EXPIRES_IN=7d                      # Expiración del token
NODE_ENV=development                   # development | production
```

## 🧪 Testing Manual

1. **Abrir 2 navegadores**
   - Navegador 1: `http://localhost:5178`
   - Navegador 2: `http://localhost:5178` (otra pestaña o ventana)

2. **Flujo de prueba**
   - Registro en ambos (o usar usuarios existentes)
   - Jugador 1: Crear sala → copiar código
   - Jugador 2: Unir sala → pegar código
   - Ambos: Ver que inicia el juego
   - Alternar movimientos y verificar sincronización
   - Verificar detección de victoria/empate

## 📝 Convenciones de Código

- **Lenguaje**: JavaScript (sin TypeScript)
- **Socket.io events**: formato `namespace:accion` (ej: `room:join`, `game:move`)
- **Variables de entorno**: nunca commitear `.env` (usar `.env.example`)
- **Base de datos**: ignorada en git (`db/*.db`)
- **Commits**: en español, descripción clara del cambio

## 🤝 Estructura de Commits

```bash
# Ejemplo de commits realizados:
git log --oneline

# Paso 1: Configurar monorepo
# Paso 2: Backend base (Express + SQLite + auth JWT)
# Paso 3: Backend Socket.io + sistema de salas
# Paso 4: Frontend base (Vite + React + Tailwind)
# Paso 5: Páginas Login/Register
# Paso 6: Lobby con lista de juegos y sistema de salas
# Paso 7: Tic-Tac-Toe con Socket.io
# Paso 8: Build de producción + servir desde Express
```

## 🎯 Roadmap Futuro

- [ ] Sistema de puntuación/ranking
- [ ] Más juegos (Pong, Snake, Tetris, Trivia, etc.)
- [ ] Salas privadas con contraseña
- [ ] Chat en tiempo real
- [ ] Avatares y perfiles de usuario
- [ ] Historial de partidas
- [ ] Estadísticas por jugador

## 📄 Licencia

Proyecto personal de Jose.

---

**Última actualización**: Marzo 2026
