'use server';

import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { ReviewResult } from "@/types/loan";
import { getTodayDate } from "@/lib/formatDate";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Records the pickup of approved equipment
export async function recordPickup(
    id: number
): Promise<ReviewResult> {

    // Only Depot Staff can manage equipment pickups and returns
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Depot") {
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

        // Validate the scheduled pickup dates
        const today = getTodayDate();

        if (request.status !== "Approved") {
            return {
                success: false,
                errors: ["Only approved requests can be picked up."]
            };
        }

        if (today < request.neededFrom) {
            return {
                success: false,
                errors: [
                    `Equipment cannot be picked up before ${request.neededFrom}.`
                ]
            };
        }

        if (today > request.neededUntil) {
            return {
                success: false,
                errors: [
                    "The approved loan period has already ended."
                ]
            };
        }

        // Only approved requests within the loan period can be picked up
        const result = await db.run(`
            UPDATE LoanRequests
            SET status = 'Picked Up',
                pickedUpAt = CURRENT_TIMESTAMP
            WHERE id = ?
                AND status = 'Approved'
                AND neededFrom <= ?
                AND neededUntil >= ?
                AND NOT EXISTS (
                    SELECT 1
                    FROM LoanRequests AS existing
                    WHERE existing.equipment_id = ?
                        AND existing.status = 'Picked Up'
                        AND existing.id != ?
                )
        `, [id, today, today, request.equipment_id, id]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: [
                    "The request is no longer eligible for pickup or the equipment has not been returned."
                ]
            };
        }

        revalidatePath("/depot");
        revalidatePath("/coordinator");
        revalidatePath("/equipment");
        revalidatePath(`/status/${request.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {
        console.error("Error recording pickup:", error);

        return {
            success: false,
            errors: ["Unable to record equipment pickup."]
        };

    } finally {
        await db.close();
    }
}

// Records the return of borrowed equipment
export async function recordReturn(
    id: number,
    notes: string
): Promise<ReviewResult> {

    // Only Depot Staff can manage equipment pickups and returns
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "Depot") {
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

    if (typeof notes !== "string") {
        return {
            success: false,
            errors: ["Invalid return notes."]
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

        // Only equipment that was picked up can be returned
        const result = await db.run(`
            UPDATE LoanRequests
            SET status = 'Returned',
                returnedAt = CURRENT_TIMESTAMP,
                notes = ?
            WHERE id = ?
                AND status = 'Picked Up'
        `, [notes.trim() || null, id]);

        if (result.changes === 0) {
            return {
                success: false,
                errors: [
                    "Only equipment that has been picked up can be returned."
                ]
            };
        }

        revalidatePath("/depot");
        revalidatePath("/coordinator");
        revalidatePath("/equipment");
        revalidatePath(`/status/${request.trackingNumber}`);

        return {
            success: true,
            errors: []
        };

    } catch (error) {
        console.error("Error recording return:", error);

        return {
            success: false,
            errors: ["Unable to record equipment return."]
        };

    } finally {
        await db.close();
    }
}