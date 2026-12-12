// Authentication configuration for staff accounts

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDB } from "@/lib/db";

export const authOptions: NextAuthOptions = {

    providers: [
        CredentialsProvider({

            name: "Credentials",

            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },

            async authorize(credentials) {

                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const db = await getDB();

                try {

                    // Find the staff account by email
                    const user = await db.get(
                        "SELECT * FROM Users WHERE email = ?",
                        [credentials.email]
                    );

                    if (!user) {
                        return null;
                    }

                    // Compare the entered password with the stored hash
                    const valid = await bcrypt.compare(
                        credentials.password,
                        user.password
                    );

                    if (!valid) {
                        return null;
                    }

                    return {
                        id: String(user.id),
                        email: user.email,
                        role: user.role
                    };

                } finally {
                    await db.close();
                }
            }
        })
    ],

    session: {
        strategy: "jwt"
    },

    callbacks: {

        // Store the staff ID and role in the token
        async jwt({ token, user }) {

            if (user) {
                token.id = user.id;
                token.role = user.role;
            }

            return token;
        },

        // Make the staff ID and role available in the session
        async session({ session, token }) {

            session.user.id = token.id;
            session.user.role = token.role;

            return session;
        }
    },

    pages: {
        signIn: "/login"
    },

    secret: process.env.NEXTAUTH_SECRET
};