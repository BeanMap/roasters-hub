"use client";

import { useEffect } from "react";
import { trackCafeEvent } from "@/actions/cafe-event.actions";
import { DEMO_MODE } from "@/lib/demo";

export function CafeProfileTracker({ cafeId }: { cafeId: string }) {
  useEffect(() => {
    if (!DEMO_MODE) trackCafeEvent(cafeId, "PAGE_VIEW");
  }, [cafeId]);

  return null;
}
