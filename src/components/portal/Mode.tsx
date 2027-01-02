"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/progress";

export type Mode = "student" | "teacher";

interface ModeContextValue {
  mode: Mode;
  setMode: (mode: Mode) => void;
  /** ?hideAnswers=1 — shared homework link forces attempt-only feedback. */
  forceHideAnswers: boolean;
  /** ?guided=1 — auto-expand/highlight the Guided Experiment panel. */
  guidedRequested: boolean;
}

const ModeContext = createContext<ModeContextValue>({
  mode: "student",
  setMode: () => undefined,
  forceHideAnswers: false,
  guidedRequested: false,
});

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("student");
  const [forceHideAnswers, setForceHide] = useState(false);
  const [guidedRequested, setGuided] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryMode = params.get("mode");
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEYS.mode);
    } catch {
      /* ignore */
    }
    const initial: Mode =
      queryMode === "teacher" || queryMode === "student"
        ? queryMode
        : saved === "teacher"
          ? "teacher"
          : "student";
    setModeState(initial);
    try {
      window.localStorage.setItem(STORAGE_KEYS.mode, initial);
    } catch {
      /* ignore */
    }
    setForceHide(params.get("hideAnswers") === "1");
    setGuided(params.get("guided") === "1");
  }, []);

  const setMode = (next: Mode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.mode, next);
    } catch {
      /* ignore */
    }
  };

  return (
    <ModeContext.Provider value={{ mode, setMode, forceHideAnswers, guidedRequested }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useMode(): ModeContextValue {
  return useContext(ModeContext);
}

/** Segmented Student | Teacher pill used in the portal header and site nav. */
export function ModeSwitch({ id = "mode-switch" }: { id?: string }) {
  const { mode, setMode } = useMode();
  return (
    <div className="mode-switch" role="group" aria-label="View mode">
      <button
        type="button"
        className={mode === "student" ? "is-active" : ""}
        aria-pressed={mode === "student"}
        onClick={() => setMode("student")}
      >
        Student
      </button>
      <button
        type="button"
        className={mode === "teacher" ? "is-active" : ""}
        aria-pressed={mode === "teacher"}
        onClick={() => setMode("teacher")}
        aria-controls={id}
      >
        Teacher
      </button>
    </div>
  );
}
