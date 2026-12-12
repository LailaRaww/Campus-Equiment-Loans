// Opens a connection to the equipment loan database

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export async function getDB() {

    const db = await open({
        filename: './equipment_loans.db',
        driver: sqlite3.Database
    });

    await db.exec('PRAGMA foreign_keys = ON');

    return db;
}