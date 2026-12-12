import type { Metadata } from "next";
import NavBar from "./NavBar";
import styles from "./layout.module.css";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
    title: "Campus AV & Equipment Loans",
    description: "Campus equipment loan management system",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                <header className={styles.header}>
                    <p>CAMPUS EQUIPMENT SERVICES</p>
                    <h1>Campus AV & Equipment Loans</h1>
                    <p>Equipment borrowing made simple.</p>
                </header>

                <AuthProvider>
                    <NavBar />
                </AuthProvider>
                <main className={styles.main}>
                    {children}
                </main>

                <footer className={styles.footer}>
                    <p>
                        &copy; 2026 Campus AV & Equipment Loans
                    </p>
                </footer>
            </body>
        </html>
    );
}