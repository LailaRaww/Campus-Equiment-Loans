// Converts database timestamps to the campus local time
export function formatDateTime(value: string | null): string {

    if (!value) {
        return "—";
    }

    const date = new Date(value.replace(" ", "T") + "Z");

    return date.toLocaleString("en-CA", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });
}

// Returns today's date in the campus time zone
export function getTodayDate(): string {

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}