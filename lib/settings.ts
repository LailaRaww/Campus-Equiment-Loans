// Retrieves the application-wide settings

import { getDB } from "@/lib/db";

export async function getSettings() {

    const db = await getDB();

    try {
        const settings = await db.get(`
            SELECT apiEnabled
            FROM Settings
            WHERE id = 1
        `);

        return settings;

    } finally {
        await db.close();
    }
}