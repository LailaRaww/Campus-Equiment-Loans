'use client';

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

export default function LoginPage() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const result = await signIn("credentials", {
                email,
                password,
                redirect: false
            });

            if (!result || result.error) {

                setError("Invalid email or password.");

            } else {

                router.push("/staff");
                router.refresh();
            }

        } catch {

            setError("Unable to log in. Please try again.");

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className={styles.container}>

            <h2>Staff Login</h2>

            <div className={styles.loginCard}>

                <p>
                    Sign in to access your equipment loan
                    management dashboard.
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="email">Email Address</label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="password">Password</label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className={styles.error}>{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Login"}
                    </button>

                </form>

                <p className={styles.notice}>
                    This area is restricted to authorized campus staff.
                </p>

            </div>

        </div>
    );
}