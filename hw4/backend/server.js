import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { pool } from './db.js'
import { initDb } from './initDb.js'
import authRoutes from './authRoutes.js'
import { authenticateToken } from './authmiddleware.js'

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
app.use('/api/auth', authRoutes)

// Testimiseks lihtne API endpoint
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend töötab!'
    })
})

// Tagastab kõik andmebaasis olevad postitused
app.get('/api/posts', authenticateToken, async (req, res) => {
    try {
        // Küsime andmebaasist kõik postitused, uuemad enne
        const result = await pool.query(
            'SELECT id, body, created_at FROM posts ORDER BY created_at DESC, id DESC'
        )

        // Saadame andmebaasist saadud postitused JSON-vormingus
        res.json(result.rows)

    } catch (error) {
        // Kui päring ebaõnnestub, tagastame veateate
        console.error('Postituste laadimise viga:', error.message)
        res.status(500).json({
            error: 'Postituste laadimine ebaõnnestus'
        })
    }
})

// Kustutab kõik postitused andmebaasist
app.delete('/api/posts', authenticateToken, async (req, res) => {
    try {
        // Kustutame kõik read posts tabelist
        const result = await pool.query('DELETE FROM posts')

        // Tagastame kustutatud postituste arvu
        res.json({
            message: 'All posts deleted successfully',
            deletedCount: result.rowCount
        })

    } catch (error) {
        console.error('Error deleting posts:', error.message)

        res.status(500).json({
            error: 'Failed to delete posts'
        })
    }
})

app.post('/api/posts', authenticateToken, async (req, res) => {
    try {
        const body = req.body.body;

        const result = await pool.query(
            'INSERT INTO posts (body) VALUES ($1) RETURNING *', 
            [body]
        );
        
        res.status(201).json(result.rows[0]);
    
    } catch (error) {
        console.error('Error creating a post:', error.message);
        res.status(500).json({
            error: 'Failed to create post'
        });
    }
})

app.get('/api/posts/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT * FROM posts WHERE id=($1)',
            [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Post not found'
            });
        }

        res.json(result.rows[0]);
    
    } catch (error) {
        console.error('Error getting post info:', error.message);
        res.status(500).json({
            error: 'Failed to get post info'
        });
    }
})

app.put('/api/posts/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body.body;

        const result = await pool.query(
            'UPDATE posts SET body = $1 WHERE id = $2 RETURNING *',
        [body, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({error: 'Post not found'})
        }

        res.json(result.rows[0])

    } catch (error) {
        console.error('Error changing post info:', error.message)
        res.status(500).json({error: 'Failed to change post info'})
    }
})

app.delete('/api/posts/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params
        
        const result = await pool.query(
            'DELETE FROM posts WHERE id = $1', 
            [id])
        
        if (result.rowCount === 0) {
            return res.status(404).json({error: 'Post not found'})
        }

        res.json({
            message: 'Post successfully deleted'
        })

    } catch (error) {
        console.error('Error deleteing post:', error.message)
        res.status(500).json({error: 'Failed to delete post'})
    }
})


// Käivitame serveri
async function startServer() {
    try {
        if (!process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32) {

        throw new Error('JWT_SECRET must contain at least 32 characters')
        }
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