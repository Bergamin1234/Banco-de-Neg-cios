"use client";

import { useEffect } from "react";

export function ViewTracker({
  type,
  id,
}: {
  type: "BUSINESS_VIEW" | "JOB_VIEW" | "RESUME_VIEW";
  id: string;
}) {
  useEffect(() => {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id }),
      keepalive: true,
    }).catch(() => {});
  }, [type, id]);

  return null;
}
