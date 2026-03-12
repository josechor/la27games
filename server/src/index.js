import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import authRoutes from './routes/auth.js'
import roomRoutes from './routes/rooms.js'
import { setupSocketIO } from './socket/socketHandler.js'
import './db/init.js' // Inicializar BD

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5178',
    credentials: true
  }
})

const PORT = process.env.PORT || 3001

// Middlewares
app.use(cors())
app.use(express.json())

// Rutas de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor funcionando' })
})

// Rutas de autenticación
app.use('/api/auth', authRoutes)

// Rutas de salas
app.use('/api/rooms', roomRoutes)

// Configurar Socket.io
setupSocketIO(io)

// Iniciar servidor
httpServer.listen(PORT, () => {
  console.log(`✅ Servidor escuchando en http://localhost:${PORT}`)
  console.log(`📝 Base de datos inicializada en server/db/la27games.db`)
  console.log(`🔌 Socket.io listo para conexiones`)
})
