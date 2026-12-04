"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";

/**
 * Sends a Vercel Analytics custom event when a visitor clicks any element
 * marked data-track="event-name". No personal data is attached.
 */
export default function TrackClicks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
      const name = target?.dataset.track;
      if (name) {
        track(name);
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
