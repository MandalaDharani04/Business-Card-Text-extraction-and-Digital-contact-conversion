import express from 'express';
import db from '../database.js';

const router = express.Router();

router.get('/', (req, res) => {
    const sql = 'SELECT * FROM contacts ORDER BY created_at DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: rows
        });
    });
});

router.post('/', (req, res) => {
    const { name, email, phone, company, jobTitle, address, website } = req.body;
    const sql = 'INSERT INTO contacts (name, email, phone, company, jobTitle, address, website) VALUES (?,?,?,?,?,?,?)';
    const params = [name, email, phone, company, jobTitle, address, website];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: { id: this.lastID, ...req.body }
        });
    });
});

router.put('/:id', (req, res) => {
    const { name, email, phone, company, jobTitle, address, website } = req.body;
    const sql = `UPDATE contacts set 
    name = COALESCE(?,name), 
    email = COALESCE(?,email), 
    phone = COALESCE(?,phone), 
    company = COALESCE(?,company), 
    jobTitle = COALESCE(?,jobTitle), 
    address = COALESCE(?,address), 
    website = COALESCE(?,website) 
    WHERE id = ?`;
    const params = [name, email, phone, company, jobTitle, address, website, req.params.id];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            changes: this.changes
        });
    });
});

router.delete('/:id', (req, res) => {
    const sql = 'DELETE FROM contacts WHERE id = ?';
    db.run(sql, req.params.id, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: 'deleted', changes: this.changes });
    });
});

export default router;
