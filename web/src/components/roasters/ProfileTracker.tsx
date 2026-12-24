"use client";

import { useEffect } from "react";
import { trackEvent } from "@/actions/event.actions";
import { DEMO_MODE } from "@/lib/demo";

export function ProfileTracker({ roasterId }: { roasterId: string }) {
  useEffect(() => {
    if (!DEMO_MODE) trackEvent(roasterId, "PAGE_VIEW");
  }, [roasterId]);

  return null;
}
