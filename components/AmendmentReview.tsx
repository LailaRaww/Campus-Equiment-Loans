'use client';

import { useState } from "react";
import {
    approveAmendment,
    denyAmendment
} from "@/app/coordinator/actions";

import styles from "@/app/coordinator/page.module.css";

interface AmendmentReviewProps {
    amendmentId: number;
}

export default function AmendmentReview({
    amendmentId
}: AmendmentReviewProps) {

    const [showDenial, setShowDenial] = useState(false);
    const [reason, setReason] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [processing, setProcessing] = useState(false);

    // Handles approval of the requested date changes
    async function handleApprove() {

        if (processing) {
            return;
        }

        setErrors([]);
        setProcessing(true);

        try {
            const result = await approveAmendment(amendmentId);

            if (!result.success) {
                setErrors(result.errors);
            }

        } catch {
            setErrors(["Unable to approve the date change."]);

        } finally {
            setProcessing(false);
        }
    }

    // Handles denial of the requested date changes
    async function handleDeny() {

        if (processing) {
            return;
        }

        setErrors([]);

        if (reason.trim() === "") {
            setErrors(["Please provide a reason for denial."]);
            return;
        }

        setProcessing(true);

        try {
            const result = await denyAmendment(
                amendmentId,
                reason
            );

            if (!result.success) {
                setErrors(result.errors);
            } else {
                setReason("");
                setShowDenial(false);
            }

        } catch {
            setErrors(["Unable to deny the date change."]);

        } finally {
            setProcessing(false);
        }
    }

    return (
        <div className={styles.review}>

            {errors.length > 0 && (
                <div className={styles.errors} role="alert">
                    {errors.map((error, index) => (
                        <p key={index}>{error}</p>
                    ))}
                </div>
            )}

            {!showDenial && (
                <div className={styles.actions}>

                    <button
                        type="button"
                        className={styles.approveButton}
                        onClick={handleApprove}
                        disabled={processing}
                    >
                        Approve
                    </button>

                    <button
                        type="button"
                        className={styles.denyButton}
                        onClick={() => {
                            setErrors([]);
                            setShowDenial(true);
                        }}
                        disabled={processing}
                    >
                        Deny
                    </button>

                </div>
            )}

            {showDenial && (
                <div className={styles.denialForm}>

                    <label htmlFor={`amendment-reason-${amendmentId}`}>
                        Reason for denial
                    </label>

                    <textarea
                        id={`amendment-reason-${amendmentId}`}
                        value={reason}
                        onChange={(e) =>
                            setReason(e.target.value)}
                        placeholder="Explain why the date change is being denied"
                        rows={3}
                    />

                    <div className={styles.actions}>

                        <button
                            type="button"
                            className={styles.denyButton}
                            onClick={handleDeny}
                            disabled={processing}
                        >
                            Confirm Denial
                        </button>

                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={() => {
                                setShowDenial(false);
                                setReason("");
                                setErrors([]);
                            }}
                            disabled={processing}
                        >
                            Cancel
                        </button>

                    </div>
                </div>
            )}

            {processing && (
                <p role="status">Processing date change...</p>
            )}

        </div>
    );
}