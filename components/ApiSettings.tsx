'use client';

import { useState } from "react";
import { updateApiSettings } from "@/app/coordinator/actions";
import styles from "@/app/coordinator/page.module.css";

interface ApiSettingsProps {
    apiEnabled: boolean;
}

export default function ApiSettings({
    apiEnabled
}: ApiSettingsProps) {

    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    // Enable or disable both API endpoints
    async function handleToggle() {

        setProcessing(true);
        setErrors([]);

        try {
            const result = await updateApiSettings(!apiEnabled);

            if (!result.success) {
                setErrors(result.errors);
            }

        } catch {
            setErrors(["Unable to update API settings."]);

        } finally {
            setProcessing(false);
        }
    }

    return (
        <section className={styles.apiSettings}>

            <h3>REST API Settings</h3>

            <p>
                Enable or disable public access to the
                equipment API endpoints.
            </p>

            <p>
                <strong>API Status:</strong>{" "}

                <span className={
                    apiEnabled
                        ? styles.apiEnabled
                        : styles.apiDisabled
                }>
                    {apiEnabled ? "Enabled" : "Disabled"}
                </span>
            </p>

            <button
                type="button"
                className={
                    apiEnabled
                        ? styles.denyButton
                        : styles.approveButton
                }
                onClick={handleToggle}
                disabled={processing}
            >
                {processing
                    ? "Updating..."
                    : apiEnabled
                        ? "Disable API"
                        : "Enable API"}
            </button>

            {errors.length > 0 && (
                <div role="alert">
                    {errors.map((error, index) => (
                        <p key={index}>{error}</p>
                    ))}
                </div>
            )}

        </section>
    );
}