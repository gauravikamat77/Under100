const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path'); // 1. Added this

const app = express();
app.use(cors());
app.use(express.json());

// 2. Serve the uploads folder so the frontend can see the images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DATABASE CONNECTION
const db = mysql.createPool({
    host: 'localhost',
    user: 'u100_user',
    password: 'password123',
    database: 'under100_db',
    waitForConnections: true,
    connectionLimit: 10
});

(async () => {
    try {
        const connection = await db.getConnection();
        console.log("✅ SUCCESS: MySQL Connected!");
        connection.release();
    } catch (err) {
        console.error("❌ CONNECTION FAILED:", err.message);
    }
})();

// We export db for the route files
module.exports = db;

// AUTH ROUTES (Login/Register remain here)
app.post('/api/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", 
            [name, email, hashedPassword, role || 'customer']
        );
        res.status(201).json({ message: "User registered!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
        if (rows.length === 0) return res.status(404).json({ error: "User not found" });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

        const secret = 'a274487f901219892c56ae6ef4fc59ad2b99c5c4df0a64a4885f067538a1c71378a4adc945792ac2bc36f479d5081d1661f25bfa8f68b93cdeddea7ff58401f9';
        const token = jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn: '1h' });
        
        res.json({ token, role: user.role, name: user.name, userId: user.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE USER PROFILE
// Route 1: Update Name and Email
app.put('/api/users/update-info/:id', async (req, res) => {
    const { name, email } = req.body;
    try {
        await db.execute("UPDATE users SET name = ?, email = ? WHERE id = ?", [name, email, req.params.id]);
        res.json({ message: "Info updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Route 2: Update Password (Simple Version)
app.put('/api/users/change-password/:id', async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
        // 1. Check if current password is correct
        const [user] = await db.execute("SELECT password FROM users WHERE id = ?", [req.params.id]);
        
        if (user[0].password !== currentPassword) {
            return res.status(401).json({ error: "Current password incorrect" });
        }

        // 2. Update to new password
        await db.execute("UPDATE users SET password = ? WHERE id = ?", [newPassword, req.params.id]);
        res.json({ message: "Password updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE ACCOUNT
app.delete('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // Optional: You might want to delete their cart items first if you have foreign key constraints
        // await db.execute("DELETE FROM cart WHERE userId = ?", [id]);
        
        const [result] = await db.execute("DELETE FROM users WHERE id = ?", [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        
        res.json({ message: "Account deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const crypto = require('crypto');
const nodemailer = require('nodemailer');

// 1. FORGOT PASSWORD ROUTE
app.post('/api/forgot-password', async (req, res) => {
  const { email } = req.body;
  
  try {
    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = users[0];

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 hour expiry

    // UPDATE DB with token and expiry
    await db.execute(
      'UPDATE users SET reset_token = ?, reset_expiry = ? WHERE email = ?',
      [resetToken, expiry, email]
    );

    // FIX: Only define transporter ONCE
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { 
        user: 'bpics927@gmail.com', 
        pass: 'aqcv nkyx iukl ixpy' // MUST be a 16-digit Google App Password
      }
    });

    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;

    const mailOptions = {
      from: '"Under100 Support"',
      to: email,
      subject: 'Password Reset Request',
      html: `<p>You requested a password reset. Click the link below to continue:</p>
             <a href="${resetUrl}">${resetUrl}</a>`
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Reset link sent to email!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process request" });
  }
});

// 2. RESET PASSWORD ROUTE
app.post('/api/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    // Check for valid token and expiry
    const [users] = await db.execute(
      'SELECT * FROM users WHERE reset_token = ? AND reset_expiry > NOW()',
      [token]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: "Token is invalid or has expired." });
    }

    // FIX: Changed userId to id to match your table structure
    const userId = users[0].id; 
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_expiry = NULL WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({ message: "Password has been successfully reset!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// IMPORT ROUTES
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Under100 Server running on port ${PORT}`));