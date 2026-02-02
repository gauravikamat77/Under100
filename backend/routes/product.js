const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// Middleware to protect admin routes
function verifyAdmin(req, res, next) {
  const authHeader = req.headers['authorization'];
  if(!authHeader) return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1]; // "Bearer <token>"
  jwt.verify(token, 'secret123', (err, decoded) => {
    if(err) return res.status(401).json({ message: 'Invalid token' });
    if(decoded.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
    req.userId = decoded.id;
    next();
  });
}

// GET all products
router.get('/', (req, res) => {
  db.query('SELECT * FROM products', (err, results) => {
    if(err) return res.status(500).json(err);
    res.json(results);
  });
});

// POST new product (admin)
router.post('/', verifyAdmin, (req, res) => {
  const { name, description, price, image } = req.body;
  if(price > 100) return res.status(400).json({ message: 'Price cannot exceed 100' });

  db.query(
    'INSERT INTO products (name, description, price, image) VALUES (?,?,?,?)',
    [name, description, price, image],
    (err, result) => {
      if(err) return res.status(500).json(err);
      res.json({ message: 'Product added', id: result.insertId });
    }
  );
});

// PUT (edit) product (admin)
router.put('/:id', verifyAdmin, (req, res) => {
  const { name, description, price, image } = req.body;
  const { id } = req.params;

  db.query(
    'UPDATE products SET name=?, description=?, price=?, image=? WHERE id=?',
    [name, description, price, image, id],
    (err) => {
      if(err) return res.status(500).json(err);
      res.json({ message: 'Product updated' });
    }
  );
});

// DELETE product (admin)
router.delete('/:id', verifyAdmin, (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM products WHERE id=?', [id], (err) => {
    if(err) return res.status(500).json(err);
    res.json({ message: 'Product deleted' });
  });
});

module.exports = router;
