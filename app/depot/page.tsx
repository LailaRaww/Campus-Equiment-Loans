// Depot Staff equipment management page

import { getDB } from "@/lib/db";
import type {
    Equipment,
    LoanRequestDetails
} from "@/types/loan";

import DepotDashboard from "@/components/DepotDashboard";

export const dynamic = "force-dynamic";

export default async function DepotPage() {

    const db = await getDB();

    let requests: LoanRequestDetails[];
    let equipment: Equipment[];

    try {
        // Retrieve requests that have been approved
        requests = await db.all(`
            SELECT LoanRequests.*,
                   Equipment.name AS equipmentName
            FROM LoanRequests
            INNER JOIN Equipment
                ON LoanRequests.equipment_id = Equipment.id
            WHERE LoanRequests.status IN (
                'Approved',
                'Picked Up',
                'Returned'
            )
            ORDER BY
                CASE
                    WHEN status = 'Picked Up' THEN 0
                    WHEN status = 'Approved' THEN 1
                    ELSE 2
                END,
                neededUntil ASC
        `);

        equipment = await db.all(`
            SELECT id, name, description
            FROM Equipment
            ORDER BY name
        `);

    } finally {
        await db.close();
    }

    return (
        <div>
            <h2>Depot Staff Dashboard</h2>

            <p>
                Manage equipment pickups, returns
                and outstanding loans.
            </p>

            <DepotDashboard
                requests={requests}
                equipment={equipment}
            />
        </div>
    );
}