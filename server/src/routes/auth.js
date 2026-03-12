import express from 'express'
import { register, login, me } from '../controllers/authController.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

// Rutas públicas
router.post('/register', register)
router.post('/login', login)

// Rutas protegidas
router.get('/me', verifyToken, me)

export default router
