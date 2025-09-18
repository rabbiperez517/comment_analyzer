const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const users = new Map();


const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

class AuthService {
    static async registerUser(email, password) {
        
        if (users.has(email)) {
            throw new Error('User already exists');
        }

        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error('Invalid email format');
        }

        // Validate password strength
        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create user object
        const user = {
            id: Date.now().toString(),
            email: email.toLowerCase(),
            password: hashedPassword,
            createdAt: new Date(),
            lastLogin: null
        };

        // Store user
        users.set(email.toLowerCase(), user);

        // Return user without password
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    static async loginUser(email, password) {
        // Find user
        const user = users.get(email.toLowerCase());
        if (!user) {
            throw new Error('Invalid email or password');
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new Error('Invalid email or password');
        }

        // Update last login
        user.lastLogin = new Date();

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Return user and token
        const { password: _, ...userWithoutPassword } = user;
        return {
            user: userWithoutPassword,
            token
        };
    }

    static async verifyToken(token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            const user = users.get(decoded.email);
            
            if (!user) {
                throw new Error('User not found');
            }

            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (error) {
            throw new Error('Invalid token');
        }
    }

    static async getUserById(userId) {
        for (const [email, user] of users) {
            if (user.id === userId) {
                const { password: _, ...userWithoutPassword } = user;
                return userWithoutPassword;
            }
        }
        return null;
    }

    static async updateUser(userId, updates) {
        for (const [email, user] of users) {
            if (user.id === userId) {
                // Update allowed fields
                if (updates.lastLogin) {
                    user.lastLogin = updates.lastLogin;
                }
                
                const { password: _, ...userWithoutPassword } = user;
                return userWithoutPassword;
            }
        }
        return null;
    }

    static async deleteUser(userId) {
        for (const [email, user] of users) {
            if (user.id === userId) {
                users.delete(email);
                return true;
            }
        }
        return false;
    }

    // Middleware for protecting routes
    static authenticateToken(req, res, next) {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }

        AuthService.verifyToken(token)
            .then(user => {
                req.user = user;
                next();
            })
            .catch(error => {
                return res.status(403).json({ error: 'Invalid token' });
            });
    }

    // Optional authentication middleware
    static optionalAuth(req, res, next) {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            AuthService.verifyToken(token)
                .then(user => {
                    req.user = user;
                    next();
                })
                .catch(() => {
                    // Token is invalid, but continue without user
                    next();
                });
        } else {
            next();
        }
    }
}

module.exports = AuthService; 