'use client';

// Navigation bar for the equipment loans application

import Link from 'next/link';
import { useSession, signOut } from "next-auth/react";
import styles from './NavBar.module.css';

export default function NavBar() {

    const { data: session, status } = useSession();
    
    return (
        <nav className={styles.navbar}>
            
            <Link href="/">Home</Link>
            <Link href="/equipment">Equipment</Link>
            <Link href="/request">Request Equipment</Link>
            <Link href="/status">Track Requests</Link>

            {/* Display the appropriate staff dashboard */}
            {session?.user.role === "Coordinator" && (
                <Link href="/coordinator">
                    Coordinator Dashboard
                </Link>
            )}

            {session?.user.role === "Depot" && (
                <Link href="/depot">
                    Depot Dashboard
                </Link>
            )}

            {/* Display login or logout based on the session */}
            {status === "unauthenticated" && (
                <Link href="/login">Staff Login</Link>
            )}

            {session && (
                <button
                    className={styles.logoutButton}
                    onClick={() => signOut({ callbackUrl: "/" })}
                >
                    Logout
                </button>
            )}

        </nav>
    );
}