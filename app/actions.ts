'use server';

import { getDB } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { validateRequest } from "@/lib/validation";
import type { LoanRequestInput } from "@/types/loan";

// Submits a new equipment loan request
export async function submitRequest(
    request: LoanRequestInput
) {

    // Validate the information on the server
    const errors = validateRequest(request);

    if (errors.length > 0) {
        return {
            success: false,
            errors: errors
        };
    }

    const db = await getDB();

    try {

        // Confirm that the selected equipment exists
        const equipment = await db.get(
            "SELECT id FROM Equipment WHERE id = ?",
            [request.equipment_id]
        );

        if (!equipment) {
            return {
                success: false,
                errors: ["The selected equipment does not exist."]
            };
        }

        // Generate a unique tracking number
        const trackingNumber = randomUUID();

        // Insert the request into the database
        await db.run(`
            INSERT INTO LoanRequests (
                equipment_id,
                requestedBy,
                department,
                purpose,
                neededFrom,
                neededUntil,
                status,
                trackingNumber
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            request.equipment_id,
            request.requestedBy.trim(),
            request.department.trim(),
            request.purpose.trim(),
            request.neededFrom,
            request.neededUntil,
            "Pending",
            trackingNumber
        ]);

        revalidatePath("/equipment");
        revalidatePath("/coordinator");
        revalidatePath(`/status/${trackingNumber}`);

        return {
            success: true,
            trackingNumber: trackingNumber,
            errors: []
        };

    } catch (err) {

        console.error("Error submitting request:", err);

        return {
            success: false,
            errors: [
                "Unable to submit your request. Please try again."
            ]
        };

    } finally {
        await db.close();
    }
}