"use client";

import type React from "react";

import { createContext, useContext, useState, useEffect } from "react";

type UserContextType = {
  userId: string | null;
  setUserId: (id: string) => void;
  isLoading: boolean;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

const DEMO_USER_ID = "demo-user-001";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("vault_user_id");
    if (stored) {
      setUserId(stored);
    } else {
      // Use fixed demo user ID for testing (in production, use real auth)
      localStorage.setItem("vault_user_id", DEMO_USER_ID);
      setUserId(DEMO_USER_ID);
    }
    setIsLoading(false);
  }, []);

  return (
    <UserContext.Provider value={{ userId, setUserId, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
}
