import db from '../db/init.js'
import bcrypt from 'bcrypt'

class User {
  static create(username, email, password) {
    const hashedPassword = bcrypt.hashSync(password, 10)
    const stmt = db.prepare(`
      INSERT INTO users (username, email, password)
      VALUES (?, ?, ?)
    `)
    const result = stmt.run(username, email, hashedPassword)
    return this.findById(result.lastInsertRowid)
  }

  static findById(id) {
    const stmt = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?')
    return stmt.get(id)
  }

  static findByUsername(username) {
    const stmt = db.prepare('SELECT id, username, email, created_at FROM users WHERE username = ?')
    return stmt.get(username)
  }

  static findByEmail(email) {
    const stmt = db.prepare('SELECT id, username, email, created_at FROM users WHERE email = ?')
    return stmt.get(email)
  }

  static authenticate(username, password) {
    const stmt = db.prepare('SELECT id, username, email, password FROM users WHERE username = ?')
    const user = stmt.get(username)
    
    if (!user) return null
    
    const isValid = bcrypt.compareSync(password, user.password)
    if (!isValid) return null
    
    return {
      id: user.id,
      username: user.username,
      email: user.email
    }
  }

  static exists(username, email) {
    const stmt = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    return stmt.get(username, email) !== undefined
  }
}

export default User
