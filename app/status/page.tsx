// Public request tracking page

import TrackingForm from "@/components/TrackingForm";
import styles from "./page.module.css";

export default function StatusPage() {

    return (
        <div className={styles.container}>
            <h2>Track Your Request</h2>

            <p>
                Enter the tracking number you received
                when submitting your equipment loan request
                to view its current status.
            </p>

            <TrackingForm />

            <p className={styles.help}>
                Your tracking number was provided after
                your request was successfully submitted.
            </p>
        </div>
    );
}