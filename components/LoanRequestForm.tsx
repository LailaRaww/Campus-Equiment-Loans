'use client';

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import type {
    Equipment,
    LoanRequestInput
} from "@/types/loan";

import { submitRequest } from "@/app/actions";
import { validateRequest } from "@/lib/validation";
import styles from "./LoanRequestForm.module.css";

interface LoanRequestFormProps {
    equipment: Equipment[];
    selectedEquipment: number;
}

export default function LoanRequestForm({
    equipment,
    selectedEquipment
}: LoanRequestFormProps) {

    const [equipmentId, setEquipmentId] =
        useState(selectedEquipment);

    const [requestedBy, setRequestedBy] = useState("");
    const [department, setDepartment] = useState("");
    const [purpose, setPurpose] = useState("");
    const [neededFrom, setNeededFrom] = useState("");
    const [neededUntil, setNeededUntil] = useState("");

    const [errors, setErrors] = useState<string[]>([]);
    const [trackingNumber, setTrackingNumber] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Handles submission of the loan request
    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (submitting) {
            return;
        }

        setErrors([]);
        setTrackingNumber("");

        const request: LoanRequestInput = {
            equipment_id: equipmentId,
            requestedBy: requestedBy,
            department: department,
            purpose: purpose,
            neededFrom: neededFrom,
            neededUntil: neededUntil
        };

        // Validate the request before submitting
        const validationErrors = validateRequest(request);

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSubmitting(true);

        try {

            const result = await submitRequest(request);

            if (result.success && result.trackingNumber) {

                setTrackingNumber(result.trackingNumber);

                // Clear the form after successful submission
                setRequestedBy("");
                setDepartment("");
                setPurpose("");
                setNeededFrom("");
                setNeededUntil("");
                setEquipmentId(0);

            } else {
                setErrors(result.errors);
            }

        } catch {
            setErrors(["Unable to submit your request."]);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className={styles.container}>

            {errors.length > 0 && (
                <div className={styles.errors} role="alert">
                    <h3>Please correct the following:</h3>

                    <ul>
                        {errors.map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}

            {trackingNumber && (
                <div className={styles.success} role="status">
                    <h3>Request submitted successfully!</h3>

                    <p>
                        Your request is pending review
                        by the Equipment Coordinator.
                    </p>

                    <p>Your tracking number:</p>

                    <strong>{trackingNumber}</strong>

                    <p>
                        Please save this number to track
                        the status of your request.
                    </p>

                    <Link href={`/status/${trackingNumber}`}
                        className={styles.trackButton}
                    >
                        Track Your Request
                    </Link>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className={styles.form}
                noValidate
            >

                <label htmlFor="requestedBy">
                    Full Name
                </label>

                <input
                    id="requestedBy"
                    type="text"
                    value={requestedBy}
                    onChange={(e) =>
                        setRequestedBy(e.target.value)}
                    placeholder="Enter your full name"
                />

                <label htmlFor="department">
                    Department
                </label>

                <input
                    id="department"
                    type="text"
                    value={department}
                    onChange={(e) =>
                        setDepartment(e.target.value)}
                    placeholder="Enter your department"
                />

                <label htmlFor="equipment">
                    Equipment
                </label>

                <select
                    id="equipment"
                    value={equipmentId}
                    onChange={(e) =>
                        setEquipmentId(Number(e.target.value))}
                >
                    <option value={0}>
                        Select equipment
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

                <label htmlFor="purpose">
                    Purpose / Event
                </label>

                <textarea
                    id="purpose"
                    value={purpose}
                    onChange={(e) =>
                        setPurpose(e.target.value)}
                    placeholder="Describe why the equipment is needed"
                    rows={4}
                />

                <div className={styles.dates}>

                    <div>
                        <label htmlFor="neededFrom">
                            Needed From
                        </label>

                        <input
                            id="neededFrom"
                            type="date"
                            value={neededFrom}
                            onChange={(e) =>
                                setNeededFrom(e.target.value)}
                        />
                    </div>

                    <div>
                        <label htmlFor="neededUntil">
                            Needed Until
                        </label>

                        <input
                            id="neededUntil"
                            type="date"
                            value={neededUntil}
                            onChange={(e) =>
                                setNeededUntil(e.target.value)}
                        />
                    </div>

                </div>

                <button
                    type="submit"
                    disabled={submitting}
                >
                    {submitting
                        ? "Submitting..."
                        : "Submit Request"}
                </button>

            </form>
        </div>
    );
}