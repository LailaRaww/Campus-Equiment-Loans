// Campus AV & Equipement Loans Database Initialization Script
// Author: Laila Davis Webb
// Description: Creates the database tables and inserts
// the starting equipement, users and application settings.

const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');

async function initdb() {
    const db = await open ({
        filename: './equipment_loans.db',
        driver: sqlite3.Database
    });

    await db.exec('PRAGMA foreign_keys = ON;');

    // Create the Equiment table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS Equipment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            description TEXT
        )
    `);

    // Create the LoanRequests table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS LoanRequests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equipment_id INTEGER NOT NULL,
            request_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            requestedBy TEXT NOT NULL,
            department TEXT NOT NULL,
            purpose TEXT NOT NULL,
            neededFrom TEXT NOT NULL,
            neededUntil TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending'
                CHECK (status IN (
                    'Pending', 'Approved', 'Denied',
                    'Picked Up', 'Returned'
                )),
            trackingNumber TEXT NOT NULL UNIQUE,
            pickedUpAt TEXT,
            returnedAt TEXT,
            denialReason TEXT,
            notes TEXT,
            FOREIGN KEY (equipment_id)
                REFERENCES Equipment(id)
        )
    `);

    // Create the RequestAmendments table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS RequestAmendments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER NOT NULL,
            requestedFrom TEXT NOT NULL,
            requestedUntil TEXT NOT NULL,
            reason TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending'
                CHECK (status IN (
                    'Pending', 'Approved', 'Denied'
                )),
            request_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            reviewedAt TEXT,
            denialReason TEXT,
            FOREIGN KEY (request_id)
                REFERENCES LoanRequests(id)
        )
    `);

    // Only allow one pending amendment per loan request
    await db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS pending_amendment
        ON RequestAmendments(request_id)
        WHERE status = 'Pending'
    `);

    // Create the Users table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL
                CHECK (role IN ('Coordinator', 'Depot'))
        )
    `);

    // Create the application settings table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS Settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            apiEnabled INTEGER NOT NULL DEFAULT 1
                CHECK (apiEnabled IN (0, 1))
        )
    `);

    // Starting equipment from the loan tracking spreadsheet
    const equipment = [
        'HDMI Projector',
        '2x Wireless Mic',
        'Tripod + DSLR Camera',
        'Laptop Cart (10 units)',
        'Portable PA Speaker',
        'Zoom Conference Kit',
        'Whiteboard on Wheels',
        'Extension Cords x4'
    ];

    for (const name of equipment) {
        await db.run(
            'INSERT OR IGNORE INTO Equipment (name) VALUES (?)',
            [name]
        );
    }

    // Hash the passwords for the test accounts 
    const coordinatorPassword = await bcrypt.hash('Coordinator123', 10);
    
    const depotPassword = await bcrypt.hash('Depot123', 10);

    // Create the coordinator test account
    await db.run(`
        INSERT OR IGNORE INTO Users (email, password, role) VALUES (?, ?, ?)
    `, ['coordinator@example.com', coordinatorPassword, 'Coordinator']);

    // Create the Depot Staff test account
    await db.run(`
        INSERT OR IGNORE INTO Users (email, password, role) VALUES (?, ?, ?)
    `, ['depot@example.com', depotPassword, 'Depot']);

    // Enable the API by default
    await db.run(`
        INSERT OR IGNORE INTO Settings (id, apiEnabled) VALUES (1, 1)
    `);

    await db.close();

    console.log('Database initialized successfully.');
}

initdb().catch(err => {
    console.error('Error initializing database:', err);
});