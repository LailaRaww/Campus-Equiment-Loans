import type { LoanRequestInput } from "@/types/loan";
import type { AmendmentInput, LoanRequest } from "@/types/loan";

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

// Validate requested date changes and extensions
export function validateAmendment(
    amendment: AmendmentInput,
    request: LoanRequest
): string[] {

    const errors: string[] = [];

    const today = new Date().toLocaleDateString(
        "en-CA",
        { timeZone: "America/Toronto" }
    );

    // Only active requests can be modified
    if (request.status !== "Pending" &&
        request.status !== "Approved" &&
        request.status !== "Picked Up") {

        errors.push("This request can no longer be modified.");
    }

    // Validate the requested dates
    if (!validDate(amendment.requestedFrom)) {
        errors.push("Please select a valid start date.");
    }

    if (!validDate(amendment.requestedUntil)) {
        errors.push("Please select a valid return date.");
    }

    if (amendment.requestedUntil < amendment.requestedFrom) {
        errors.push("The return date cannot be before the start date.");
    }

    if (amendment.requestedUntil < today) {
        errors.push("The return date cannot be in the past.");
    }

    // Validate changes before equipment pickup
    if (request.status !== "Picked Up") {

        if (amendment.requestedFrom < today) {
            errors.push("The start date cannot be in the past.");
        }
    }

    // Picked-up equipment can only receive an extension
    if (request.status === "Picked Up") {

        if (amendment.requestedFrom !== request.neededFrom) {
            errors.push("The start date cannot be changed after pickup.");
        }

        if (amendment.requestedUntil <= request.neededUntil) {
            errors.push("The extension must be after the original return date.");
        }
    }

    // Ensure the requester actually changed a date
    if (amendment.requestedFrom === request.neededFrom &&
        amendment.requestedUntil === request.neededUntil) {

        errors.push("Please select a different date.");
    }

    // Validate the reason for the change
    if (amendment.reason.trim().length < 10) {
        errors.push("Please provide a reason of at least 10 characters.");
    }

    return errors;
}