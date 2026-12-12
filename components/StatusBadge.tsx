// Displays the current status of a loan request

import type { LoanStatus } from "@/types/loan";
import styles from "./StatusBadge.module.css";

interface StatusBadgeProps {
    status: LoanStatus;
}

export default function StatusBadge({
    status
}: StatusBadgeProps) {

    let statusClass = styles.pending;

    switch (status) {
        case "Approved":
            statusClass = styles.approved;
            break;

        case "Denied":
            statusClass = styles.denied;
            break;

        case "Picked Up":
            statusClass = styles.pickedUp;
            break;

        case "Returned":
            statusClass = styles.returned;
            break;
    }

    return (
        <span className={`${styles.badge} ${statusClass}`}>
            {status}
        </span>
    );
}