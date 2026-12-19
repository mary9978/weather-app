"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CityMeta } from "../data";

const DEFAULT_CITY: CityMeta = {
  id: "geo-tehran",
  name: "Tehran",
  country: "Iran",
  lat: 35.6892,
  lon: 51.389,
};

type CitiesState = {
  /** Cities the user has added (seed starts with Tehran only). */
  saved: CityMeta[];
  /** Id of the currently selected city. */
  curId: string | null;
  /** Recently shown search names (kept in the search dropdown). */
  recents: string[];
  /** Select a city by id; unknown/no-op keeps current selection. */
  setCurrent: (id: string | null) => void;
  /** Add a city if not present, then select it. */
  addCity: (m: CityMeta) => void;
  /** Remember a search term in the recents list (bounded). */
  pushRecent: (name: string) => void;
  /** Clear every saved city (used by the empty state). */
  clearAll: () => void;
};

const STORAGE_KEY = "weather-app-cities";

type PersistedState = Pick<CitiesState, "saved" | "curId" | "recents">;

export const useCities = create<CitiesState>()(
  persist(
    (set) => ({
      saved: [DEFAULT_CITY],
      curId: DEFAULT_CITY.id,
      recents: [],
      setCurrent: (id) => set({ curId: id }),
      addCity: (m) =>
        set((s) => ({
          saved: s.saved.some((x) => x.id === m.id) ? s.saved : [...s.saved, m],
          curId: m.id,
          recents: [m.name, ...s.recents.filter((n) => n !== m.name)].slice(0, 4),
        })),
      pushRecent: (name) =>
        set((s) => ({ recents: [name, ...s.recents.filter((n) => n !== name)].slice(0, 4) })),
      clearAll: () => set({ saved: [], curId: null }),
    }),
    {
      name: STORAGE_KEY,
      // Persist only the city list + selection; if the user cleared everything,
      // keep that (empty) state rather than re-seeding Tehran.
      partialize: (s): PersistedState => ({ saved: s.saved, curId: s.curId, recents: s.recents }),
    },
  ),
);
