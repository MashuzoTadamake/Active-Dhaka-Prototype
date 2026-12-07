import { createContext, useContext, useState, type ReactNode } from "react";
import type { DemoRole } from "@/types";
import { readDemoRole, writeDemoRole } from "@/lib/demo-role";

const DemoContext = createContext<{
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  storageNotice: string;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, updateRole] = useState<DemoRole>(() => {
    try {
      return readDemoRole(window.localStorage);
    } catch {
      return "participant";
    }
  });
  const [storageNotice, setStorageNotice] = useState("");
  function setRole(next: DemoRole) {
    updateRole(next);
    let persisted = false;
    try {
      persisted = writeDemoRole(window.localStorage, next);
    } catch {
      /* Browser storage may be disabled. */
    }
    setStorageNotice(
      persisted
        ? ""
        : "Browser storage is unavailable. This demo view will reset when you reload.",
    );
  }
  return (
    <DemoContext.Provider value={{ role, setRole, storageNotice }}>
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}
