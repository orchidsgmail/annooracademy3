import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Settings = {
  reciter: string;
  secondaryEdition: string;
  secondaryLabel: string;
  arabicFont: string;
};

const DEFAULTS: Settings = {
  reciter: "Alafasy_128kbps",
  secondaryEdition: "ur.jalandhry",
  secondaryLabel: "Urdu",
  arabicFont: "naskh",
};

const KEY = "iqra.settings";

type Ctx = {
  settings: Settings;
  save: (next: Settings) => void;
};

const SettingsContext = createContext<Ctx>({ settings: DEFAULTS, save: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      save: (next) => {
        setSettings(next);
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
      },
    }),
    [settings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);

/* ---------- bookmarks + last read ---------- */

const BOOKMARKS = "iqra.bookmarks";
const LAST_READ = "iqra.lastRead";

export function useBookmarks() {
  const [ids, setIds] = useState<number[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS);
      if (raw) setIds(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const persist = (next: number[]) => {
    setIds(next);
    try {
      localStorage.setItem(BOOKMARKS, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  return {
    ids,
    has: (id: number) => ids.includes(id),
    toggle: (id: number) =>
      persist(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].sort((a, b) => a - b)),
  };
}

export function setLastRead(surah: number) {
  try {
    localStorage.setItem(LAST_READ, String(surah));
  } catch {
    /* ignore */
  }
}

export function useLastRead() {
  const [surah, setSurah] = useState<number | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAST_READ);
      if (raw) setSurah(Number(raw));
    } catch {
      /* ignore */
    }
  }, []);
  return surah;
}
