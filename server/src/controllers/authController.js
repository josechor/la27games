import User from '../models/User.js'
import { generateToken } from '../middleware/auth.js'

export const register = (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body

    // Validaciones
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Las contraseñas no coinciden' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' })
    }

    if (User.exists(username, email)) {
      return res.status(400).json({ error: 'El usuario o email ya existe' })
    }

    const user = User.create(username, email, password)
    const token = generateToken(user.id, user.username)

    return res.status(201).json({
      message: 'Registro exitoso',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      token
    })
  } catch (err) {
    console.error('Error en registro:', err)
    return res.status(500).json({ error: 'Error en el servidor' })
  }
}

export const login = (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' })
    }

    const user = User.authenticate(username, password)

    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña inválidos' })
    }

    const token = generateToken(user.id, user.username)

    return res.json({
      message: 'Login exitoso',
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      token
    })
  } catch (err) {
    console.error('Error en login:', err)
    return res.status(500).json({ error: 'Error en el servidor' })
  }
}

export const me = (req, res) => {
  try {
    const user = User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }
    return res.json({ user })
  } catch (err) {
    console.error('Error al obtener usuario:', err)
    return res.status(500).json({ error: 'Error en el servidor' })
  }
}
