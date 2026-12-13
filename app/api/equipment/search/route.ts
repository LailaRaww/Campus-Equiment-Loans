// Searches equipment by name

import { getDB } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {

    try {

        // Check whether the API is enabled
        const settings = await getSettings();

        if (!settings?.apiEnabled) {
            return Response.json(
                { error: "This endpoint is currently disabled." },
                { status: 503 }
            );
        }

        // Retrieve the search parameter
        const { searchParams } = new URL(request.url);

        const name = searchParams.get("name");

        if (!name || name.trim() === "") {
            return Response.json(
                { error: "Please provide an equipment name." },
                { status: 400 }
            );
        }

        const db = await getDB();

        try {
            const equipment = await db.all(`
                SELECT id, name, description
                FROM Equipment
                WHERE name LIKE ?
                ORDER BY name
            `, [`%${name.trim()}%`]);

            return Response.json(equipment);

        } finally {
            await db.close();
        }

    } catch (error) {

        console.error("Error searching equipment:", error);

        return Response.json(
            { error: "Unable to search equipment." },
            { status: 500 }
        );
    }
}