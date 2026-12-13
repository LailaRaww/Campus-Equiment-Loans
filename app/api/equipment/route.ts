// Returns the full collection of equipment

import { getDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {

    try {

        // Check whether the API is enabled
        const settings = await getSettings();

        if (!settings?.apiEnabled) {
            return Response.json(
                { error: "This endpoint is currently disabled." },
                { status: 503 }
            );
        }

        const db = await getDB();

        try {
            const equipment = await db.all(`
                SELECT id, name, description
                FROM Equipment
                ORDER BY name
            `);

            return Response.json(equipment);

        } finally {
            await db.close();
        }

    } catch (error) {

        console.error("Error retrieving equipment:", error);

        return Response.json(
            { error: "Unable to retrieve equipment." },
            { status: 500 }
        );
    }
}