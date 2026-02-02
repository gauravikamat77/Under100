const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Register customer
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  const hashed = bcrypt.hashSync(password, 8);

  const query = 'INSERT INTO users (name, email, password) VALUES (?,?,?)';
  db.query(query, [name, email, hashed], (err, result) => {
    if(err) return res.status(500).json(err);
    res.json({ message: 'Customer registered!' });
  });
});

// Login (customer/admin)
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  const query = 'SELECT * FROM users WHERE email=?';
  db.query(query, [email], (err, result) => {
    if(err) return res.status(500).json(err);
    if(result.length === 0) return res.status(400).json({ message: 'User not found' });

    const user = result[0];
    const valid = bcrypt.compareSync(password, user.password);
    if(!valid) return res.status(400).json({ message: 'Wrong password' });

    const token = jwt.sign({ id: user.id, role: user.role }, 'secret123', { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  });
});

module.exports = router;
