'use client';

import { useState } from "react";
import { submitAmendment } from "@/app/status/actions";
import type { LoanStatus } from "@/types/loan";
import styles from "@/app/status/page.module.css";

interface RequestAmendmentProps {
    trackingNumber: string;
    neededFrom: string;
    neededUntil: string;
    status: LoanStatus;
}

export default function RequestAmendment({
    trackingNumber,
    neededFrom,
    neededUntil,
    status
}: RequestAmendmentProps) {

    const [showForm, setShowForm] = useState(false);
    const [requestedFrom, setRequestedFrom] =
        useState(neededFrom);
    const [requestedUntil, setRequestedUntil] =
        useState(neededUntil);
    const [reason, setReason] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isExtension = status === "Picked Up";

    const today = new Date().toLocaleDateString(
        "en-CA",
        { timeZone: "America/Toronto" }
    );

    // Submit the requested date changes
    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setErrors([]);
        setMessage("");
        setSubmitting(true);

        try {

            const result = await submitAmendment({
                trackingNumber,
                requestedFrom,
                requestedUntil,
                reason
            });

            if (result.success) {

                if (status === "Pending") {
                    setMessage(
                        "Your requested dates have been updated."
                    );
                } else {
                    setMessage(
                        "Your requested changes have been submitted for review."
                    );
                }

                setShowForm(false);
                setReason("");

            } else {
                setErrors(result.errors);
            }

        } catch (error) {

            setErrors([
                "Unable to submit your changes. Please try again."
            ]);

        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className={styles.amendmentSection}>

            <h3>
                {isExtension
                    ? "Need More Time?"
                    : "Need to Change Your Dates?"}
            </h3>

            <p>
                {status === "Pending"
                    ? "You can update your requested dates before your request is reviewed."
                    : "Requested changes must be approved by the Equipment Coordinator."}
            </p>

            {message && (
                <p className={styles.successMessage}>
                    {message}
                </p>
            )}

            {!showForm && (
                <button
                    className={styles.button}
                    onClick={() => {
                        setRequestedFrom(neededFrom);
                        setRequestedUntil(neededUntil);
                        setErrors([]);
                        setMessage("");
                        setShowForm(true);
                    }}
                >
                    {isExtension
                        ? "Request Extension"
                        : "Change Requested Dates"}
                </button>
            )}

            {showForm && (
                <form
                    className={styles.amendmentForm}
                    onSubmit={handleSubmit}
                >

                    {errors.length > 0 && (
                        <div className={styles.error}>
                            {errors.map((error, index) => (
                                <p key={index}>{error}</p>
                            ))}
                        </div>
                    )}

                    <label htmlFor="requestedFrom">
                        Requested Start Date
                    </label>

                    <input
                        id="requestedFrom"
                        type="date"
                        value={requestedFrom}
                        min={isExtension ? undefined : today}
                        disabled={isExtension}
                        onChange={(event) =>
                            setRequestedFrom(event.target.value)
                        }
                        required
                    />

                    <label htmlFor="requestedUntil">
                        Requested Return Date
                    </label>

                    <input
                        id="requestedUntil"
                        type="date"
                        value={requestedUntil}
                        min={requestedFrom > today
                            ? requestedFrom
                            : today}
                        onChange={(event) =>
                            setRequestedUntil(event.target.value)
                        }
                        required
                    />

                    <label htmlFor="amendmentReason">
                        Reason for Change
                    </label>

                    <textarea
                        id="amendmentReason"
                        value={reason}
                        onChange={(event) =>
                            setReason(event.target.value)
                        }
                        minLength={10}
                        rows={4}
                        required
                    />

                    <div className={styles.amendmentButtons}>

                        <button
                            type="submit"
                            className={styles.button}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Changes"}
                        </button>

                        <button
                            type="button"
                            className={styles.cancelButton}
                            disabled={submitting}
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>

                    </div>

                </form>
            )}

        </div>
    );
}