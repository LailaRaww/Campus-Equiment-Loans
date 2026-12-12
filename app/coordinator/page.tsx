// Coordinator equipment loan management page

import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

import type {
    Equipment,
    LoanRequestDetails
} from "@/types/loan";

import CoordinatorDashboard
    from "@/components/CoordinatorDashboard";

export const dynamic = "force-dynamic";

export default async function CoordinatorPage() {

    // Check if the staff member is logged in
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Only Coordinators can review loan requests
    if (session.user.role !== "Coordinator") {
        redirect("/staff");
    }

    const db = await getDB();

    let requests: LoanRequestDetails[];
    let equipment: Equipment[];

    try {
        requests = await db.all(`
            SELECT LoanRequests.*,
                   Equipment.name AS equipmentName
            FROM LoanRequests
            INNER JOIN Equipment
                ON LoanRequests.equipment_id = Equipment.id
            ORDER BY
                CASE
                    WHEN status = 'Pending' THEN 0
                    ELSE 1
                END,
                request_date DESC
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
            <h2>Coordinator Dashboard</h2>

            <p>
                Review and manage campus equipment
                loan requests.
            </p>

            <CoordinatorDashboard
                requests={requests}
                equipment={equipment}
            />
        </div>
    );
}