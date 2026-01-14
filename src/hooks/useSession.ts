import { useState, useEffect, useCallback } from "react";
import { load, Store } from "@tauri-apps/plugin-store";
import type { Session } from "../lib/types";

const STORE_PATH = "sessions.json";
const MAX_RECENT_SESSIONS = 20;

interface UseSessionReturn {
  sessions: Session[];
  currentSession: Session | null;
  recentDirectories: string[];
  saveSession: (session: Partial<Session> & { id: string }) => Promise<void>;
  loadSession: (id: string) => Session | null;
  deleteSession: (id: string) => Promise<void>;
  addRecentDirectory: (path: string) => Promise<void>;
  isLoading: boolean;
}

export function useSession(): UseSessionReturn {
  const [store, setStore] = useState<Store | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [recentDirectories, setRecentDirectories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize store
  useEffect(() => {
    async function initStore() {
      try {
        const s = await load(STORE_PATH);
        setStore(s);

        // Load existing sessions
        const storedSessions = await s.get<Session[]>("sessions");
        if (storedSessions) {
          setSessions(storedSessions);
        }

        // Load recent directories
        const storedDirs = await s.get<string[]>("recentDirectories");
        if (storedDirs) {
          setRecentDirectories(storedDirs);
        }

        // Load most recent session as current
        const lastSessionId = await s.get<string>("lastSessionId");
        if (lastSessionId && storedSessions) {
          const last = storedSessions.find((s) => s.id === lastSessionId);
          if (last) {
            setCurrentSession(last);
          }
        }
      } catch (err) {
        console.error("Failed to initialize store:", err);
      } finally {
        setIsLoading(false);
      }
    }

    initStore();
  }, []);

  const saveSession = useCallback(
    async (sessionData: Partial<Session> & { id: string }) => {
      if (!store) return;

      const existingIndex = sessions.findIndex((s) => s.id === sessionData.id);
      let updatedSessions: Session[];

      if (existingIndex >= 0) {
        // Update existing session
        updatedSessions = [...sessions];
        updatedSessions[existingIndex] = {
          ...updatedSessions[existingIndex],
          ...sessionData,
          lastActiveAt: Date.now(),
        };
      } else {
        // Add new session
        const newSession: Session = {
          id: sessionData.id,
          startedAt: Date.now(),
          lastActiveAt: Date.now(),
          workingDirectory: sessionData.workingDirectory || "",
          model: sessionData.model || "sonnet",
          messageCount: sessionData.messageCount || 0,
        };
        updatedSessions = [newSession, ...sessions].slice(0, MAX_RECENT_SESSIONS);
      }

      setSessions(updatedSessions);
      setCurrentSession(
        updatedSessions.find((s) => s.id === sessionData.id) || null
      );

      await store.set("sessions", updatedSessions);
      await store.set("lastSessionId", sessionData.id);
    },
    [store, sessions]
  );

  const loadSession = useCallback(
    (id: string): Session | null => {
      const session = sessions.find((s) => s.id === id);
      if (session) {
        setCurrentSession(session);
      }
      return session || null;
    },
    [sessions]
  );

  const deleteSession = useCallback(
    async (id: string) => {
      if (!store) return;

      const updatedSessions = sessions.filter((s) => s.id !== id);
      setSessions(updatedSessions);

      if (currentSession?.id === id) {
        setCurrentSession(null);
      }

      await store.set("sessions", updatedSessions);
    },
    [store, sessions, currentSession]
  );

  const addRecentDirectory = useCallback(
    async (path: string) => {
      if (!store) return;

      const filtered = recentDirectories.filter((d) => d !== path);
      const updated = [path, ...filtered].slice(0, 10);
      setRecentDirectories(updated);

      await store.set("recentDirectories", updated);
    },
    [store, recentDirectories]
  );

  return {
    sessions,
    currentSession,
    recentDirectories,
    saveSession,
    loadSession,
    deleteSession,
    addRecentDirectory,
    isLoading,
  };
}
