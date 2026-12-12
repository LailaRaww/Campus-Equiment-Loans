'use server';

import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { ReviewResult } from "@/types/loan";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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