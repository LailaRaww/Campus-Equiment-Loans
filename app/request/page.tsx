// Public equipment loan request page

import { getDB } from "@/lib/db";
import LoanRequestForm from "@/components/LoanRequestForm";
import type { Equipment } from "@/types/loan";

interface RequestPageProps {
    searchParams: Promise<{
        equipmentId?: string;
    }>;
}

export default async function RequestPage({
    searchParams
}: RequestPageProps) {

    const params = await searchParams;

    const db = await getDB();

    const equipment: Equipment[] = await db.all(`
        SELECT id, name, description
        FROM Equipment
        ORDER BY name
    `);

    await db.close();

    let selectedEquipment = Number(params.equipmentId) || 0;

    // Confirm that the equipment from the URL exists
    if (!equipment.some(
        (item) => item.id === selectedEquipment
    )) {
        selectedEquipment = 0;
    }

    return (
        <div>
            <h2>Request Equipment</h2>

            <p>
                Complete the form below to submit an
                equipment loan request. All requests
                will be reviewed by the Equipment Coordinator.
            </p>

            <LoanRequestForm
                equipment={equipment}
                selectedEquipment={selectedEquipment}
            />
        </div>
    );
}