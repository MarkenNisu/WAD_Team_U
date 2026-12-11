import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { pool } from './db.js'
import { initDb } from './initDb.js'

// Loome Express rakenduse
const app = express()

// Backend töötab pordil 3000
const PORT = process.env.PORT || 3000

// Lubame Vue frontendil backendiga suhelda
app.use(cors({
    origin: 'http://localhost:5173'
}))

// Võimaldab lugeda JSON-vormingus päringute sisu
app.use(express.json())

// Testimiseks lihtne API endpoint
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend töötab!'
    })
})

// Käivitame serveri

async function startServer() {
    try {
        // Kontrollime andmebaasiühendust
        await pool.query('SELECT 1')
        console.log('PostgreSQL ühendus töötab!')

        // Loome vajalikud tabelid
        await initDb()

        // Käivitame serveri
        app.listen(PORT, () => {
            console.log(`Server töötab: http://localhost:${PORT}`)
        })

    } catch (error) {
        console.error('Serveri käivitamise viga:', error.message)
        process.exit(1)
    }
}

startServer()