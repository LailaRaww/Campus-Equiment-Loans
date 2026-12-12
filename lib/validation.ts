import type { LoanRequestInput } from "@/types/loan";

// Checks that a date is valid and uses YYYY-MM-DD
function validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value);

    return !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

// Validates the information entered by the requester
export function validateRequest(
    request: LoanRequestInput
): string[] {

    const errors: string[] = [];

    const today = new Date().toLocaleDateString(
        "en-CA",
        { timeZone: "America/Toronto" }
    );

    if (!Number.isInteger(request.equipment_id) ||
        request.equipment_id <= 0) {
        errors.push("Please select a piece of equipment.");
    }

    if (request.requestedBy.trim().length < 2) {
        errors.push("Please enter your full name.");
    }

    if (request.department.trim().length < 2) {
        errors.push("Please enter your department.");
    }

    if (request.purpose.trim().length < 10) {
        errors.push(
            "Please enter a purpose of at least 10 characters."
        );
    }

    if (!validDate(request.neededFrom)) {
        errors.push("Please select a valid start date.");
    }

    if (!validDate(request.neededUntil)) {
        errors.push("Please select a valid end date.");
    }

    if (validDate(request.neededFrom) &&
        request.neededFrom < today) {
        errors.push("The start date cannot be in the past.");
    }

    if (validDate(request.neededFrom) &&
        validDate(request.neededUntil) &&
        request.neededUntil < request.neededFrom) {
        errors.push(
            "The end date cannot be before the start date."
        );
    }

    return errors;
}