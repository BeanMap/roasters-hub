"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Form state kept in localStorage, so a half-finished form survives a reload or a sign-in. */
export function usePersistedForm<T extends Record<string, unknown>>(
  key: string,
  defaults: T,
): [T, (field: keyof T & string, value: unknown) => void, () => void] {
  const [form, setForm] = useState<T>(defaults);
  const initial = useRef(defaults);

  // Read after hydration: the server cannot know the draft, and rendering it
  // on the first client pass would not match the server HTML.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setForm((current) => ({ ...current, ...JSON.parse(saved) }));
    } catch {
      // corrupted or unavailable storage: start with an empty form
    }
  }, [key]);

  const update = useCallback(
    (field: keyof T & string, value: unknown) => {
      setForm((prev) => {
        const next = { ...prev, [field]: value };
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // storage full or unavailable
        }
        return next;
      });
    },
    [key],
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
    setForm(initial.current);
  }, [key]);

  return [form, update, clear];
}
