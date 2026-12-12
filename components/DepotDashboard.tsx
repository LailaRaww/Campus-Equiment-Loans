'use client';

import { useState } from "react";
import type {
    Equipment,
    LoanRequestDetails
} from "@/types/loan";

import StatusBadge from "@/components/StatusBadge";
import LoanHandling from "@/components/LoanHandling";
import styles from "@/app/depot/page.module.css";
import { formatDateTime, getTodayDate } from "@/lib/formatDate";

interface DepotDashboardProps {
    requests: LoanRequestDetails[];
    equipment: Equipment[];
}

export default function DepotDashboard({
    requests,
    equipment
}: DepotDashboardProps) {

    const [statusFilter, setStatusFilter] = useState("All");
    const [equipmentFilter, setEquipmentFilter] = useState(0);

    // Get today's date in the campus time zone
    // Get today's date in the campus time zone
    const today = getTodayDate();

    // Determine whether borrowed equipment is overdue
    function isOverdue(request: LoanRequestDetails): boolean {
        return request.status === "Picked Up" &&
            request.neededUntil < today;
    }

    // Calculate the loan totals
    const approvedCount = requests.filter(
        request => request.status === "Approved"
    ).length;

    const pickedUpCount = requests.filter(
        request => request.status === "Picked Up"
    ).length;

    const overdueCount = requests.filter(
        request => isOverdue(request)
    ).length;

    const returnedCount = requests.filter(
        request => request.status === "Returned"
    ).length;

    // Filter requests based on the selected options
    const filteredRequests = requests.filter((request) => {

        const matchesStatus =
            statusFilter === "All" ||
            request.status === statusFilter ||
            (statusFilter === "Overdue" && isOverdue(request));

        const matchesEquipment =
            equipmentFilter === 0 ||
            request.equipment_id === equipmentFilter;

        return matchesStatus && matchesEquipment;
    });

    return (
        <div>

            <div className={styles.summary}>

                <div className={styles.summaryCard}>
                    <p>Awaiting Pickup</p>
                    <h3>{approvedCount}</h3>
                </div>

                <div className={styles.summaryCard}>
                    <p>Picked Up</p>
                    <h3>{pickedUpCount}</h3>
                </div>

                <div className={styles.summaryCard}>
                    <p>Overdue</p>
                    <h3 className={styles.overdueCount}>
                        {overdueCount}
                    </h3>
                </div>

                <div className={styles.summaryCard}>
                    <p>Returned</p>
                    <h3>{returnedCount}</h3>
                </div>

            </div>

            <div className={styles.filters}>

                <div>
                    <label htmlFor="statusFilter">
                        Loan Status
                    </label>

                    <select
                        id="statusFilter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="All">All statuses</option>
                        <option value="Approved">
                            Awaiting Pickup
                        </option>
                        <option value="Picked Up">Picked Up</option>
                        <option value="Overdue">Overdue</option>
                        <option value="Returned">Returned</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="equipmentFilter">
                        Equipment
                    </label>

                    <select
                        id="equipmentFilter"
                        value={equipmentFilter}
                        onChange={(event) =>
                            setEquipmentFilter(
                                Number(event.target.value)
                            )
                        }
                    >
                        <option value={0}>All equipment</option>

                        {equipment.map((item) => (
                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {item.name}
                            </option>
                        ))}

                    </select>
                </div>

                <button
                    className={styles.cancelButton}
                    onClick={() => {
                        setStatusFilter("All");
                        setEquipmentFilter(0);
                    }}
                >
                    Clear Filters
                </button>

            </div>

            <p>
                Showing {filteredRequests.length} of{" "}
                {requests.length} loans.
            </p>

            {filteredRequests.length === 0 ? (
                <p className={styles.empty}>
                    No equipment loans match the selected filters.
                </p>
            ) : (
                <div className={styles.tableContainer}>

                    <table className={styles.table}>

                        <thead>
                            <tr>
                                <th>Equipment</th>
                                <th>Requester</th>
                                <th>Requested Dates</th>
                                <th>Status</th>
                                <th>Pickup / Return</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredRequests.map((request) => (
                                <tr key={request.id}>

                                    <td>
                                        <strong>
                                            {request.equipmentName}
                                        </strong>
                                        <p>{request.purpose}</p>
                                    </td>

                                    <td>
                                        {request.requestedBy}
                                        <p>{request.department}</p>
                                    </td>

                                    <td>
                                        {request.neededFrom}
                                        <br />
                                        to {request.neededUntil}
                                    </td>

                                    <td>
                                        <StatusBadge
                                            status={request.status}
                                        />

                                        {isOverdue(request) && (
                                            <p className={styles.overdue}>
                                                Overdue
                                            </p>
                                        )}
                                    </td>

                                    <td>
                                        <p>
                                            <strong>Pickup:</strong>{" "}
                                            {formatDateTime(request.pickedUpAt)}
                                        </p>

                                        <p>
                                            <strong>Return:</strong>{" "}
                                            {formatDateTime(request.returnedAt)}
                                        </p>

                                        {request.notes && (
                                            <p>
                                                <strong>Notes:</strong>{" "}
                                                {request.notes}
                                            </p>
                                        )}
                                    </td>

                                    <td>
                                        <LoanHandling
                                            request={request}
                                        />
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}