'use server';

import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { ReviewResult } from "@/types/loan";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { validateAmendment } from "@/lib/validation";

// Approves a pending request if the equipment is available
export async function approveRequest(
    id: number
): Promise<ReviewResult> {

    // Only Coordinators can approve or deny requests
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Coordinator") {
        return {
            success: false,
            errors: ["You are not authorized to perform this action."]
        };
    }

    if (!Number.isInteger(id) || id <= 0) {
        return {
            success: false,
            errors: ["Invalid request ID."]
        };
    }

    const db = await getDB();

    try {
        const request = await db.get(`
            SELECT *
            FROM LoanRequests
            WHERE id = ?
        `, [id]);

        if (!request) {
            return {
                success: false,
                errors: ["Request not found."]
            };
        }

        if (request.status !== "Pending") {
            return {
                success: false,
                errors: ["Only pending requests can be approved."]
            };
        }

        // Approve only if there are no conflicting bookings
        const result = await db.run(`
            UPDATE LoanRequests
            SET status = 'Approved',
                denialReason = NULL
            WHERE id = ?
                AND status = 'Pending'
                AND neededFrom = ?
                AND neededUntil = ?
                AND NOT EXISTS (
                    SELECT 1
                    FROM LoanRequests AS existing
                    WHERE existing.equipment_id = ?
                        AND existing.id != ?
                        AND existing.status IN (
                            'Approved', 'Picked Up'
                        )
                        AND existing.neededFrom <= ?
                        AND existing.neededUntil >= ?
                )
        `, [
            id,
            request.neededFrom,
            request.neededUntil,
            request.equipment_id,
            id,
            request.neededUntil,
            request.neededFrom
        ]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: [
                    "The equipment is already booked for these dates, or the request is no longer pending."
                ]
            };
        }

        revalidatePath("/coordinator");
        revalidatePath("/equipment");
        revalidatePath("/depot");
        revalidatePath(`/status/${request.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {
        console.error("Error approving request:", error);

        return {
            success: false,
            errors: ["Unable to approve the request."]
        };

    } finally {
        await db.close();
    }
}

// Denies a pending request with a reason
export async function denyRequest(
    id: number,
    reason: string
): Promise<ReviewResult> {

    // Only Coordinators can approve or deny requests
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Coordinator") {
        return {
            success: false,
            errors: ["You are not authorized to perform this action."]
        };
    }

    if (!Number.isInteger(id) || id <= 0) {
        return {
            success: false,
            errors: ["Invalid request ID."]
        };
    }

    if (typeof reason !== "string" ||
        reason.trim().length === 0) {

        return {
            success: false,
            errors: ["Please provide a reason for denial."]
        };
    }

    const db = await getDB();

    try {
        const request = await db.get(`
            SELECT *
            FROM LoanRequests
            WHERE id = ?
        `, [id]);

        if (!request) {
            return {
                success: false,
                errors: ["Request not found."]
            };
        }

        const result = await db.run(`
            UPDATE LoanRequests
            SET status = 'Denied',
                denialReason = ?
            WHERE id = ?
                AND status = 'Pending'
        `, [reason.trim(), id]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: ["Only pending requests can be denied."]
            };
        }

        revalidatePath("/coordinator");
        revalidatePath(`/status/${request.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {
        console.error("Error denying request:", error);

        return {
            success: false,
            errors: ["Unable to deny the request."]
        };

    } finally {
        await db.close();
    }
}

// Approves a requested date change or extension
export async function approveAmendment(
    id: number
): Promise<ReviewResult> {

    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Coordinator") {
        return {
            success: false,
            errors: ["You are not authorized to perform this action."]
        };
    }

    if (!Number.isInteger(id) || id <= 0) {
        return {
            success: false,
            errors: ["Invalid amendment ID."]
        };
    }

    const db = await getDB();
    let transactionStarted = false;

    try {

        // Prevent other writes during the approval process
        await db.exec("BEGIN IMMEDIATE");
        transactionStarted = true;

        const amendment = await db.get(`
            SELECT *
            FROM RequestAmendments
            WHERE id = ?
                AND status = 'Pending'
        `, [id]);

        if (!amendment) {
            return {
                success: false,
                errors: ["No pending amendment was found."]
            };
        }

        // Retrieve the original loan request
        const request = await db.get(`
            SELECT *
            FROM LoanRequests
            WHERE id = ?
        `, [amendment.request_id]);

        if (!request ||
            (request.status !== "Approved" &&
             request.status !== "Picked Up")) {

            return {
                success: false,
                errors: ["This loan can no longer be modified."]
            };
        }

        // Validate the dates again before approving
        const errors = validateAmendment({
            trackingNumber: request.trackingNumber,
            requestedFrom: amendment.requestedFrom,
            requestedUntil: amendment.requestedUntil,
            reason: amendment.reason
        }, request);

        if (errors.length > 0) {
            return {
                success: false,
                errors: errors
            };
        }

        // Check for conflicting equipment bookings
        const conflict = await db.get(`
            SELECT id
            FROM LoanRequests
            WHERE equipment_id = ?
                AND id != ?
                AND status IN ('Approved', 'Picked Up')
                AND neededFrom <= ?
                AND neededUntil >= ?
        `, [
            request.equipment_id,
            request.id,
            amendment.requestedUntil,
            amendment.requestedFrom
        ]);

        if (conflict) {
            return {
                success: false,
                errors: [
                    "The equipment is already booked for the requested dates."
                ]
            };
        }

        // Update the original booking dates
        await db.run(`
            UPDATE LoanRequests
            SET neededFrom = ?,
                neededUntil = ?
            WHERE id = ?
        `, [
            amendment.requestedFrom,
            amendment.requestedUntil,
            request.id
        ]);

        // Mark the amendment as approved
        await db.run(`
            UPDATE RequestAmendments
            SET status = 'Approved',
                reviewedAt = CURRENT_TIMESTAMP,
                denialReason = NULL
            WHERE id = ?
        `, [id]);

        await db.exec("COMMIT");
        transactionStarted = false;

        // Refresh the affected pages
        revalidatePath("/coordinator");
        revalidatePath("/depot");
        revalidatePath("/equipment");
        revalidatePath(`/status/${request.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {

        console.error("Error approving amendment:", error);

        return {
            success: false,
            errors: ["Unable to approve the requested changes."]
        };

    } finally {

        try {
            if (transactionStarted) {
                await db.exec("ROLLBACK");
            }
        } finally {
            await db.close();
        }
    }
}

// Denies a requested date change or extension
export async function denyAmendment(
    id: number,
    reason: string
): Promise<ReviewResult> {

    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Coordinator") {
        return {
            success: false,
            errors: ["You are not authorized to perform this action."]
        };
    }

    if (!Number.isInteger(id) || id <= 0) {
        return {
            success: false,
            errors: ["Invalid amendment ID."]
        };
    }

    if (typeof reason !== "string" ||
        reason.trim().length === 0) {

        return {
            success: false,
            errors: ["Please provide a reason for denial."]
        };
    }

    const db = await getDB();

    try {

        const amendment = await db.get(`
            SELECT RequestAmendments.*,
                   LoanRequests.trackingNumber
            FROM RequestAmendments
            INNER JOIN LoanRequests
                ON RequestAmendments.request_id = LoanRequests.id
            WHERE RequestAmendments.id = ?
        `, [id]);

        if (!amendment) {
            return {
                success: false,
                errors: ["Amendment not found."]
            };
        }

        // Deny the amendment without changing the original loan
        const result = await db.run(`
            UPDATE RequestAmendments
            SET status = 'Denied',
                denialReason = ?,
                reviewedAt = CURRENT_TIMESTAMP
            WHERE id = ?
                AND status = 'Pending'
        `, [reason.trim(), id]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: ["Only pending amendments can be denied."]
            };
        }

        revalidatePath("/coordinator");
        revalidatePath(`/status/${amendment.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {

        console.error("Error denying amendment:", error);

        return {
            success: false,
            errors: ["Unable to deny the requested changes."]
        };

    } finally {
        await db.close();
    }
}

// Allows the Coordinator to enable or disable the API
export async function updateApiSettings(
    enabled: boolean
): Promise<ReviewResult> {

    const session = await getServerSession(authOptions);

    // Only Coordinators can change API settings
    if (!session || session.user.role !== "Coordinator") {
        return {
            success: false,
            errors: ["You are not authorized to perform this action."]
        };
    }

    if (typeof enabled !== "boolean") {
        return {
            success: false,
            errors: ["Invalid API setting."]
        };
    }

    const db = await getDB();

    try {
        const result = await db.run(`
            UPDATE Settings
            SET apiEnabled = ?
            WHERE id = 1
        `, [enabled ? 1 : 0]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: ["API settings were not found."]
            };
        }

        revalidatePath("/coordinator");

        return {
            success: true,
            errors: []
        };

    } catch (error) {

        console.error("Error updating API settings:", error);

        return {
            success: false,
            errors: ["Unable to update API settings."]
        };

    } finally {
        await db.close();
    }
}