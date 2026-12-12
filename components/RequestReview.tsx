'use client';

import { useState } from "react";
import {
    approveRequest,
    denyRequest
} from "@/app/coordinator/actions";

import styles from "@/app/coordinator/page.module.css";

interface RequestReviewProps {
    requestId: number;
}

export default function RequestReview({
    requestId
}: RequestReviewProps) {

    const [showDenial, setShowDenial] = useState(false);
    const [reason, setReason] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [processing, setProcessing] = useState(false);

    // Handles approval of the selected request
    async function handleApprove() {

        if (processing) {
            return;
        }

        setErrors([]);
        setProcessing(true);

        try {
            const result = await approveRequest(requestId);

            if (!result.success) {
                setErrors(result.errors);
            }

        } catch {
            setErrors(["Unable to approve the request."]);

        } finally {
            setProcessing(false);
        }
    }

    // Handles denial of the selected request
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
            const result = await denyRequest(
                requestId,
                reason
            );

            if (!result.success) {
                setErrors(result.errors);
            } else {
                setReason("");
                setShowDenial(false);
            }

        } catch {
            setErrors(["Unable to deny the request."]);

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

                    <label htmlFor={`reason-${requestId}`}>
                        Reason for denial
                    </label>

                    <textarea
                        id={`reason-${requestId}`}
                        value={reason}
                        onChange={(e) =>
                            setReason(e.target.value)}
                        placeholder="Explain why this request is being denied"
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
                <p role="status">Processing request...</p>
            )}

        </div>
    );
}