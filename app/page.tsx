import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div>
      
      <section className={styles.welcome}>
        
        <h2>Welcome to the Equipment Loans App</h2>
        
        <p> 
            Browse available campus equipment, submit
            a loan request and track the status of
            your request online..
        </p>

        <Link href="/equipment" className={styles.button}>
          Browse Equipment
        </Link>

        <Link href="/status" className={styles.secondaryButton}>
          Track Request Status
        </Link>

      </section>

      <h2>How It Works</h2>

      <section className={styles.steps}>
        
        <div className={styles.card}>
          <h3>Step 1. Browse Equipment</h3>
          <p>Find the equipment you need for your class, meeting or event.</p>
        </div>
        
        <div className={styles.card}>
          <h3>Step 2. Submit a Request</h3>
          <p> Provide your information, the equipment needed and your requested dates.</p>
        </div>
        
        <div className={styles.card}>
          <h3>Step 3. Track Your Request</h3>
          <p>Use your tracking number to check whether your request has been approved.</p>
        </div>

      </section>

    </div>
   

  );
}
