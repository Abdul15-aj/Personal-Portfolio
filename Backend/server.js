/**
 * Developer Command Center API + PostgreSQL Integration
 * Architecture: Node.js + Express + pg (Connection Pooling)
 */

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// --- 1. Supabase Dynamic URI Direct Connection ---
const pool = new Pool({
    connectionString: 'postgresql://postgres.jwjhpelzfgurujsuijby:6k5NSDrhZeiAD8Xi@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres',
    ssl: {
        rejectUnauthorized: false 
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

// Test Database Connectivity
pool.connect((err, client, release) => {
    if (err) {
        return console.error('🚨 DATABASE INTERACTION FAILURE:', err.stack);
    }
    console.log('📡 DATABASE PIPELINE CONNECTED: PostgreSQL matrix synchronization verified.');
    release();
});

// --- 2. Security & Middleware Configuration ---
app.use(cors({
    origin: '*', // Open for local development testing
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type']
}));
app.use(express.json());

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: { status: "FAILED", payload: "Transmission threshold exceeded." }
});

// --- 3. API Endpoint Routing Architecture ---

/**
 * @route   GET /api/projects
 * @desc    Dynamically streams project matrix rows out of PostgreSQL
 */
app.get('/api/projects', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM projects ORDER BY created_at DESC;');
        res.status(200).json({
            status: "SUCCESS",
            count: result.rows.length,
            projects: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "DATABASE_FAULT", error: "Failed to fetch project rows from the relational matrix." });
    }
});

/**
 * @route   POST /api/transmit
 * @desc    Receives contact payload and commits it securely to Supabase PostgreSQL
 */
app.post('/api/transmit', apiLimiter, async (req, res) => {
    const { name, email, message } = req.body;

    // 1. Validation Check
    if (!name || !email || !message) {
        return res.status(400).json({ 
            status: "MALFORMED_PAYLOAD", 
            error: "All transmission channels must be filled." 
        });
    }

    try {
        // 2. Insert query tracking straight into your cloud database table
        const queryText = `
            INSERT INTO contact_messages (name, email, message) 
            VALUES ($1, $2, $3) 
            RETURNING id, received_at;
        `;
        const values = [name, email, message];
        const result = await pool.query(queryText, values);

        // 3. Respond with real database confirmation details
        res.status(201).json({
            status: "SUCCESS",
            message: "Data transmission handshake complete. Package successfully committed to the database matrix.",
            transactionId: `TX-${result.rows[0].id}`,
            timestamp: result.rows[0].received_at
        });

    } catch (error) {
        console.error('🚨 DATABASE INSERTION CRASH:', error);
        res.status(500).json({ 
            status: "SYSTEM_FAULT", 
            error: "Internal server anomaly intercepted during payload database storage." 
        });
    }
});

// App Initiation
app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`  CORE DEPLOYED: System active at http://localhost:${PORT}`);
    console.log(`==================================================\n`);
});