"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "goswami-cafe:intro-played";

function readIntroPlayed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useIntroPlayed() {
  const [introPlayed, setIntroPlayed] = useState(false);

  useEffect(() => {
    setIntroPlayed(readIntroPlayed());
  }, []);

  const markIntroPlayed = useCallback(() => {
    setIntroPlayed(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // sessionStorage unavailable (private browsing, disabled storage) —
      // the flag just won't persist across reloads this session.
    }
  }, []);

  return { introPlayed, markIntroPlayed };
}
