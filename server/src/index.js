import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import roomRoutes from './routes/rooms.js'
import { setupSocketIO } from './socket/socketHandler.js'
import './db/init.js' // Inicializar BD

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || ['http://localhost:5178', 'http://localhost:3001'],
    credentials: true
  }
})

const PORT = process.env.PORT || 3001
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientBuildPath = path.join(__dirname, '../../client/dist')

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

// En producción o desarrollo, servir archivos estáticos del cliente
app.use(express.static(clientBuildPath))

// Ruta catch-all para React Router - enviar index.html para cualquier ruta no API
app.get('*', (req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'))
})

// Configurar Socket.io
setupSocketIO(io)

// Iniciar servidor
httpServer.listen(PORT, () => {
  console.log(`✅ Servidor escuchando en http://localhost:${PORT}`)
  console.log(`📝 Base de datos inicializada`)
  console.log(`🔌 Socket.io listo para conexiones`)
  console.log(`📁 Sirviendo cliente desde: ${clientBuildPath}`)
  if (process.env.NODE_ENV === 'production') {
    console.log(`🌐 En producción - accede desde tu IP pública`)
  }
})
