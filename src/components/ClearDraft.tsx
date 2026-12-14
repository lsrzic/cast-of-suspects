"use client";

import { useEffect } from "react";

/** Clears a saved order-form draft once the customer reaches the paid kit page. */
export default function ClearDraft({ storyId }: { storyId: string }) {
  useEffect(() => {
    try {
      localStorage.removeItem(`cos-draft-${storyId}`);
    } catch {}
  }, [storyId]);
  return null;
}
