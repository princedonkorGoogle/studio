"use client";

import { useContext } from "react";
import { GameStateContext } from "@/contexts/GameStateContext";

export const useGame = () => {
  const context = useContext(GameStateContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameStateProvider");
  }
  return context;
};
