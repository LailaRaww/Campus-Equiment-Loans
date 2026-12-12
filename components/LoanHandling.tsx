'use client';

import { useState } from "react";
import type { LoanRequestDetails } from "@/types/loan";

import {
    recordPickup,
    recordReturn
} from "@/app/depot/actions";

import styles from "@/app/depot/page.module.css";
import { getTodayDate } from "@/lib/formatDate";

interface LoanHandlingProps {
    request: LoanRequestDetails;
}

export default function LoanHandling({
    request
}: LoanHandlingProps) {

    const [showReturn, setShowReturn] = useState(false);
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [processing, setProcessing] = useState(false);

    // Determine whether the equipment is eligible for pickup
    const today = getTodayDate();

    const earlyPickup = today < request.neededFrom;
    const expiredPickup = today > request.neededUntil;

    // Handles equipment pickup
    async function handlePickup() {

        setErrors([]);
        setProcessing(true);

        try {
            const result = await recordPickup(request.id);

            if (!result.success) {
                setErrors(result.errors);
            }

        } catch {
            setErrors(["Unable to record pickup."]);

        } finally {
            setProcessing(false);
        }
    }

    // Handles equipment return
    async function handleReturn() {

        setErrors([]);
        setProcessing(true);

        try {
            const result = await recordReturn(
                request.id,
                notes
            );

            if (!result.success) {
                setErrors(result.errors);
            } else {
                setShowReturn(false);
                setNotes("");
            }

        } catch {
            setErrors(["Unable to record return."]);

        } finally {
            setProcessing(false);
        }
    }

    return (
        <div className={styles.handling}>

            {errors.length > 0 && (
                <div className={styles.error}>
                    {errors.map((error, index) => (
                        <p key={index}>{error}</p>
                    ))}
                </div>
            )}

            {request.status === "Approved" && (
                <div>
                    {earlyPickup && (
                        <p className={styles.pickupNotice}>
                            Pickup available from {request.neededFrom}.
                        </p>
                    )}

                    {expiredPickup && (
                        <p className={styles.pickupNotice}>
                            The approved loan period has ended.
                        </p>
                    )}

                    <button
                        className={styles.pickupButton}
                        onClick={handlePickup}
                        disabled={processing || earlyPickup || expiredPickup}
                    >
                        {processing
                            ? "Processing..."
                            : "Record Pickup"}
                    </button>
                </div>
            )}

            {request.status === "Picked Up" &&
                !showReturn && (
                    <button
                        className={styles.returnButton}
                        onClick={() => setShowReturn(true)}
                    >
                        Record Return
                    </button>
                )}

            {request.status === "Picked Up" &&
                showReturn && (
                    <div className={styles.returnForm}>

                        <label htmlFor={`notes-${request.id}`}>
                            Return Notes (Optional)
                        </label>

                        <textarea
                            id={`notes-${request.id}`}
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.target.value)
                            }
                            placeholder="Equipment condition or additional notes"
                            disabled={processing}
                        />

                        <button
                            className={styles.returnButton}
                            onClick={handleReturn}
                            disabled={processing}
                        >
                            {processing
                                ? "Processing..."
                                : "Confirm Return"}
                        </button>

                        <button
                            className={styles.cancelButton}
                            onClick={() => {
                                setShowReturn(false);
                                setNotes("");
                                setErrors([]);
                            }}
                            disabled={processing}
                        >
                            Cancel
                        </button>

                    </div>
                )}

            {request.status === "Returned" && (
                <span className={styles.completed}>
                    Loan completed.
                </span>
            )}

        </div>
    );
}