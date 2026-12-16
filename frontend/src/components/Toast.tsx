"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";

type Say = (message: string, bad?: boolean) => void;
const ToastContext = createContext<Say>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState({ message: "", bad: false, show: false });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useCallback<Say>((message, bad = false) => {
    setToast({ message, bad, show: true });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 4000);
  }, []);
  return (
    <ToastContext.Provider value={say}>
      {children}
      <div role="status" className={`toast${toast.show ? " show" : ""}${toast.bad ? " bad" : ""}`}>{toast.message}</div>
    </ToastContext.Provider>
  );
}
