// Public equipment catalogue

import { getDB } from "@/lib/db";
import EquipmentCard from "@/components/EquipmentCard";
import type { Equipment } from "@/types/loan";
import styles from "./page.module.css";

// Revalidate the equipment page every 60 seconds
export const revalidate = 60;

export default async function EquipmentPage() {
    const db = await getDB();

    const equipment: Equipment[] = await db.all(`
        SELECT id, name, description
        FROM Equipment
        ORDER BY name
    `);

    await db.close();

    return (
        <div>
            <h2>Campus Equipment</h2>

            <p>
                Browse equipment offered for campus loans.
                All requests are subject to Coordinator approval.
            </p>

            <p>
                {equipment.length} equipment items listed.
            </p>

            {equipment.length === 0 ? (
                <p>No equipment is currently listed.</p>
            ) : (
                <div className={styles.grid}>
                    {equipment.map((item) => (
                        <EquipmentCard
                            key={item.id}
                            equipment={item}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}