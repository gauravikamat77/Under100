const express = require('express');
const router = express.Router();
const db = require('../server'); // Import the shared 'db' from server.js

// 1. ADD TO CART (Simplified with Async/Await)
router.post('/add', async (req, res) => {
    const { userId, productId, quantity } = req.body;
    try {
        // We use ON DUPLICATE KEY UPDATE so it's only one query
        const sql = `
            INSERT INTO cart (user_id, product_id, quantity) 
            VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`;
            
        await db.execute(sql, [userId, productId, quantity]);
        res.json({ message: "Added to cart" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET USER'S CART (With Product Details)
router.get('/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const sql = `
            SELECT cart.id, products.name, products.price, cart.quantity, products.image_url 
            FROM cart 
            JOIN products ON cart.product_id = products.id 
            WHERE cart.user_id = ?`;
        
        const [results] = await db.query(sql, [userId]);
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. REMOVE SINGLE ITEM FROM CART
router.delete('/remove/:cartId', async (req, res) => {
    const { cartId } = req.params;
    try {
        await db.execute("DELETE FROM cart WHERE id = ?", [cartId]);
        res.json({ message: "Item removed" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. CLEAR ENTIRE CART (After Checkout)
router.delete('/clear/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        await db.execute("DELETE FROM cart WHERE user_id = ?", [userId]);
        res.json({ message: "Cart cleared successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;