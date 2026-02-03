const express = require('express');
const router = express.Router();
const db = require('../server'); 
const multer = require('multer');
const path = require('path');

// 1. Configure Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});

const upload = multer({ storage: storage });

// GET all items
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM products");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST - Add new item (Validation Removed)
router.post('/', upload.single('image'), async (req, res) => {
  const { name, description, price, category } = req.body;
  
  if (!req.file) return res.status(400).json({ error: "Image file is required!" });

  // Any price is now allowed
  const image_url = `http://localhost:5000/uploads/${req.file.filename}`;

  try {
    const sql = "INSERT INTO products (name, description, price, image_url, category) VALUES (?, ?, ?, ?, ?)";
    const [result] = await db.execute(sql, [name, description, price, image_url, category]);
    res.status(201).json({ message: "Product added successfully!", id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT - Update an item
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    // Removed image_url from destructuring if you aren't sending it from the frontend
    const { name, description, price, category, image_url } = req.body;

    try {
        // If the frontend doesn't send a new image_url, we should probably 
        // fetch the existing one or only update the text fields.
        // For now, let's fix the SQL to handle what you're actually sending.
        
        const sql = "UPDATE products SET name=?, description=?, price=?, category=? WHERE id=?";
        const [result] = await db.execute(sql, [name, description, price, category, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json({ message: "Product updated successfully" });
    } catch (err) {
        console.error("SQL Error:", err.message); // This will show in your terminal
        res.status(500).json({ error: err.message });
    }
});

// DELETE - Remove an item
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.execute("DELETE FROM products WHERE id = ?", [id]);
        res.json({ message: "Product deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET single product for editing
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "Product not found" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;