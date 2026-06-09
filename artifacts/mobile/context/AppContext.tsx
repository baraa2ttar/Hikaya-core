import React, { createContext, useContext, useState, type ReactNode } from "react";

interface AppContextValue {
  selectedCharacterId: number | null;
  setSelectedCharacterId: (id: number | null) => void;
  selectedMoral: string | null;
  setSelectedMoral: (moral: string | null) => void;
  generatingEpisodeId: number | null;
  setGeneratingEpisodeId: (id: number | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null);
  const [selectedMoral, setSelectedMoral] = useState<string | null>(null);
  const [generatingEpisodeId, setGeneratingEpisodeId] = useState<number | null>(null);

  return (
    <AppContext.Provider
      value={{
        selectedCharacterId,
        setSelectedCharacterId,
        selectedMoral,
        setSelectedMoral,
        generatingEpisodeId,
        setGeneratingEpisodeId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
