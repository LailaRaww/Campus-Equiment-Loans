// Navigation bar for the equipment loans application

import Link from 'next/link';
import styles from './NavBar.module.css';

export default function NavBar() {
    return (
        <nav className={styles.navbar}>
            <Link href="/">Home</Link>
            <Link href="/equipment">Equipment</Link>
            <Link href="/requests">Requests Equipment</Link>
            <Link href="/status">Track Requests</Link>
            <Link href="/login">Staff Login</Link>
        </nav>
    );
}