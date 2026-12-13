'use server';

import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { validateAmendment } from "@/lib/validation";
import type {
    AmendmentInput,
    ReviewResult,
    LoanRequest
} from "@/types/loan";

// Handles date changes and extension requests
export async function submitAmendment(
    amendment: AmendmentInput
): Promise<ReviewResult> {

    // Validate the information received from the client
    if (!amendment ||
        typeof amendment.trackingNumber !== "string" ||
        typeof amendment.requestedFrom !== "string" ||
        typeof amendment.requestedUntil !== "string" ||
        typeof amendment.reason !== "string") {

        return {
            success: false,
            errors: ["Invalid amendment information."]
        };
    }

    const db = await getDB();

    try {

        // Find the original loan request
        const request: LoanRequest | undefined =
            await db.get(`
                SELECT *
                FROM LoanRequests
                WHERE trackingNumber = ?
            `, [amendment.trackingNumber]);

        if (!request) {
            return {
                success: false,
                errors: ["Request not found."]
            };
        }

        // Validate the proposed dates
        const errors = validateAmendment(
            amendment,
            request
        );

        if (errors.length > 0) {
            return {
                success: false,
                errors: errors
            };
        }

        // Check for an amendment already awaiting review
        const existing = await db.get(`
            SELECT id
            FROM RequestAmendments
            WHERE request_id = ?
                AND status = 'Pending'
        `, [request.id]);

        if (existing) {
            return {
                success: false,
                errors: [
                    "A date change is already awaiting review"
                ]
            };
        }

        // Pending requests can be modified directly
        if (request.status === "Pending") {

            const result = await db.run(`
                UPDATE LoanRequests
                SET neededFrom = ?,
                    neededUntil = ?
                WHERE id = ?
                    AND status = 'Pending'
                    AND neededFrom = ?
                    AND neededUntil = ?
            `, [
                amendment.requestedFrom,
                amendment.requestedUntil,
                request.id,
                request.neededFrom,
                request.neededUntil
            ]);

            if (result.changes === 0) {
                return {
                    success: false,
                    errors: [
                        "The request has changed. Please refresh and try again."
                    ]
                };
            }

        } else {

            // Approved and picked-up loans require review
            const result = await db.run(`
                INSERT OR IGNORE INTO RequestAmendments (
                    request_id,
                    requestedFrom,
                    requestedUntil,
                    reason
                )
                SELECT id, ?, ?, ?
                FROM LoanRequests
                WHERE id = ?
                    AND status = ?
                    AND neededFrom = ?
                    AND neededUntil = ?
                    AND NOT EXISTS (
                    SELECT 1
                    FROM RequestAmendments
                    WHERE request_id = LoanRequests.id
                        AND status = 'Pending'
                )
            `, [
                amendment.requestedFrom,
                amendment.requestedUntil,
                amendment.reason.trim(),
                request.id,
                request.status,
                request.neededFrom,
                request.neededUntil
            ]);

            if (result.changes === 0) {
                return {
                    success: false,
                    errors: [
                        "The request has changed or an amendment is already pending."
                    ]
                };
            }
        }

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

        console.error("Error submitting amendment:", error);

        return {
            success: false,
            errors: ["Unable to submit the requested changes."]
        };

    } finally {
        await db.close();
    }
}