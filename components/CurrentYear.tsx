"use client";

import { useEffect, useState } from "react";

/**
 * Renders the current calendar year on the client only. Reading `new Date()`
 * during prerender is disallowed by Cache Components, so the server renders a
 * stable placeholder and the real year hydrates in afterwards.
 */
export function CurrentYear({ fallback }: { fallback: number }) {
  const [year, setYear] = useState(fallback);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setYear(new Date().getFullYear());
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return <>{year}</>;
}
