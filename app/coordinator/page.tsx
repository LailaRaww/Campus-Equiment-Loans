// Coordinator equipment loan management page

import { getDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSettings } from "@/lib/settings";
import ApiSettings from "@/components/ApiSettings";

import type {
    Equipment,
    LoanRequestDetails,
    AmendmentDetails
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

    // Retrieve the current API settings
    const settings = await getSettings();
    const db = await getDB();

    let amendments: AmendmentDetails[];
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

        // Retrieve date changes awaiting Coordinator review
        amendments = await db.all(`
            SELECT RequestAmendments.*,
                Equipment.name AS equipmentName,
                LoanRequests.requestedBy,
                LoanRequests.neededFrom,
                LoanRequests.neededUntil
            FROM RequestAmendments
            INNER JOIN LoanRequests
                ON RequestAmendments.request_id = LoanRequests.id
            INNER JOIN Equipment
                ON LoanRequests.equipment_id = Equipment.id
            WHERE RequestAmendments.status = 'Pending'
            ORDER BY RequestAmendments.request_date DESC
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

            <ApiSettings
                apiEnabled={settings?.apiEnabled === 1}
            />

            <CoordinatorDashboard
                requests={requests}
                equipment={equipment}
                amendments={amendments}
            />
        </div>
    );
}