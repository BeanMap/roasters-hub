"use client";

import type { EventType } from "@prisma/client";
import { trackCafeEvent } from "@/actions/cafe-event.actions";
import { DEMO_MODE } from "@/lib/demo";

interface CafeTrackedLinkProps {
  href: string;
  cafeId: string;
  eventType: EventType;
  className?: string;
  children: React.ReactNode;
}

export function CafeTrackedLink({
  href,
  cafeId,
  eventType,
  className,
  children,
}: CafeTrackedLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={DEMO_MODE ? undefined : () => trackCafeEvent(cafeId, eventType)}
    >
      {children}
    </a>
  );
}
