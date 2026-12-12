'use client';

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/status/page.module.css";

export default function TrackingForm() {

    const router = useRouter();

    const [trackingNumber, setTrackingNumber] = useState("");
    const [error, setError] = useState("");

    // Handles the tracking number lookup
    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        const number = trackingNumber.trim();

        if (number === "") {
            setError("Please enter your tracking number.");
            return;
        }

        setError("");

        router.push(`/status/${encodeURIComponent(number)}`);
    }

    return (
        <form
            onSubmit={handleSubmit}
            className={styles.form}
        >
            <label htmlFor="trackingNumber">
                Tracking Number
            </label>

            <input
                id="trackingNumber"
                type="text"
                value={trackingNumber}
                onChange={(e) =>
                    setTrackingNumber(e.target.value)}
                placeholder="Enter your tracking number"
            />

            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}

            <button type="submit">
                Track Request
            </button>
        </form>
    );
}