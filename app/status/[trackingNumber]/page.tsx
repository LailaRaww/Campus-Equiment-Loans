// Displays the status of an individual equipment loan

import Link from "next/link";
import { getDB } from "@/lib/db";
import type { 
    LoanRequest,
    RequestAmendment as Amendment
 } from "@/types/loan";

import StatusBadge from "@/components/StatusBadge";
import styles from "../page.module.css";
import { formatDateTime } from "@/lib/formatDate";
import RequestAmendment from "@/components/RequestAmendment";

interface StatusPageProps {
    params: Promise<{
        trackingNumber: string;
    }>;
}

interface RequestDetails extends LoanRequest {
    equipmentName: string;
}

// Allow new tracking numbers after the application is built
export const dynamicParams = true;

// Regenerate the page when its cached data expires
export const revalidate = 60;

// Statically generate pages for the 10 most recent requests
export async function generateStaticParams() {

    const db = await getDB();

    try {
        const requests = await db.all(`
            SELECT trackingNumber
            FROM LoanRequests
            ORDER BY id DESC
            LIMIT 10
        `);

        return requests.map((request) => ({
            trackingNumber: request.trackingNumber
        }));

    } finally {
        await db.close();
    }
}

export default async function RequestStatusPage({
    params
}: StatusPageProps) {

    const { trackingNumber } = await params;

    const db = await getDB();

    let request: RequestDetails | undefined;
    let amendment: Amendment | undefined;

    try {
        request = await db.get(`
            SELECT LoanRequests.*,
                   Equipment.name AS equipmentName
            FROM LoanRequests
            INNER JOIN Equipment
                ON LoanRequests.equipment_id = Equipment.id
            WHERE LoanRequests.trackingNumber = ?
        `, [trackingNumber]);

        // Retrieve the most recent date change request
        if (request) {
            amendment = await db.get(`
                SELECT *
                FROM RequestAmendments
                WHERE request_id = ?
                ORDER BY id DESC
                LIMIT 1
            `, [request.id]);
        }

    } finally {
        await db.close();
    }

    // Display a message if the request does not exist
    if (!request) {
        return (
            <div className={styles.container}>
                <h2>Request Not Found</h2>

                <p className={styles.error}>
                    No request was found with that
                    tracking number.
                </p>

                <p>
                    Please check your tracking number
                    and try again.
                </p>

                <Link
                    href="/status"
                    className={styles.button}
                >
                    Try Again
                </Link>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h2>Request Status</h2>

            <div className={styles.details}>

                <h3>{request.equipmentName}</h3>

                <StatusBadge status={request.status} />

                <p>
                    <strong>Tracking Number:</strong>
                    {" "}{request.trackingNumber}
                </p>

                <p>
                    <strong>Request Date:</strong>
                    {" "}{formatDateTime(request.request_date)}
                </p>

                <p>
                    <strong>Needed From:</strong>
                    {" "}{request.neededFrom}
                </p>

                <p>
                    <strong>Needed Until:</strong>
                    {" "}{request.neededUntil}
                </p>

                {request.status === "Pending" && (
                    <p className={styles.message}>
                        Your request is awaiting review
                        by the Equipment Coordinator.
                    </p>
                )}

                {request.status === "Approved" && (
                    <p className={styles.message}>
                        Your request has been approved.
                        Please collect your equipment from
                        the Equipment Depot on the agreed date.
                    </p>
                )}

                {request.status === "Denied" && (
                    <p className={styles.error}>
                        <strong>Reason for denial:</strong>
                        {" "}{request.denialReason ||
                            "No reason provided."}
                    </p>
                )}

                {request.pickedUpAt && (
                    <p>
                        <strong>Picked Up At:</strong>
                        {" "}{formatDateTime(request.pickedUpAt)}
                    </p>
                )}

                {request.returnedAt && (
                    <p>
                        <strong>Returned At:</strong>
                        {" "}{formatDateTime(request.returnedAt)}
                    </p>
                )}

                {request.status === "Returned" && (
                    <p className={styles.message}>
                        Your equipment has been successfully
                        returned to the Equipment Depot.
                    </p>
                )}

            </div>

            {/* Display date changes for active loan requests */}
            {(request.status === "Pending" ||
                request.status === "Approved" ||
                request.status === "Picked Up") && (

                <>

                    {amendment && (
                        <div className={styles.amendmentSection}>

                            <h3>Date Change Status</h3>

                            <StatusBadge status={amendment.status} />

                            <p>
                                <strong>Requested Start Date:</strong>
                                {" "}{amendment.requestedFrom}
                            </p>

                            <p>
                                <strong>Requested Return Date:</strong>
                                {" "}{amendment.requestedUntil}
                            </p>

                            {amendment.status === "Pending" && (
                                <p className={styles.message}>
                                    Your requested changes are awaiting
                                    review by the Equipment Coordinator.
                                    Your original booking dates remain
                                    in effect until approved.
                                </p>
                            )}

                            {amendment.status === "Approved" && (
                                <p className={styles.successMessage}>
                                    Your requested date changes have been
                                    approved. Your booking dates have
                                    been updated.
                                </p>
                            )}

                            {amendment.status === "Denied" && (
                                <p className={styles.error}>
                                    <strong>Reason for denial:</strong>
                                    {" "}{amendment.denialReason ||
                                        "No reason provided."}
                                </p>
                            )}

                        </div>
                    )}

                    {(!amendment ||
                        amendment.status !== "Pending") && (

                        <RequestAmendment
                            trackingNumber={request.trackingNumber}
                            neededFrom={request.neededFrom}
                            neededUntil={request.neededUntil}
                            status={request.status}
                        />

                    )}

                </>

            )}
            <Link
                href="/status"
                className={styles.button}
            >
                Track Another Request
            </Link>
        </div>
    );
}