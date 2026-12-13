'use client';

import { useState } from "react";

import type {
    Equipment,
    LoanRequestDetails,
    AmendmentDetails
} from "@/types/loan";

import StatusBadge from "@/components/StatusBadge";
import RequestReview from "@/components/RequestReview";
import styles from "@/app/coordinator/page.module.css";
import AmendmentReview from "@/components/AmendmentReview";

interface CoordinatorDashboardProps {
    requests: LoanRequestDetails[];
    equipment: Equipment[];
    amendments: AmendmentDetails[];
}

export default function CoordinatorDashboard({
    requests,
    equipment, 
    amendments
}: CoordinatorDashboardProps) {

    const [statusFilter, setStatusFilter] = useState("All");
    const [equipmentFilter, setEquipmentFilter] = useState(0);
    const [sortField, setSortField] = useState("");
    const [sortAscending, setSortAscending] = useState(true);

    // Change the selected sorting field and direction
    function handleSort(field: string) {

        if (sortField === field) {
            setSortAscending(!sortAscending);
        } else {
            setSortField(field);
            setSortAscending(true);
        }
    }

    // Display the current sorting direction
    function sortIndicator(field: string): string {

        if (sortField !== field) {
            return " ↕";
        }

        return sortAscending ? " ↑" : " ↓";
    }

    // Filter requests based on the selected options
    const filteredRequests = requests.filter((request) => {

        const matchesStatus =
            statusFilter === "All" ||
            request.status === statusFilter;

        const matchesEquipment =
            equipmentFilter === 0 ||
            request.equipment_id === equipmentFilter;

        return matchesStatus && matchesEquipment;
    });

    // Sort the filtered loan requests
    const sortedRequests = [...filteredRequests].sort((a, b) => {

        let comparison = 0;

        switch (sortField) {

            case "equipment":
                comparison = a.equipmentName.localeCompare(b.equipmentName);
                break;

            case "requester":
                comparison = a.requestedBy.localeCompare(b.requestedBy);
                break;

            case "dates":
                comparison = a.neededFrom.localeCompare(b.neededFrom);

                if (comparison === 0) {
                    comparison = a.neededUntil.localeCompare(b.neededUntil);
                }
                break;

            case "status":
                comparison = a.status.localeCompare(b.status);
                break;
        }

        return sortAscending ? comparison : -comparison;
    });

    // Calculate the request totals
    const pendingCount = requests.filter(
        request => request.status === "Pending"
    ).length;

    const approvedCount = requests.filter(
        request => request.status === "Approved"
    ).length;

    const deniedCount = requests.filter(
        request => request.status === "Denied"
    ).length;

    return (
        <div className={styles.dashboard}>

            <div className={styles.summary}>

                <div className={styles.statCard}>
                    <p>Total Requests</p>
                    <h3>{requests.length}</h3>
                </div>

                <div className={styles.statCard}>
                    <p>Pending Review</p>
                    <h3>{pendingCount}</h3>
                </div>

                <div className={styles.statCard}>
                    <p>Approved</p>
                    <h3>{approvedCount}</h3>
                </div>

                <div className={styles.statCard}>
                    <p>Denied</p>
                    <h3>{deniedCount}</h3>
                </div>

                <div className={styles.statCard}>
                    <p>Pending Date Changes</p>
                    <h3>{amendments.length}</h3>
                </div>

            </div>

            {/* Display date changes and extension requests */}
            <section className={styles.amendmentSection}>

                <h3>Pending Date Changes and Extensions</h3>

                {amendments.length === 0 ? (

                    <div className={styles.empty}>
                        No date changes are awaiting review.
                    </div>

                ) : (

                    <div className={styles.tableContainer}>

                        <table className={styles.table}>

                            <thead>
                                <tr>
                                    <th>Equipment</th>
                                    <th>Requester</th>
                                    <th>Current Dates</th>
                                    <th>Requested Dates</th>
                                    <th>Reason</th>
                                    <th>Review</th>
                                </tr>
                            </thead>

                            <tbody>

                                {amendments.map((amendment) => (
                                    <tr key={amendment.id}>

                                        <td>
                                            <strong>
                                                {amendment.equipmentName}
                                            </strong>
                                        </td>

                                        <td>
                                            {amendment.requestedBy}
                                        </td>

                                        <td>
                                            {amendment.neededFrom}
                                            <br />
                                            to {amendment.neededUntil}
                                        </td>

                                        <td>
                                            {amendment.requestedFrom}
                                            <br />
                                            to {amendment.requestedUntil}
                                        </td>

                                        <td>
                                            {amendment.reason}
                                        </td>

                                        <td>
                                            <AmendmentReview
                                                amendmentId={amendment.id}
                                            />
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

            <h3>Equipment Loan Requests</h3>

            <div className={styles.filters}>

                <div>
                    <label htmlFor="statusFilter">
                        Request Status
                    </label>

                    <select
                        id="statusFilter"
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)}
                    >
                        <option value="All">All statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Denied">Denied</option>
                        <option value="Picked Up">Picked Up</option>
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
                        onChange={(e) =>
                            setEquipmentFilter(
                                Number(e.target.value)
                            )}
                    >
                        <option value={0}>
                            All equipment
                        </option>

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
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => {
                        setStatusFilter("All");
                        setEquipmentFilter(0);
                        setSortField("");
                        setSortAscending(true);
                    }}
                >
                    Clear Filters
                </button>

            </div>

            <p>
                Showing {filteredRequests.length} of
                {" "}{requests.length} requests.
            </p>

            <p className={styles.sortHint}>
                Click a column heading to change the sorting order.
            </p>
            
            {filteredRequests.length === 0 ? (
                <div className={styles.empty}>
                    No requests match the selected filters.
                </div>
                
            ) : (
                <div className={styles.tableContainer}>

                    <table className={`${styles.table} ${styles.loanTable}`}>

                        <thead>
                            <tr>
                               <th className={sortField === "equipment" ? styles.activeSort : ""}>
                                    <button
                                        type="button"
                                        className={styles.sortButton}
                                        onClick={() => handleSort("equipment")}
                                    >
                                        Equipment
                                        <span className={`${styles.sortArrow} ${
                                            sortField === "equipment" ? styles.activeArrow : ""
                                        }`}>
                                            {sortIndicator("equipment")}
                                        </span>
                                    </button>
                                </th>

                                <th className={sortField === "requester" ? styles.activeSort : ""}>
                                    <button
                                        type="button"
                                        className={styles.sortButton}
                                        onClick={() => handleSort("requester")}
                                    >
                                        Requester
                                        <span className={`${styles.sortArrow} ${
                                            sortField === "requester" ? styles.activeArrow : ""
                                        }`}>
                                            {sortIndicator("requester")}
                                        </span>
                                    </button>
                                </th>

                                <th className={sortField === "dates" ? styles.activeSort : ""}>
                                    <button
                                        type="button"
                                        className={styles.sortButton}
                                        onClick={() => handleSort("dates")}
                                    >
                                        Requested Dates
                                        <span className={`${styles.sortArrow} ${
                                            sortField === "dates" ? styles.activeArrow : ""
                                        }`}>
                                            {sortIndicator("dates")}
                                        </span>
                                    </button>
                                </th>

                                <th className={sortField === "status" ? styles.activeSort : ""}>
                                    <button
                                        type="button"
                                        className={styles.sortButton}
                                        onClick={() => handleSort("status")}
                                    >
                                        Status
                                        <span className={`${styles.sortArrow} ${
                                            sortField === "status" ? styles.activeArrow : ""
                                        }`}>
                                            {sortIndicator("status")}
                                        </span>
                                    </button>
                                </th>

                                <th>Review</th>
                            </tr>
                        </thead>

                        <tbody>

                            {sortedRequests.map((request) => (
                                <tr key={request.id}>

                                    <td>
                                        <strong>
                                            {request.equipmentName}
                                        </strong>

                                        <p>
                                            {request.purpose}
                                        </p>
                                    </td>

                                    <td>
                                        {request.requestedBy}

                                        <p>
                                            {request.department}
                                        </p>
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
                                    </td>

                                    <td>
                                        {request.status === "Pending" ? (
                                            <RequestReview
                                                requestId={request.id}
                                            />
                                        ) : request.status === "Denied" ? (
                                            <p>
                                                {request.denialReason}
                                            </p>
                                        ) : (
                                            <p>No review required.</p>
                                        )}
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