// Displays an individual piece of equipment

import Link from "next/link";
import type { Equipment } from "@/types/loan";
import styles from "./EquipmentCard.module.css";

interface EquipmentCardProps {
    equipment: Equipment;
}

export default function EquipmentCard({
    equipment
}: EquipmentCardProps) {
    return (
        <div className={styles.card}>
            <h3>{equipment.name}</h3>

            <p>
                {equipment.description || 
                    "Available for campus equipment requests."}
            </p>

            <Link href={`/request?equipmentId=${equipment.id}`} className={styles.button}>
                Request Equipment
            </Link>
        </div>
    );
}


