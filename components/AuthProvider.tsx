'use client';

import { SessionProvider } from "next-auth/react";

// Makes the staff session available to client components
export default function AuthProvider({
    children
}: {
    children: React.ReactNode;
}) {
    return (
        <SessionProvider>
            {children}
        </SessionProvider>
    );
}