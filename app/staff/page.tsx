// Redirects staff to the dashboard associated with their role

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function StaffPage() {

    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    if (session.user.role === "Coordinator") {
        redirect("/coordinator");
    }

    if (session.user.role === "Depot") {
        redirect("/depot");
    }

    redirect("/");
}