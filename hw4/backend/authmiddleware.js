import jwt from 'jsonwebtoken'

// Kontrollime päringuga saadetud JWT tokenit
export function authenticateToken(req, res, next) {
    const authorization = req.headers.authorization || ''
    const [type, token] = authorization.split(' ')

    if (type !== 'Bearer' || !token) {
        return res.status(401).json({
            error: 'Login required'
        })
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        })

        next()

    } catch (error) {
        res.status(401).json({
            error: 'Invalid or expired token'
        })
    }
}