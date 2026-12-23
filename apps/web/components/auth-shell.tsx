import type { ReactNode } from "react";
import { TicketIcon } from "@heroicons/react/24/outline";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="c-auth-page">
      <div className="c-auth-card">
        <aside className="c-auth-card__intro">
          <span className="c-auth-card__mark" aria-label="Event Flow">
            <TicketIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="c-auth-card__message">
            <h2>Every great night starts with a ticket.</h2>
            <p>
              Buy tickets as an attendee, or create and run events as an
              organizer.
            </p>
          </div>
        </aside>
        <section className="c-auth-card__content">{children}</section>
      </div>
    </main>
  );
}
