// 画面下部に一時表示する汎用トースト通知。HTML版の showToast() 相当。
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

type ToastContextValue = {
    showToast: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

// トーストを表示するためのフック。
export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error("useToast は ToastProvider の内側で使用してください");
    }
    return ctx;
}

type ToastProviderProps = {
    children: ReactNode;
};

export function ToastProvider({ children }: ToastProviderProps) {
    const [message, setMessage] = useState<string | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((msg: string) => {
        setMessage(msg);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setMessage(null), 2400);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {message && (
                <div className="fixed bottom-7 left-1/2 z-[300] -translate-x-1/2 rounded-lg bg-[#2b2b2b] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.2)]">
                    {message}
                </div>
            )}
        </ToastContext.Provider>
    );
}
