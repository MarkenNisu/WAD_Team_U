import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'
import { authenticateToken } from './authmiddleware.js'

const router = express.Router()

// Loome kasutajale JWT tokeni
function createToken(user) {
    return jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: '2h'
        }
    )
}

// Registreerime uue kasutaja
router.post('/signup', async (req, res) => {
    const { email, password } = req.body || {}

    // Kontrollime sisestatud andmeid
    if (typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' ||
        password.length < 8 ||
        password.length > 14 ||
        !/^[A-Z]/.test(password) ||
        (password.match(/[a-z]/g) || []).length < 2 ||
        !/[0-9]/.test(password) ||
        !password.includes('_')) {

        return res.status(400).json({
            error: 'Invalid email or password'
        })
    }

    try {
        const normalizedEmail = email.trim().toLowerCase()

        // Kontrollime, kas kasutaja on juba olemas
        const existing = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        )

        if (existing.rows.length > 0) {
            return res.status(409).json({
                error: 'User already exists'
            })
        }

        // Räsime parooli
        const hash = await bcrypt.hash(password, 10)

        // Lisame kasutaja andmebaasi
        const result = await pool.query(
            'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id',
            [normalizedEmail, hash]
        )

        // Loome tokeni
        const token = createToken(result.rows[0])

        res.status(201).json({ token })

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'User already exists'
            })
        }

        console.error('Signup error:', error.message)

        res.status(500).json({
            error: 'Signup failed'
        })
    }
})

// Logime olemasoleva kasutaja sisse
router.post('/login', async (req, res) => {
    const { email, password } = req.body || {}

    if (typeof email !== 'string' ||
        typeof password !== 'string' ||
        !email || !password ||
        password.length > 72) {

        return res.status(400).json({
            error: 'Email and password required'
        })
    }

    try {
        // Otsime kasutajat andmebaasist
        const result = await pool.query(
            'SELECT id, password FROM users WHERE email = $1',
            [email.trim().toLowerCase()]
        )

        const user = result.rows[0]

        // Kontrollime kasutajat ja parooli
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                error: 'Incorrect email or password'
            })
        }

        // Loome tokeni
        const token = createToken(user)

        res.json({ token })

    } catch (error) {
        console.error('Login error:', error.message)

        res.status(500).json({
            error: 'Login failed'
        })
    }
})

// Kontrollime, kas token on kehtiv
router.get('/verify', authenticateToken, (req, res) => {
    res.json({
        authenticated: true
    })
})

export default router