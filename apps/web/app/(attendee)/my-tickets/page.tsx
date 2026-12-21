"use client";

import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
// import { MyTickets } from "@/components/my-tickets";

export default function MyTicketsPage() {
  return (
    <Suspense fallback={<AuthShell><p>Loading your tickets...</p></AuthShell>}>
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold">My Tickets</h1>
      </div>
    </Suspense>
  );
}
